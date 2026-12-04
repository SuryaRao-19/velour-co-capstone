const { z } = require('zod');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');

const addItemSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1').default(1),
  selectedColor: z.string().optional().default(''),
  selectedSize: z.string().optional().default(''),
});

const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate(
    'items.product',
    'title price images stock'
  );
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }
  return res.json({ items: cart.items });
});

const addToCart = asyncHandler(async (req, res) => {
  const data = addItemSchema.parse(req.body);

  const product = await Product.findById(data.productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  if (product.stock < data.quantity) {
    return res.status(400).json({ message: `Only ${product.stock} left in stock` });
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = new Cart({ user: req.user._id, items: [] });

  const existing = cart.items.find(
    (entry) =>
      entry.product.toString() === product._id.toString() &&
      entry.selectedColor === data.selectedColor &&
      entry.selectedSize === data.selectedSize
  );

  if (existing) {
    existing.quantity = Math.min(product.stock, existing.quantity + data.quantity);
    existing.price = product.price;
  } else {
    cart.items.push({
      product: product._id,
      title: product.title,
      price: product.price,
      image: product.images?.[0] || '',
      selectedColor: data.selectedColor,
      selectedSize: data.selectedSize,
      quantity: data.quantity,
    });
  }

  await cart.save();
  return res.status(201).json({ items: cart.items });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = z.object({ quantity: z.number().int() }).parse(req.body);
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ message: 'Bag not found' });

  const item = cart.items.id(req.params.itemId);
  if (!item) return res.status(404).json({ message: 'Item not found in bag' });

  if (quantity <= 0) {
    item.deleteOne();
  } else {
    const product = await Product.findById(item.product);
    if (product && quantity > product.stock) {
      return res.status(400).json({ message: `Only ${product.stock} left in stock` });
    }
    item.quantity = quantity;
  }

  await cart.save();
  return res.json({ items: cart.items });
});

const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ message: 'Bag not found' });

  const item = cart.items.id(req.params.itemId);
  if (!item) return res.status(404).json({ message: 'Item not found in bag' });

  item.deleteOne();
  await cart.save();
  return res.json({ items: cart.items });
});

const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] }, { upsert: true });
  return res.json({ items: [] });
});

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
