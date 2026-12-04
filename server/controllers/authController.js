const crypto = require('crypto');
const { z } = require('zod');
const User = require('../models/User');
const Product = require('../models/Product');
const generateToken = require('../utils/generateToken');

const registerUser = async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().trim().min(2, 'Name must be at least 2 characters'),
      email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
      password: z.string().min(6, 'Password must be at least 6 characters'),
    });
    const data = schema.parse(req.body);

    const existing = await User.findOne({ email: data.email });
    if (existing) {
      return res.status(409).json({ message: 'User with this email already exists' });
    }

    const user = await User.create({
      name: data.name,
      email: data.email,
      password: data.password,
      role: 'customer',
    });

    return res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      addresses: user.addresses,
      wishlist: user.wishlist,
      token: generateToken(user._id),
    });
  } catch (err) {
    next(err);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const schema = z.object({
      email: z.string().trim().email('Valid email is required').toLowerCase(),
      password: z.string().min(1, 'Password is required'),
    });
    const data = schema.parse(req.body);

    const user = await User.findOne({ email: data.email });
    if (user && (await user.matchPassword(data.password))) {
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        addresses: user.addresses,
        wishlist: user.wishlist,
        token: generateToken(user._id),
      });
    }
    return res.status(401).json({ message: 'Invalid email or password' });
  } catch (err) {
    next(err);
  }
};

const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      addresses: user.addresses,
      wishlist: user.wishlist,
    });
  } catch (err) {
    next(err);
  }
};

const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.name = req.body.name?.trim() || user.name;
    if (req.body.email) user.email = req.body.email.trim().toLowerCase();
    if (req.body.password) {
      if (req.body.password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
      }
      user.password = req.body.password;
    }
    if (Array.isArray(req.body.addresses)) {
      user.addresses = req.body.addresses;
    }

    const updated = await user.save();
    return res.json({
      _id: updated._id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      addresses: updated.addresses,
      wishlist: updated.wishlist,
      token: generateToken(updated._id),
    });
  } catch (err) {
    next(err);
  }
};

const getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      populate: { path: 'category', select: 'name slug' },
    });
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ wishlist: user.wishlist || [] });
  } catch (err) {
    next(err);
  }
};

const toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const index = user.wishlist.findIndex((id) => id.toString() === productId);
    let added = false;
    if (index > -1) {
      user.wishlist.splice(index, 1);
    } else {
      user.wishlist.push(productId);
      added = true;
    }

    await user.save();
    const updated = await User.findById(req.user._id).populate({
      path: 'wishlist',
      populate: { path: 'category', select: 'name slug' },
    });
    return res.json({ wishlist: updated.wishlist, added });
  } catch (err) {
    next(err);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = z.object({ email: z.string().trim().email().toLowerCase() }).parse(req.body);
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ message: 'If an account matches that email, a recovery code has been issued.' });
    }

    const code = crypto.randomInt(100000, 999999).toString();
    user.resetToken = code;
    user.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    return res.json({
      message: 'Recovery code generated (valid 15 minutes).',
      demoResetCode: process.env.NODE_ENV !== 'production' ? code : undefined,
    });
  } catch (err) {
    next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const schema = z.object({
      email: z.string().trim().email().toLowerCase(),
      code: z.string().trim().min(6),
      newPassword: z.string().min(6),
    });
    const data = schema.parse(req.body);

    const user = await User.findOne({ email: data.email }).select('+resetToken +resetTokenExpires');
    if (
      !user ||
      !user.resetToken ||
      user.resetToken !== data.code ||
      !user.resetTokenExpires ||
      user.resetTokenExpires < new Date()
    ) {
      return res.status(400).json({ message: 'Invalid or expired recovery code' });
    }

    user.password = data.newPassword;
    user.resetToken = undefined;
    user.resetTokenExpires = undefined;
    await user.save();

    return res.json({ message: 'Password updated successfully. Please sign in.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  getWishlist,
  toggleWishlist,
  forgotPassword,
  resetPassword,
};
