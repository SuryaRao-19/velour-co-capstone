import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, CheckCircle2, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import API from '../services/api';
import ProductCard from '../components/ProductCard';
import { ScrollReveal, ScrollStagger, ScrollStaggerItem } from '../components/ScrollReveal';

const BRAND_MARQUEE = [
  'MUMBAI ATELIER',
  'BENGALURU STUDIO',
  'MILANO TAILORING',
  'TOKYO SELVEDGE',
  'NEW DELHI FLAGSHIP',
  'PARIS KNITWEAR',
];

const DRESS_STYLES = [
  {
    name: 'Casual',
    span: 'md:col-span-5',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&auto=format&fit=crop&q=85',
  },
  {
    name: 'Formal',
    span: 'md:col-span-7',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=900&auto=format&fit=crop&q=85',
  },
  {
    name: 'Streetwear',
    span: 'md:col-span-7',
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=900&auto=format&fit=crop&q=85',
  },
  {
    name: 'Athletic',
    span: 'md:col-span-5',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&auto=format&fit=crop&q=85',
  },
];

const TESTIMONIALS = [
  {
    name: 'Ananya M. — Mumbai',
    quote:
      'I am blown away by the quality and tailoring of the pieces from VELOUR.CO. From heavyweight organic tees to wool coats, every garment exceeds expectations.',
  },
  {
    name: 'Rohan K. — Bengaluru',
    quote:
      'Finding minimalist clothes with clean proportions used to be a challenge until I discovered VELOUR.CO. The fit guide and fabric weights are spot on.',
  },
  {
    name: 'Vikram L. — New Delhi',
    quote:
      'As someone who lives in tailored trousers and cropped outerwear, the curation here feels effortless. Fast Pan-India dispatch and zero packaging waste.',
  },
];

export default function HomePage() {
  const [newArrivals, setNewArrivals] = useState([]);
  const [topSelling, setTopSelling] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/api/products/featured')
      .then(({ data }) => {
        setNewArrivals(data.newArrivals || []);
        setTopSelling(data.topSelling || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white">
      <section className="bg-[#F2F0F1] overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-0 lg:pt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 pb-12 lg:pb-20 space-y-6"
          >
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-extrabold uppercase leading-[0.98] tracking-tight text-black">
              Find clothes that match your style
            </h1>

            <p className="text-sm sm:text-base text-black/65 max-w-lg leading-relaxed">
              Browse through our curated collection of architecturally tailored garments, designed to elevate your everyday wardrobe and express effortless individuality.
            </p>

            <div>
              <Link
                to="/shop"
                className="inline-flex items-center justify-center px-10 py-3.5 rounded-full bg-black hover:bg-black/85 text-white text-sm font-semibold transition-all shadow-md"
              >
                Shop Now
              </Link>
            </div>

            <div className="pt-6 grid grid-cols-3 gap-4 sm:gap-8 max-w-lg">
              <div className="border-r border-black/10 pr-4">
                <p className="text-2xl sm:text-3xl font-extrabold text-black tabular-nums">200+</p>
                <p className="text-[11px] sm:text-xs text-black/60 mt-0.5">Studio Tailored Cuts</p>
              </div>
              <div className="border-r border-black/10 pr-4">
                <p className="text-2xl sm:text-3xl font-extrabold text-black tabular-nums">2,000+</p>
                <p className="text-[11px] sm:text-xs text-black/60 mt-0.5">High-Quality Fabrics</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-black tabular-nums">30,000+</p>
                <p className="text-[11px] sm:text-xs text-black/60 mt-0.5">Happy Clients</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 relative flex justify-center lg:justify-end"
          >
            <svg
              className="hidden sm:block absolute top-10 right-6 w-14 h-14 text-black z-20 pointer-events-none"
              viewBox="0 0 64 64"
              fill="currentColor"
            >
              <path d="M32 0C34 22 42 30 64 32C42 34 34 42 32 64C30 42 22 34 0 32C22 30 30 22 32 0Z" />
            </svg>
            <svg
              className="hidden sm:block absolute bottom-28 left-4 w-8 h-8 text-black z-20 pointer-events-none"
              viewBox="0 0 64 64"
              fill="currentColor"
            >
              <path d="M32 0C34 22 42 30 64 32C42 34 34 42 32 64C30 42 22 34 0 32C22 30 30 22 32 0Z" />
            </svg>

            <div className="relative w-full max-w-lg aspect-[4/4.4] rounded-t-3xl overflow-hidden shadow-lg">
              <img
                src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1100&auto=format&fit=crop&q=85"
                alt="VELOUR.CO Editorial Collection"
                className="w-full h-full object-cover object-top"
              />
              <Link
                to="/shop?newArrivals=true"
                className="absolute bottom-5 left-5 right-5 bg-white/90 backdrop-blur-md rounded-2xl px-5 py-3.5 flex items-center justify-between shadow-lg hover:bg-white transition-colors"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-black/55">
                    Editorial Drop 04
                  </span>
                  <p className="text-sm font-bold text-black">Autumn Outerwear & Knitwear</p>
                </div>
                <ArrowRight className="w-4 h-4 text-black" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="bg-black text-white py-6 overflow-hidden">
        <div className="animate-marquee flex items-center gap-16 whitespace-nowrap">
          {[...BRAND_MARQUEE, ...BRAND_MARQUEE].map((brand, i) => (
            <span
              key={i}
              className="font-display text-lg sm:text-2xl font-extrabold tracking-widest uppercase text-white/90"
            >
              {brand}
            </span>
          ))}
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-14 border-b border-black/10">
        <ScrollReveal>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase text-center tracking-tight mb-12">
            New Arrivals
          </h2>
        </ScrollReveal>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-[4/5] rounded-[20px] bg-[#F0EEED] animate-pulse" />
            ))}
          </div>
        ) : (
          <ScrollStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {newArrivals.map((product) => (
              <ScrollStaggerItem key={product._id}>
                <ProductCard product={product} />
              </ScrollStaggerItem>
            ))}
          </ScrollStagger>
        )}

        <div className="text-center mt-10">
          <Link
            to="/shop?newArrivals=true"
            className="inline-flex px-12 py-3.5 rounded-full border border-black/15 hover:border-black text-sm font-semibold text-black transition-colors"
          >
            View All
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <ScrollReveal>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase text-center tracking-tight mb-12">
            Top Selling
          </h2>
        </ScrollReveal>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-[4/5] rounded-[20px] bg-[#F0EEED] animate-pulse" />
            ))}
          </div>
        ) : (
          <ScrollStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {topSelling.map((product) => (
              <ScrollStaggerItem key={product._id}>
                <ProductCard product={product} />
              </ScrollStaggerItem>
            ))}
          </ScrollStagger>
        )}

        <div className="text-center mt-10">
          <Link
            to="/shop?sort=rating"
            className="inline-flex px-12 py-3.5 rounded-full border border-black/15 hover:border-black text-sm font-semibold text-black transition-colors"
          >
            View All
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ScrollReveal>
          <div className="bg-[#F0F0F0] rounded-[36px] p-6 sm:p-14">
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase text-center tracking-tight mb-10 sm:mb-14">
              Browse by Dress Style
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {DRESS_STYLES.map((style) => (
                <Link
                  key={style.name}
                  to={`/shop?style=${style.name}`}
                  className={`${style.span} group relative bg-white rounded-[20px] h-56 sm:h-72 overflow-hidden shadow-xs hover:shadow-xl transition-all`}
                >
                  <img
                    src={style.image}
                    alt={style.name}
                    className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/35 to-transparent" />
                  <span className="relative z-10 inline-block p-6 sm:p-8 font-bold text-2xl sm:text-3xl text-black">
                    {style.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <ScrollReveal>
          <div className="flex items-end justify-between mb-10">
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight">
              Our Happy Clients
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="p-7 rounded-[20px] border border-black/10 bg-white space-y-3 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-4 h-4 fill-[#FFC633] text-[#FFC633]" />
                  ))}
                </div>
                <div className="flex items-center gap-1.5 font-bold text-base text-black">
                  <span>{t.name}</span>
                  <CheckCircle2 className="w-4 h-4 fill-[#01AB31] text-white" />
                </div>
                <p className="text-sm text-black/65 leading-relaxed">"{t.quote}"</p>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
