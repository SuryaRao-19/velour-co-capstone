const crypto = require('crypto');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Cart = require('../models/Cart');
const asyncHandler = require('../utils/asyncHandler');
const { calculateOrderTotals } = require('../utils/pricing');

const ORDER_STATUSES = ['Placed', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

async function restoreOrderStock(orderItems) {
  await Promise.all(
    orderItems.map((item) =>
      Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } })
    )
  );
}

const addOrderItems = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod, paymentResult, promoCode } = req.body;

  if (!Array.isArray(orderItems) || orderItems.length === 0) {
    return res.status(400).json({ message: 'Your bag is empty — add items before placing an order' });
  }
  if (!shippingAddress?.fullName?.trim() || !shippingAddress?.addressLine?.trim()) {
    return res.status(400).json({ message: 'Please fill in your delivery address details' });
  }

  const verifiedItems = [];
  let itemsPrice = 0;

  for (const item of orderItems) {
    const qty = Number(item.quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ message: 'Item quantity must be a positive whole number' });
    }

    const product = await Product.findById(item.product);
    if (!product) {
      return res.status(404).json({ message: `Item no longer available: ${item.title || 'Unknown'}` });
    }
    if (product.stock < qty) {
      return res.status(400).json({
        message: `Only ${product.stock} left in stock for "${product.title}"`,
      });
    }

    itemsPrice += product.price * qty;
    verifiedItems.push({
      product: product._id,
      title: product.title,
      quantity: qty,
      price: product.price,
      selectedColor: item.selectedColor || '',
      selectedSize: item.selectedSize || '',
      image: item.image || product.images?.[0] || '',
    });
  }

  await Promise.all(
    verifiedItems.map((item) =>
      Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } })
    )
  );

  const totals = calculateOrderTotals(itemsPrice, promoCode);
  const orderRef = `VLR-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const isCod = String(paymentMethod || '').toLowerCase().includes('cash on delivery');

  const order = await Order.create({
    orderRef,
    customer: req.user._id,
    orderItems: verifiedItems,
    shippingAddress,
    paymentMethod: paymentMethod || 'UPI (GPay / PhonePe)',
    paymentResult: paymentResult || {
      id: `VLR_IN_${Date.now()}`,
      status: isCod ? 'Pending' : 'Success',
      updateTime: new Date().toISOString(),
    },
    promoCode: totals.promoCode,
    discountPrice: totals.discountPrice,
    itemsPrice: Math.round(itemsPrice),
    taxPrice: totals.taxPrice,
    shippingPrice: totals.shippingPrice,
    totalPrice: totals.totalPrice,
    isPaid: !isCod,
    paidAt: isCod ? undefined : Date.now(),
    orderStatus: 'Placed',
  });

  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
  return res.status(201).json(order);
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
  return res.json(orders);
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('customer', 'name email');
  if (!order) return res.status(404).json({ message: 'Order not found' });

  const isOwner = order.customer._id.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'You do not have access to this order' });
  }

  return res.json(order);
});

const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  const isOwner = order.customer.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'You cannot cancel another customer’s order' });
  }
  if (!['Placed', 'Confirmed'].includes(order.orderStatus)) {
    return res.status(400).json({
      message: `Cannot cancel order once it is "${order.orderStatus}"`,
    });
  }

  await restoreOrderStock(order.orderItems);
  order.orderStatus = 'Cancelled';
  const updated = await order.save();
  return res.json(updated);
});

const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({}).populate('customer', 'name email').sort({ createdAt: -1 });
  return res.json(orders);
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ message: 'Invalid order status' });
  }

  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  if (status === 'Cancelled' && order.orderStatus !== 'Cancelled') {
    await restoreOrderStock(order.orderItems);
  }

  order.orderStatus = status;
  if (status === 'Delivered') {
    order.deliveredAt = Date.now();
    order.isPaid = true;
    order.paidAt = order.paidAt || Date.now();
  }

  const updated = await order.save();
  return res.json(updated);
});

const getOrderStats = asyncHandler(async (req, res) => {
  const [totalOrders, totalProducts, totalCustomers, revenueAgg, lowStockProducts, pendingOrders, recentOrders] =
    await Promise.all([
      Order.countDocuments(),
      Product.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'Cancelled' } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } },
      ]),
      Product.countDocuments({ stock: { $lte: 5 } }),
      Order.countDocuments({ orderStatus: { $in: ['Placed', 'Confirmed', 'Processing'] } }),
      Order.find({}).populate('customer', 'name email').sort({ createdAt: -1 }).limit(5),
    ]);

  const totalRevenue = revenueAgg[0]?.totalRevenue || 0;
  return res.json({
    totalRevenue,
    totalOrders,
    totalProducts,
    totalCustomers,
    lowStockProducts,
    pendingOrders,
    recentOrders,
  });
});

module.exports = {
  addOrderItems,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
  getAllOrders,
  updateOrderStatus,
  getOrderStats,
};
