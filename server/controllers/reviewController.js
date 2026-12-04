const { z } = require('zod');
const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');

const recalculateProductRating = async (productId) => {
  const reviews = await Review.find({ product: productId });
  const numReviews = reviews.length;
  const rating =
    numReviews > 0
      ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / numReviews).toFixed(1))
      : 0;
  await Product.findByIdAndUpdate(productId, { rating, numReviews });
};

const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.id })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    return res.json({ reviews });
  } catch (err) {
    next(err);
  }
};

const createProductReview = async (req, res, next) => {
  try {
    const data = z
      .object({
        rating: z.number().min(1).max(5),
        comment: z.string().trim().min(3, 'Comment must be at least 3 characters').max(1000),
      })
      .parse({ rating: Number(req.body.rating), comment: req.body.comment });

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const existing = await Review.findOne({ product: product._id, user: req.user._id });
    if (existing) {
      return res.status(409).json({ message: 'You have already reviewed this piece' });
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

    await recalculateProductRating(product._id);
    const updatedProduct = await Product.findById(product._id).select('rating numReviews');

    return res.status(201).json({
      review,
      rating: updatedProduct.rating,
      numReviews: updatedProduct.numReviews,
    });
  } catch (err) {
    next(err);
  }
};

const deleteProductReview = async (req, res, next) => {
  try {
    const review = await Review.findOne({ _id: req.params.reviewId, product: req.params.id });
    if (!review) return res.status(404).json({ message: 'Review not found' });

    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this review' });
    }

    await review.deleteOne();
    await recalculateProductRating(req.params.id);
    const updatedProduct = await Product.findById(req.params.id).select('rating numReviews');
    return res.json({
      message: 'Review removed',
      rating: updatedProduct?.rating || 0,
      numReviews: updatedProduct?.numReviews || 0,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProductReviews, createProductReview, deleteProductReview };
