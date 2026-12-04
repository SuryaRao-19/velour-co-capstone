# VELOUR.CO — Contemporary Fashion & Editorial E-Commerce Platform

> **Major Capstone Project (Domain 03 — E-Commerce Platform)**  
> Built with **MongoDB, Express.js, React 19, Node.js (MERN)**, Tailwind CSS v4, Framer Motion, Lenis, Zod, and Sonner.

---

## 1. Overview & Features

* **Editorial Luxury Storefront:** High-contrast monochrome + warm stone (`#F2F0F1`, `#F0EEED`) design system with `Syne` display typography, infinite fashion marquee, asymmetric 2x2 **Browse by Dress Style** Bento grid, Lenis smooth scroll, and Framer Motion scroll-fade reveals.
* **24-Item Curated Fashion Catalog:** 5 departments (`Outerwear & Coats`, `Knitwear & Tees`, `Trousers & Denim`, `Footwear`, `Bags & Accessories`) and 4 dress styles (`Casual`, `Formal`, `Streetwear`, `Athletic`), with multi-angle studio photos, color swatches, and size pills.
* **Interactive Image Experience:** Hover dual-angle crossfade on product cards + click-to-zoom full-screen Lightbox gallery on product detail pages.
* **Persistent MongoDB Cart, Drawer & Wishlist:** Slide-over Cart Drawer synced with MongoDB `/api/cart`, plus dedicated `/cart` and `/wishlist` pages.
* **Promo Codes, INR Checkout & Order Lifecycle:** Zod-validated Indian shipping form (6-digit PIN code + `+91` mobile), promo codes (`VELOUR10`, `WELCOME15`), complimentary express delivery above ₹2,999 (₹149 below), 12% GST invoice calculation, UPI/Razorpay Sandbox/COD payment modes, atomic stock decrement, 4-step tracking, and customer order cancellation restoring stock.
* **Admin Control Suite (`/admin`):** Role-protected analytics dashboard, garment CRUD, order fulfillment updater, and category management.

---

## 2. Demo Credentials (Password: `demo1234`)

| Role | Email | Password |
|---|---|---|
| **Customer** | `customer@velour.co` | `demo1234` |
| **Admin** | `admin@velour.co` | `demo1234` |

Promo codes: `VELOUR10` (10% off), `WELCOME15` (15% off).

---

## 3. Run Locally

```bash
npm install
npm --prefix server install
npm --prefix client install
npm run seed
npm test
npm run dev
```

* Frontend: `http://localhost:5173`
* Backend API: `http://localhost:5000`
