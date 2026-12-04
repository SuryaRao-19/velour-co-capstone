require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Order = require('./models/Order');
const Cart = require('./models/Cart');
const Review = require('./models/Review');
const { seedCategories, seedProducts } = require('./data/seedData');
const { calculateOrderTotals } = require('./utils/pricing');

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
        street: '14th Main, 100 Feet Road, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
        phone: '+91 98450 22190',
        isDefault: true,
      },
    ],
  });

  const customerUser = await User.create({
    name: 'Aarav Sharma',
    email: 'customer@velour.co',
    password: 'demo1234',
    role: 'customer',
    addresses: [
      {
        fullName: 'Aarav Sharma',
        street: '42 Pali Hill, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400050',
        phone: '+91 98201 44510',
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

  const sampleItemsPrice = createdProducts[1].price + createdProducts[2].price;
  const sampleTotals = calculateOrderTotals(sampleItemsPrice, 'VELOUR10');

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
    paymentMethod: 'UPI (GPay / PhonePe)',
    paymentResult: {
      id: 'VLR_UPI_904821',
      status: 'Success',
      updateTime: new Date().toISOString(),
    },
    promoCode: sampleTotals.promoCode,
    discountPrice: sampleTotals.discountPrice,
    itemsPrice: sampleItemsPrice,
    taxPrice: sampleTotals.taxPrice,
    shippingPrice: sampleTotals.shippingPrice,
    totalPrice: sampleTotals.totalPrice,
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
        'Heavyweight 320gsm cotton feels breathable even in Mumbai humidity and the ribbed collar holds its shape.',
      verifiedPurchase: true,
    },
    {
      user: adminUser._id,
      product: createdProducts[1]._id,
      name: 'Rohan Malhotra',
      rating: 5,
      comment:
        'Architectural shoulder line and lush wool-cashmere handfeel. Easily rivals international luxury labels.',
      verifiedPurchase: true,
    },
    {
      user: customerUser._id,
      product: createdProducts[2]._id,
      name: customerUser.name,
      rating: 5,
      comment:
        'Full-grain lambskin breaks in cleanly and the cropped silhouette sits effortlessly over pleated trousers.',
      verifiedPurchase: true,
    },
  ]);

  console.log(`VELOUR.CO seeded ${createdCategories.length} categories & ${createdProducts.length} products (INR).`);
  process.exit(0);
};

importData().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
