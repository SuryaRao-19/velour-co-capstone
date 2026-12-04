const crypto = require('crypto');
const { z } = require('zod');
const User = require('../models/User');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name (at least 2 characters)'),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const resetSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  code: z.string().trim().min(6, 'Enter the 6-digit recovery code'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

function buildUserPayload(user, withToken = true) {
  const payload = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    addresses: user.addresses,
    wishlist: user.wishlist,
  };
  if (withToken) payload.token = generateToken(user._id);
  return payload;
}

const registerUser = asyncHandler(async (req, res) => {
  const data = registerSchema.parse(req.body);

  const existing = await User.findOne({ email: data.email });
  if (existing) {
    return res.status(409).json({ message: 'An account with this email already exists' });
  }

  const user = await User.create({
    name: data.name,
    email: data.email,
    password: data.password,
    role: 'customer',
  });

  return res.status(201).json(buildUserPayload(user));
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const user = await User.findOne({ email });

  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Incorrect email or password' });
  }

  return res.json(buildUserPayload(user));
});

const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist');
  if (!user) return res.status(404).json({ message: 'Account not found' });

  return res.json(buildUserPayload(user, false));
});

const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ message: 'Account not found' });

  if (req.body.name?.trim()) {
    user.name = req.body.name.trim();
  }

  if (req.body.email) {
    const nextEmail = req.body.email.trim().toLowerCase();
    if (nextEmail !== user.email) {
      const taken = await User.findOne({ email: nextEmail, _id: { $ne: user._id } });
      if (taken) {
        return res.status(409).json({ message: 'That email address is already in use' });
      }
      user.email = nextEmail;
    }
  }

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
  return res.json(buildUserPayload(updated));
});

const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'wishlist',
    populate: { path: 'category', select: 'name slug' },
  });
  if (!user) return res.status(404).json({ message: 'Account not found' });

  return res.json({ wishlist: user.wishlist || [] });
});

const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ message: 'Account not found' });

  const idx = user.wishlist.findIndex((id) => id.toString() === productId);
  const added = idx === -1;

  if (added) {
    user.wishlist.push(productId);
  } else {
    user.wishlist.splice(idx, 1);
  }

  await user.save();
  const updated = await User.findById(req.user._id).populate({
    path: 'wishlist',
    populate: { path: 'category', select: 'name slug' },
  });

  return res.json({ wishlist: updated.wishlist, added });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = z
    .object({ email: z.string().trim().email('Please provide a valid email').toLowerCase() })
    .parse(req.body);

  const user = await User.findOne({ email });
  if (!user) {
    return res.json({
      message: 'If an account matches that email, a 6-digit recovery code has been sent.',
    });
  }

  const code = crypto.randomInt(100000, 999999).toString();
  user.resetToken = code;
  user.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  return res.json({
    message: 'Recovery code generated (valid for 15 minutes).',
    demoResetCode: process.env.NODE_ENV !== 'production' ? code : undefined,
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const data = resetSchema.parse(req.body);
  const user = await User.findOne({ email: data.email }).select('+resetToken +resetTokenExpires');

  const isValidCode =
    user &&
    user.resetToken === data.code &&
    user.resetTokenExpires &&
    user.resetTokenExpires > new Date();

  if (!isValidCode) {
    return res.status(400).json({ message: 'Invalid or expired recovery code' });
  }

  user.password = data.newPassword;
  user.resetToken = undefined;
  user.resetTokenExpires = undefined;
  await user.save();

  return res.json({ message: 'Password updated. You can sign in with your new password.' });
});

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
