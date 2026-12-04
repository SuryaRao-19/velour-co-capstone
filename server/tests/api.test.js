const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_velour_secret';

const app = require('../app');
const User = require('../models/User');

let mongod;
let customerToken;
let adminToken;
let categoryId;
let productId;
let cartItemId;
let orderId;

const run = async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());

  const tests = [];
  const test = (name, fn) => tests.push({ name, fn });

  test('GET /api/health returns success', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'success');
  });

  test('Registers customer, blocks role escalation, and rejects duplicate email', async () => {
    const r1 = await request(app).post('/api/auth/register').send({
      name: 'Riya Kapoor',
      email: 'riya@velour.co',
      password: 'password123',
      role: 'admin',
    });
    assert.equal(r1.status, 201);
    assert.equal(r1.body.role, 'customer');
    customerToken = r1.body.token;

    const dup = await request(app).post('/api/auth/register').send({
      name: 'Riya Duplicate',
      email: 'riya@velour.co',
      password: 'password123',
    });
    assert.equal(dup.status, 409);
  });

  test('Supports forgot and reset password recovery flow', async () => {
    const forgot = await request(app).post('/api/auth/forgot-password').send({
      email: 'riya@velour.co',
    });
    assert.equal(forgot.status, 200);
    assert.ok(forgot.body.demoResetCode);

    const reset = await request(app).post('/api/auth/reset-password').send({
      email: 'riya@velour.co',
      code: forgot.body.demoResetCode,
      newPassword: 'newpassword123',
    });
    assert.equal(reset.status, 200);

    const login = await request(app).post('/api/auth/login').send({
      email: 'riya@velour.co',
      password: 'newpassword123',
    });
    assert.equal(login.status, 200);
    customerToken = login.body.token;
  });

  test('Enforces Admin RBAC on category & product creation and handles unknown categories safely', async () => {
    await User.create({
      name: 'Admin User',
      email: 'admin@velour.co',
      password: 'password123',
      role: 'admin',
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@velour.co',
      password: 'password123',
    });
    adminToken = adminLogin.body.token;

    const denied = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ title: 'Blocked' });
    assert.equal(denied.status, 403);

    const cat = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Outerwear' });
    assert.equal(cat.status, 201);
    categoryId = cat.body._id;

    const prod = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Atelier Wool Coat',
        description: 'Italian wool overcoat',
        price: 10000,
        category: categoryId,
        dressStyle: 'Formal',
        colors: [{ name: 'Black', hex: '#111111' }],
        sizes: ['Medium', 'Large'],
        stock: 6,
      });
    assert.equal(prod.status, 201);
    productId = prod.body._id;

    const byStyle = await request(app).get('/api/products?style=Formal&size=Medium');
    assert.equal(byStyle.status, 200);
    assert.equal(byStyle.body.totalProducts, 1);

    const unknownCat = await request(app).get('/api/products?category=nonexistent-slug');
    assert.equal(unknownCat.status, 200);
    assert.equal(unknownCat.body.totalProducts, 0);
  });

  test('Persists Cart items with color & size in MongoDB and enforces stock limits', async () => {
    const overStock = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId, quantity: 10 });
    assert.equal(overStock.status, 400);

    const add = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId, quantity: 2, selectedColor: 'Black', selectedSize: 'Medium' });
    assert.equal(add.status, 201);
    cartItemId = add.body.items[0]._id;

    const upd = await request(app)
      .put(`/api/cart/${cartItemId}`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ quantity: 3 });
    assert.equal(upd.status, 200);
    assert.equal(upd.body.items[0].quantity, 3);
  });

  test('Toggles Wishlist and returns populated wishlist items', async () => {
    const toggle = await request(app)
      .post(`/api/auth/wishlist/${productId}`)
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(toggle.status, 200);
    assert.equal(toggle.body.added, true);

    const list = await request(app)
      .get('/api/auth/wishlist')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(list.status, 200);
    assert.equal(list.body.wishlist.length, 1);
  });

  test('Places order with VELOUR10, applies 12% GST & free shipping >= Rs.2999, decrements stock, and clears DB cart', async () => {
    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        orderItems: [
          {
            product: productId,
            title: 'Atelier Wool Coat',
            quantity: 2,
            selectedColor: 'Black',
            selectedSize: 'Medium',
          },
        ],
        shippingAddress: {
          fullName: 'Riya Kapoor',
          addressLine: '42 Pali Hill, Bandra West',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400050',
          phone: '9820144510',
        },
        paymentMethod: 'UPI (GPay / PhonePe)',
        promoCode: 'VELOUR10',
      });
    assert.equal(orderRes.status, 201);
    assert.equal(orderRes.body.itemsPrice, 20000);
    assert.equal(orderRes.body.discountPrice, 2000);
    assert.equal(orderRes.body.shippingPrice, 0);
    assert.equal(orderRes.body.taxPrice, 2160);
    assert.equal(orderRes.body.totalPrice, 20160);
    orderId = orderRes.body._id;

    const prodAfter = await request(app).get(`/api/products/${productId}`);
    assert.equal(prodAfter.body.stock, 4);

    const cartAfter = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(cartAfter.body.items.length, 0);
  });

  test('Publishes verified-purchase review and recalculates product rating', async () => {
    const rev = await request(app)
      .post(`/api/products/${productId}/reviews`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ rating: 5, comment: 'Flawless cut and fabric drape.' });
    assert.equal(rev.status, 201);
    assert.equal(rev.body.review.verifiedPurchase, true);
    assert.equal(rev.body.rating, 5);
  });

  test('Cancels placed order and restores stock', async () => {
    const cancel = await request(app)
      .patch(`/api/orders/${orderId}/cancel`)
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(cancel.status, 200);
    assert.equal(cancel.body.orderStatus, 'Cancelled');

    const prodRestored = await request(app).get(`/api/products/${productId}`);
    assert.equal(prodRestored.body.stock, 6);
  });

  let passed = 0;
  for (const t of tests) {
    try {
      await t.fn();
      passed += 1;
      console.log(`PASS: ${t.name}`);
    } catch (err) {
      console.error(`FAIL: ${t.name}`);
      console.error(err);
      await mongoose.disconnect();
      await mongod.stop();
      process.exit(1);
    }
  }

  console.log(`\n${passed}/${tests.length} VELOUR.CO API tests passed.`);
  await mongoose.disconnect();
  await mongod.stop();
};

run();
