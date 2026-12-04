const crypto = require('crypto');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Cart = require('../models/Cart');

const PROMO_CODES = {
  VELOUR10: 0.1,
  WELCOME15: 0.15,
};

const addOrderItems = async (req, res, next) => {
  try {
    const { orderItems, shippingAddress, paymentMethod, paymentResult, promoCode } = req.body;

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items provided' });
    }
    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.addressLine) {
      return res.status(400).json({ message: 'Shipping address details are required' });
    }

    const verifiedItems = [];
    let itemsPrice = 0;

    for (const item of orderItems) {
      const qty = Number(item.quantity);
      if (!qty || qty < 1) return res.status(400).json({ message: 'Item quantity must be at least 1' });

      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ message: `Product not found: ${item.title}` });
      if (product.stock < qty) {
        return res.status(400).json({
          message: `Insufficient stock for "${product.title}". Only ${product.stock} available.`,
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

    for (const item of verifiedItems) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
    }

    const normalizedCode = (promoCode || '').trim().toUpperCase();
    const discountRate = PROMO_CODES[normalizedCode] || 0;
    const discountPrice = Number((itemsPrice * discountRate).toFixed(2));
    const discountedSubtotal = Math.max(0, itemsPrice - discountPrice);
    const shippingPrice = discountedSubtotal >= 150 ? 0 : 15;
    const taxPrice = Number((discountedSubtotal * 0.08).toFixed(2));
    const totalPrice = Number((discountedSubtotal + shippingPrice + taxPrice).toFixed(2));
    const orderRef = `VLR-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const order = await Order.create({
      orderRef,
      customer: req.user._id,
      orderItems: verifiedItems,
      shippingAddress,
      paymentMethod: paymentMethod || 'Mock Card Payment',
      paymentResult: paymentResult || {
        id: `VLR_TXN_${Date.now()}`,
        status: 'Success',
        updateTime: new Date().toISOString(),
      },
      promoCode: discountRate > 0 ? normalizedCode : '',
      discountPrice,
      itemsPrice: Number(itemsPrice.toFixed(2)),
      taxPrice,
      shippingPrice,
      totalPrice,
      isPaid: true,
      paidAt: Date.now(),
      orderStatus: 'Placed',
    });

    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });

    return res.status(201).json(order);
  } catch (err) {
    next(err);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
    return res.json(orders);
  } catch (err) {
    next(err);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('customer', 'name email');
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.customer._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }
    return res.json(order);
  } catch (err) {
    next(err);
  }
};

const cancelMyOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.customer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to cancel this order' });
    }
    if (!['Placed', 'Confirmed'].includes(order.orderStatus)) {
      return res.status(400).json({ message: `Orders in "${order.orderStatus}" status cannot be cancelled` });
    }

    for (const item of order.orderItems) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }

    order.orderStatus = 'Cancelled';
    const updated = await order.save();
    return res.json(updated);
  } catch (err) {
    next(err);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({}).populate('customer', 'name email').sort({ createdAt: -1 });
    return res.json(orders);
  } catch (err) {
    next(err);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (status === 'Cancelled' && order.orderStatus !== 'Cancelled') {
      for (const item of order.orderItems) {
        await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
      }
    }

    order.orderStatus = status;
    if (status === 'Delivered') order.deliveredAt = Date.now();
    const updated = await order.save();
    return res.json(updated);
  } catch (err) {
    next(err);
  }
};

const getOrderStats = async (req, res, next) => {
  try {
    const [totalOrders, totalProducts, totalCustomers, revenueAgg, lowStockProducts, pendingOrders, recentOrders] =
      await Promise.all([
        Order.countDocuments(),
        Product.countDocuments(),
        User.countDocuments({ role: 'customer' }),
        Order.aggregate([
          { $match: { isPaid: true, orderStatus: { $ne: 'Cancelled' } } },
          { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } },
        ]),
        Product.countDocuments({ stock: { $lte: 5 } }),
        Order.countDocuments({ orderStatus: { $in: ['Placed', 'Confirmed', 'Processing'] } }),
        Order.find({}).populate('customer', 'name email').sort({ createdAt: -1 }).limit(5),
      ]);

    const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].totalRevenue : 0;
    return res.json({
      totalRevenue,
      totalOrders,
      totalProducts,
      totalCustomers,
      lowStockProducts,
      pendingOrders,
      recentOrders,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  addOrderItems,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
  getAllOrders,
  updateOrderStatus,
  getOrderStats,
};
