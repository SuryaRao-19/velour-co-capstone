require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Order = require('./models/Order');
const Cart = require('./models/Cart');
const Review = require('./models/Review');
const { seedCategories, seedProducts } = require('./data/seedData');

const importData = async () => {
  await connectDB();

  await Promise.all([
    Order.deleteMany(),
    Cart.deleteMany(),
    Review.deleteMany(),
    Product.deleteMany(),
    Category.deleteMany(),
    User.deleteMany(),
  ]);

  const adminUser = await User.create({
    name: 'Surya Rao (Admin)',
    email: 'admin@velour.co',
    password: 'demo1234',
    role: 'admin',
    addresses: [
      {
        fullName: 'VELOUR.CO Studio HQ',
        street: '140 Mercer Street, Floor 3',
        city: 'New York',
        state: 'NY',
        postalCode: '10012',
        phone: '+1 212-555-0188',
        isDefault: true,
      },
    ],
  });

  const customerUser = await User.create({
    name: 'Sarah Miller',
    email: 'customer@velour.co',
    password: 'demo1234',
    role: 'customer',
    addresses: [
      {
        fullName: 'Sarah Miller',
        street: '280 Lafayette Street, Apt 5C',
        city: 'New York',
        state: 'NY',
        postalCode: '10012',
        phone: '+1 212-555-0142',
        isDefault: true,
      },
    ],
  });

  const createdCategories = await Category.insertMany(seedCategories);
  const categoryMap = {};
  createdCategories.forEach((cat) => {
    categoryMap[cat.slug] = cat._id;
  });

  const formattedProducts = seedProducts.map((p) => {
    const slug = p.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    return {
      ...p,
      slug,
      category: categoryMap[p.categorySlug] || createdCategories[0]._id,
      status: 'active',
    };
  });

  const createdProducts = await Product.insertMany(formattedProducts);

  customerUser.wishlist = [createdProducts[1]._id, createdProducts[2]._id, createdProducts[5]._id];
  await customerUser.save();

  await Cart.create({
    user: customerUser._id,
    items: [
      {
        product: createdProducts[0]._id,
        title: createdProducts[0].title,
        price: createdProducts[0].price,
        image: createdProducts[0].images[0],
        selectedColor: 'Olive',
        selectedSize: 'Large',
        quantity: 1,
      },
    ],
  });

  await Order.create({
    orderRef: 'VLR-2026-8410',
    customer: customerUser._id,
    orderItems: [
      {
        product: createdProducts[1]._id,
        title: createdProducts[1].title,
        quantity: 1,
        price: createdProducts[1].price,
        selectedColor: 'Charcoal',
        selectedSize: 'Medium',
        image: createdProducts[1].images[0],
      },
      {
        product: createdProducts[2]._id,
        title: createdProducts[2].title,
        quantity: 1,
        price: createdProducts[2].price,
        selectedColor: 'Black',
        selectedSize: 'Small',
        image: createdProducts[2].images[0],
      },
    ],
    shippingAddress: {
      fullName: customerUser.addresses[0].fullName,
      addressLine: customerUser.addresses[0].street,
      city: customerUser.addresses[0].city,
      state: customerUser.addresses[0].state,
      postalCode: customerUser.addresses[0].postalCode,
      phone: customerUser.addresses[0].phone,
    },
    paymentMethod: 'Mock Card Payment',
    paymentResult: {
      id: 'VLR_TXN_904821',
      status: 'Success',
      updateTime: new Date().toISOString(),
    },
    promoCode: 'VELOUR10',
    discountPrice: 82.5,
    itemsPrice: 825.0,
    taxPrice: 59.4,
    shippingPrice: 0.0,
    totalPrice: 801.9,
    isPaid: true,
    paidAt: new Date(Date.now() - 86400000 * 2),
    orderStatus: 'Shipped',
  });

  await Review.create([
    {
      user: customerUser._id,
      product: createdProducts[0]._id,
      name: customerUser.name,
      rating: 5,
      comment:
        'I am blown away by the weight and drape of this tee. The 320gsm collar sits cleanly after multiple washes.',
      verifiedPurchase: true,
    },
    {
      user: adminUser._id,
      product: createdProducts[1]._id,
      name: 'Marcus Sterling',
      rating: 5,
      comment:
        'Architectural shoulder line and lush wool-cashmere handfeel. Easily rivals luxury houses at triple the price.',
      verifiedPurchase: true,
    },
    {
      user: customerUser._id,
      product: createdProducts[2]._id,
      name: customerUser.name,
      rating: 5,
      comment:
        'Full-grain lambskin breaks in immediately and the cropped proportions pair cleanly with pleated trousers.',
      verifiedPurchase: true,
    },
  ]);

  console.log(`VELOUR.CO seeded ${createdCategories.length} categories & ${createdProducts.length} products.`);
  process.exit(0);
};

importData().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
