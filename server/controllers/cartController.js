const { z } = require('zod');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'title price images stock');
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }
    return res.json({ items: cart.items });
  } catch (err) {
    next(err);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const schema = z.object({
      productId: z.string().min(1),
      quantity: z.number().int().min(1).default(1),
      selectedColor: z.string().optional().default(''),
      selectedSize: z.string().optional().default(''),
    });
    const data = schema.parse(req.body);

    const product = await Product.findById(data.productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.stock < data.quantity) {
      return res.status(400).json({ message: `Only ${product.stock} left in stock` });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });

    const existing = cart.items.find(
      (i) =>
        i.product.toString() === product._id.toString() &&
        i.selectedColor === data.selectedColor &&
        i.selectedSize === data.selectedSize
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
  } catch (err) {
    next(err);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = z.object({ quantity: z.number().int() }).parse(req.body);
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const item = cart.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Cart item not found' });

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
  } catch (err) {
    next(err);
  }
};

const removeCartItem = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const item = cart.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Cart item not found' });

    item.deleteOne();
    await cart.save();
    return res.json({ items: cart.items });
  } catch (err) {
    next(err);
  }
};

const clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] }, { upsert: true });
    return res.json({ items: [] });
  } catch (err) {
    next(err);
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
