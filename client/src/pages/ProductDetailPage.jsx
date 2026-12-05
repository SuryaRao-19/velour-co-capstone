import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Star,
  Heart,
  ChevronRight,
  ChevronLeft,
  Maximize2,
  X,
  Plus,
  Minus,
  Check,
  BadgeCheck,
  Trash2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import API from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ScrollReveal } from '../components/ScrollReveal';
import { formatINR } from '../utils/currency';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user, isAdmin, toggleWishlist, isInWishlist } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('reviews');

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [{ data }, revRes] = await Promise.all([
        API.get(`/api/products/${id}`),
        API.get(`/api/products/${id}/reviews`),
      ]);
      setProduct(data);
      setReviews(revRes.data.reviews || []);
      setActiveImage(0);
      setSelectedColor(data.colors?.[0]?.name || '');
      setSelectedSize(data.sizes?.[0] || '');
      setQuantity(data.stock > 0 ? 1 : 0);
    } catch {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const images = product?.images?.length
    ? product.images
    : ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900'];

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') setActiveImage((p) => (p + 1) % images.length);
      if (e.key === 'ArrowLeft') setActiveImage((p) => (p - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, images.length]);

  const handleAddToCart = async () => {
    if (product.stock <= 0 || quantity < 1) return;
    try {
      await addToCart(product, quantity, selectedColor, selectedSize, true);
      toast.success(`Added ${quantity} × ${product.title} to bag`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add item to bag');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Sign in to post a review');
    setSubmittingReview(true);
    try {
      const { data } = await API.post(`/api/products/${product._id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment,
      });
      setReviews((prev) => [data.review, ...prev]);
      setProduct((prev) => ({ ...prev, rating: data.rating, numReviews: data.numReviews }));
      setReviewComment('');
      toast.success('Review published');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not post review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      const { data } = await API.delete(`/api/products/${product._id}/reviews/${reviewId}`);
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
      setProduct((prev) => ({ ...prev, rating: data.rating, numReviews: data.numReviews }));
      toast.success('Review deleted');
    } catch {
      toast.error('Failed to delete review');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-9 h-9 rounded-full border-2 border-black/15 border-t-black animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-md mx-auto my-20 text-center space-y-4">
        <h2 className="font-display text-2xl font-bold">Piece Not Found</h2>
        <Link to="/shop" className="inline-block px-6 py-3 rounded-full bg-black text-white text-xs font-bold">
          Return to Shop
        </Link>
      </div>
    );
  }

  const isFavorited = isInWishlist(product._id);
  const discountPct =
    product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16">
      <div>
        <nav className="flex items-center gap-2 text-xs text-black/55 mb-7">
          <Link to="/" className="hover:text-black">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/shop" className="hover:text-black">Shop</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-black font-semibold truncate">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 flex flex-col-reverse sm:flex-row gap-4">
            {images.length > 1 && (
              <div className="flex sm:flex-col gap-3 overflow-x-auto sm:w-28 shrink-0">
                {images.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    className={`w-20 h-24 sm:w-full sm:h-32 rounded-[18px] bg-[#F0EEED] overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                      activeImage === i ? 'border-black' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div
              onClick={() => setLightboxOpen(true)}
              className="group relative flex-1 aspect-[4/4.6] rounded-[24px] bg-[#F0EEED] overflow-hidden cursor-zoom-in"
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={images[activeImage]}
                  src={images[activeImage]}
                  alt={product.title}
                  initial={{ opacity: 0.35 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0.35 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                />
              </AnimatePresence>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxOpen(true);
                }}
                className="absolute bottom-4 right-4 px-3.5 py-2 rounded-full bg-white/90 hover:bg-white text-black text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Zoom ({activeImage + 1}/{images.length})</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-black/50">
                {product.category?.name} &middot; {product.dressStyle}
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-black mt-1 leading-tight">
                {product.title}
              </h1>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${
                      s <= Math.round(product.rating)
                        ? 'fill-[#FFC633] text-[#FFC633]'
                        : 'fill-black/10 text-black/10'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-semibold text-black">
                {product.rating}/<span className="text-black/45">5</span>
              </span>
              <span className="text-xs text-black/55">({product.numReviews} verified reviews)</span>
            </div>

            <div className="flex items-center gap-3 tabular-nums">
              <span className="text-3xl font-extrabold text-black">{formatINR(product.price)}</span>
              {discountPct > 0 && (
                <>
                  <span className="text-xl font-bold text-black/35 line-through">
                    {formatINR(product.compareAtPrice)}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#FF3333]/10 text-[#FF3333] text-xs font-bold">
                    -{discountPct}%
                  </span>
                </>
              )}
              {product.stock > 0 && product.stock <= 5 && (
                <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                  Only {product.stock} left
                </span>
              )}
            </div>

            <p className="text-sm text-black/65 leading-relaxed pb-4 border-b border-black/10">
              {product.description}
            </p>

            {product.colors?.length > 0 && (
              <div className="space-y-2.5 pb-4 border-b border-black/10">
                <p className="text-xs text-black/60 font-medium">
                  Select Color: <span className="text-black font-bold">{selectedColor}</span>
                </p>
                <div className="flex items-center gap-3">
                  {product.colors.map((c) => {
                    const active = selectedColor === c.name;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                        className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-transform ${
                          active ? 'border-black scale-110 ring-2 ring-black/20' : 'border-black/15'
                        }`}
                      >
                        {active && (
                          <Check className={`w-4 h-4 ${c.name === 'White' || c.name === 'Stone' || c.name === 'Cream' ? 'text-black' : 'text-white'}`} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {product.sizes?.length > 0 && (
              <div className="space-y-2.5 pb-4 border-b border-black/10">
                <p className="text-xs text-black/60 font-medium">Choose Size</p>
                <div className="flex flex-wrap gap-2.5">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                        selectedSize === sz
                          ? 'bg-black text-white font-semibold'
                          : 'bg-[#F0F0F0] text-black/70 hover:text-black'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <div className="flex items-center gap-5 px-5 py-3.5 rounded-full bg-[#F0F0F0]">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="text-black hover:opacity-60 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-sm font-bold tabular-nums w-4 text-center">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="text-black hover:opacity-60 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleAddToCart}
                className="flex-1 py-4 rounded-full bg-black hover:bg-black/85 disabled:bg-black/25 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
              </button>

              <button
                type="button"
                onClick={async () => {
                  if (!user) return toast.error('Sign in to save to wishlist');
                  try {
                    const res = await toggleWishlist(product._id);
                    toast.success(res?.added ? 'Saved to wishlist' : 'Removed from wishlist');
                  } catch {
                    toast.error('Could not update wishlist');
                  }
                }}
                className="p-4 rounded-full border border-black/15 hover:border-black cursor-pointer"
                aria-label="Wishlist"
              >
                <Heart className={`w-5 h-5 ${isFavorited ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <ScrollReveal>
        <section className="space-y-8">
          <div className="grid grid-cols-3 border-b border-black/10 text-center text-sm sm:text-base">
            {[
              { id: 'details', label: 'Product Details' },
              { id: 'reviews', label: `Rating & Reviews (${reviews.length})` },
              { id: 'shipping', label: 'Sizing & Care' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`relative py-4 font-semibold transition-colors cursor-pointer ${
                  activeTab === t.id ? 'text-black' : 'text-black/50 hover:text-black'
                }`}
              >
                {t.label}
                {activeTab === t.id && (
                  <motion.span
                    layoutId="detailTabUnderline"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute left-0 right-0 -bottom-px h-0.5 bg-black"
                  />
                )}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'details' && (
              <motion.div
                key="details"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="p-8 rounded-3xl bg-[#F7F6F5] border border-black/10 space-y-3 text-sm text-black/75"
              >
                <p className="font-bold text-black text-base">Fabric & Construction</p>
                <p>{product.details || product.description}</p>
              </motion.div>
            )}

            {activeTab === 'shipping' && (
              <motion.div
                key="shipping"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="p-8 rounded-3xl bg-[#F7F6F5] border border-black/10 space-y-2 text-sm text-black/75"
              >
                <p className="font-bold text-black text-base">Fit, Returns & Dispatch</p>
                <p>Complimentary express shipping across India on orders over ₹2,999. Prices exclude 12% GST calculated at checkout. Easy 15-day exchanges and returns unworn with tags attached.</p>
              </motion.div>
            )}

            {activeTab === 'reviews' && (
              <motion.div
                key="reviews"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
              <div className="lg:col-span-5 p-6 rounded-[20px] border border-black/10 space-y-4 h-fit">
                <h3 className="font-bold text-lg text-black">Write a Review</h3>
                {user ? (
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button key={num} type="button" onClick={() => setReviewRating(num)} className="cursor-pointer">
                          <Star
                            className={`w-6 h-6 ${
                              num <= reviewRating ? 'fill-[#FFC633] text-[#FFC633]' : 'text-black/15'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={3}
                      required
                      minLength={3}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="How was the fit, fabric weight, and finish?"
                      className="w-full p-3.5 rounded-2xl bg-[#F0F0F0] text-sm outline-none focus:ring-2 focus:ring-black/15"
                    />
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="w-full py-3 rounded-full bg-black text-white text-xs font-bold cursor-pointer"
                    >
                      {submittingReview ? 'Publishing...' : 'Submit Review'}
                    </button>
                  </form>
                ) : (
                  <p className="text-xs text-black/60">
                    <Link to="/login" className="underline font-bold text-black">
                      Sign in
                    </Link>{' '}
                    to publish a verified review.
                  </p>
                )}
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {reviews.length === 0 ? (
                  <p className="col-span-2 text-sm text-black/50 py-10 text-center border border-black/10 rounded-[20px]">
                    No reviews yet. Be the first to review this piece.
                  </p>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev._id} className="p-6 rounded-[20px] border border-black/10 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-4 h-4 ${
                                s <= rev.rating ? 'fill-[#FFC633] text-[#FFC633]' : 'text-black/10'
                              }`}
                            />
                          ))}
                        </div>
                        {(user?._id === rev.user?._id || user?._id === rev.user || isAdmin) && (
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev._id)}
                            className="text-black/40 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 font-bold text-sm text-black">
                        <span>{rev.name}</span>
                        {rev.verifiedPurchase && <CheckCircleVerified />}
                      </div>
                      <p className="text-xs sm:text-sm text-black/65 leading-relaxed">"{rev.comment}"</p>
                      <p className="text-[11px] text-black/40">
                        Posted on {new Date(rev.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </ScrollReveal>

      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex flex-col items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-5 right-5 p-2.5 rounded-full bg-white/10 text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div onClick={(e) => e.stopPropagation()} className="relative max-w-3xl w-full flex items-center justify-center">
              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveImage((p) => (p - 1 + images.length) % images.length)}
                  className="absolute left-2 sm:-left-14 p-3 rounded-full bg-white/10 text-white cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
              <img
                src={images[activeImage]}
                alt={product.title}
                className="max-h-[78vh] w-auto rounded-2xl object-contain"
              />
              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveImage((p) => (p + 1) % images.length)}
                  className="absolute right-2 sm:-right-14 p-3 rounded-full bg-white/10 text-white cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CheckCircleVerified() {
  return <BadgeCheck className="w-4 h-4 fill-[#01AB31] text-white" title="Verified Buyer" />;
}
