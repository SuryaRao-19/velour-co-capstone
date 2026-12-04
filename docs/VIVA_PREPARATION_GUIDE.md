# VELOUR.CO — Viva Preparation Guide

1. **Authentication & Security:** JWT Bearer auth (`protect`, `admin` middleware), Bcrypt password hashing in `User.js` `pre('save')`, public registration forced to `customer`, plus `/forgot-password` & `/reset-password`.
2. **Database Design:** 6 Mongoose collections (`User`, `Category`, `Product`, `Cart`, `Review`, `Order`) with unique indexes on `Cart.user`, `Product.slug`, and `{ product, user }` on `Review`.
3. **Key API Routes:** `POST /api/orders` (server-side INR price/promo calculation via `utils/pricing.js` with 12% GST & free shipping >= ₹2,999 + atomic `$inc` stock decrement + DB cart clear), `POST /api/products/:id/reviews` (duplicate guard + `verifiedPurchase` check + average rating recalculation), `PATCH /api/orders/:id/cancel` (restores stock atomically).
4. **Demo Credentials (Password: `demo1234`):** `customer@velour.co` and `admin@velour.co`.
