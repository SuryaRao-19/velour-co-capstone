const { z } = require('zod');
const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const asyncHandler = require('../utils/asyncHandler');

const reviewSchema = z.object({
  rating: z.number().min(1, 'Rating must be between 1 and 5').max(5),
  comment: z.string().trim().min(3, 'Please write at least 3 characters').max(1000),
});

async function syncProductRating(productId) {
  const reviews = await Review.find({ product: productId });
  const numReviews = reviews.length;
  const rating =
    numReviews > 0
      ? Number((reviews.reduce((sum, item) => sum + item.rating, 0) / numReviews).toFixed(1))
      : 0;

  await Product.findByIdAndUpdate(productId, { rating, numReviews });
  return { rating, numReviews };
}

const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.id })
    .populate('user', 'name')
    .sort({ createdAt: -1 });

  return res.json({ reviews });
});

const createProductReview = asyncHandler(async (req, res) => {
  const data = reviewSchema.parse({
    rating: Number(req.body.rating),
    comment: req.body.comment,
  });

  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  const alreadyReviewed = await Review.findOne({ product: product._id, user: req.user._id });
  if (alreadyReviewed) {
    return res.status(409).json({ message: 'You have already reviewed this item' });
  }

  const hasPurchased = await Order.exists({
    customer: req.user._id,
    orderStatus: { $ne: 'Cancelled' },
    'orderItems.product': product._id,
  });

  const review = await Review.create({
    user: req.user._id,
    product: product._id,
    name: req.user.name,
    rating: data.rating,
    comment: data.comment,
    verifiedPurchase: Boolean(hasPurchased),
  });

  const stats = await syncProductRating(product._id);
  return res.status(201).json({ review, ...stats });
});

const deleteProductReview = asyncHandler(async (req, res) => {
  const review = await Review.findOne({ _id: req.params.reviewId, product: req.params.id });
  if (!review) return res.status(404).json({ message: 'Review not found' });

  const isOwner = review.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'You cannot delete someone else’s review' });
  }

  await review.deleteOne();
  const stats = await syncProductRating(req.params.id);
  return res.json({ message: 'Review deleted', ...stats });
});

module.exports = { getProductReviews, createProductReview, deleteProductReview };
