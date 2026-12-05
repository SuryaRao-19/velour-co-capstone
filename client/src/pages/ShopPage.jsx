import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, Check, ChevronRight, Search } from 'lucide-react';
import API from '../services/api';
import ProductCard from '../components/ProductCard';
import { ScrollReveal, ScrollStagger, ScrollStaggerItem } from '../components/ScrollReveal';

const COLOR_FILTERS = [
  { name: 'Black', hex: '#121212' },
  { name: 'Olive', hex: '#4F5D3B' },
  { name: 'Charcoal', hex: '#2B2B2B' },
  { name: 'Stone', hex: '#D8D4CD' },
  { name: 'Indigo', hex: '#283B5B' },
  { name: 'Camel', hex: '#B98D5C' },
  { name: 'White', hex: '#F5F5F5' },
];

const SIZE_FILTERS = ['Small', 'Medium', 'Large', 'X-Large', 'One Size'];
const STYLE_FILTERS = ['All', 'Casual', 'Formal', 'Streetwear', 'Athletic'];

function FilterPanel({
  categories,
  category,
  color,
  size,
  style,
  localMin,
  localMax,
  setLocalMin,
  setLocalMax,
  updateFilter,
  applyPrice,
  resetAll,
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-black/10">
        <h3 className="font-bold text-lg text-black">Filters</h3>
        <SlidersHorizontal className="w-4 h-4 text-black/50" />
      </div>

      <div className="space-y-2.5 pb-5 border-b border-black/10">
        <button
          type="button"
          onClick={() => updateFilter('category', 'all')}
          className={`w-full flex items-center justify-between text-sm py-1 cursor-pointer ${
            category === 'all' ? 'font-bold text-black' : 'text-black/60 hover:text-black'
          }`}
        >
          <span>All Departments</span>
          <ChevronRight className="w-4 h-4" />
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            type="button"
            onClick={() => updateFilter('category', cat.slug)}
            className={`w-full flex items-center justify-between text-sm py-1 cursor-pointer ${
              category === cat.slug ? 'font-bold text-black' : 'text-black/60 hover:text-black'
            }`}
          >
            <span>{cat.name}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        ))}
      </div>

      <form onSubmit={applyPrice} className="space-y-3 pb-5 border-b border-black/10">
        <h4 className="font-bold text-sm text-black">Price Range (₹)</h4>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min ₹"
            value={localMin}
            onChange={(e) => setLocalMin(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#F0F0F0] text-xs font-semibold outline-none"
          />
          <input
            type="number"
            min="0"
            placeholder="Max ₹"
            value={localMax}
            onChange={(e) => setLocalMax(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#F0F0F0] text-xs font-semibold outline-none"
          />
        </div>
        <button
          type="submit"
          className="w-full py-2 rounded-full bg-black text-white text-xs font-semibold cursor-pointer"
        >
          Apply Price
        </button>
      </form>

      <div className="space-y-3 pb-5 border-b border-black/10">
        <h4 className="font-bold text-sm text-black">Colors</h4>
        <div className="flex flex-wrap gap-2.5">
          {COLOR_FILTERS.map((c) => {
            const active = color === c.name;
            return (
              <button
                key={c.name}
                type="button"
                title={c.name}
                onClick={() => updateFilter('color', active ? 'All' : c.name)}
                style={{ backgroundColor: c.hex }}
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-transform cursor-pointer ${
                  active ? 'border-black scale-110 ring-2 ring-black/20' : 'border-black/15'
                }`}
              >
                {active && (
                  <Check className={`w-3.5 h-3.5 ${c.name === 'White' || c.name === 'Stone' ? 'text-black' : 'text-white'}`} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 pb-5 border-b border-black/10">
        <h4 className="font-bold text-sm text-black">Size</h4>
        <div className="flex flex-wrap gap-2">
          {SIZE_FILTERS.map((sz) => {
            const active = size === sz;
            return (
              <button
                key={sz}
                type="button"
                onClick={() => updateFilter('size', active ? 'All' : sz)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  active ? 'bg-black text-white' : 'bg-[#F0F0F0] text-black/70 hover:text-black'
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5 pb-4">
        <h4 className="font-bold text-sm text-black">Dress Style</h4>
        {STYLE_FILTERS.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => updateFilter('style', st)}
            className={`w-full flex items-center justify-between text-sm py-1 cursor-pointer ${
              style === st ? 'font-bold text-black' : 'text-black/60 hover:text-black'
            }`}
          >
            <span>{st}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={resetAll}
        className="w-full py-2.5 rounded-full border border-black/20 hover:border-black text-xs font-bold text-black cursor-pointer"
      >
        Reset All Filters
      </button>
    </div>
  );
}

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadedQuery, setLoadedQuery] = useState('');
  const [pages, setPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const keyword = searchParams.get('keyword') || '';
  const category = searchParams.get('category') || 'all';
  const style = searchParams.get('style') || 'All';
  const color = searchParams.get('color') || 'All';
  const size = searchParams.get('size') || 'All';
  const sort = searchParams.get('sort') || 'newest';
  const newArrivals = searchParams.get('newArrivals') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const page = Number(searchParams.get('page')) || 1;

  const [localMin, setLocalMin] = useState(minPrice);
  const [localMax, setLocalMax] = useState(maxPrice);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (keyword) params.set('keyword', keyword);
    if (category !== 'all') params.set('category', category);
    if (style !== 'All') params.set('style', style);
    if (color !== 'All') params.set('color', color);
    if (size !== 'All') params.set('size', size);
    if (newArrivals === 'true') params.set('newArrivals', 'true');
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (sort) params.set('sort', sort);
    params.set('page', page);
    params.set('limit', 16);
    return params.toString();
  }, [keyword, category, style, color, size, newArrivals, minPrice, maxPrice, sort, page]);

  useEffect(() => {
    API.get('/api/categories')
      .then(({ data }) => setCategories(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    API.get(`/api/products?${queryString}`)
      .then(({ data }) => {
        if (active) {
          setProducts(data.products || []);
          setPages(data.pages || 1);
          setTotalProducts(data.totalProducts || 0);
        }
      })
      .catch(() => {
        if (active) {
          setProducts([]);
          setPages(1);
          setTotalProducts(0);
        }
      })
      .finally(() => {
        if (active) setLoadedQuery(queryString);
      });

    return () => {
      active = false;
    };
  }, [queryString]);

  const loading = loadedQuery !== queryString;

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value && value !== 'all' && value !== 'All') {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    next.set('page', 1);
    setSearchParams(next);
  };

  const applyPrice = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (localMin) next.set('minPrice', localMin);
    else next.delete('minPrice');
    if (localMax) next.set('maxPrice', localMax);
    else next.delete('maxPrice');
    next.set('page', 1);
    setSearchParams(next);
  };

  const resetAll = () => {
    setLocalMin('');
    setLocalMax('');
    setSearchParams({});
  };

  const headingTitle =
    style !== 'All'
      ? style
      : newArrivals === 'true'
      ? 'New Arrivals'
      : category !== 'all'
      ? categories.find((c) => c.slug === category)?.name || 'Collection'
      : 'All Collection';

  const filterProps = {
    categories,
    category,
    color,
    size,
    style,
    localMin,
    localMax,
    setLocalMin,
    setLocalMax,
    updateFilter,
    applyPrice,
    resetAll,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="hidden lg:block lg:col-span-3 rounded-[20px] border border-black/10 p-6 h-fit bg-white">
          <FilterPanel {...filterProps} />
        </aside>

        <div className="lg:col-span-9 space-y-6">
          <ScrollReveal yOffset={14}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-black">
                  {headingTitle}
                </h1>
                {keyword && (
                  <p className="text-xs text-black/60 mt-1">
                    Search results for "<span className="font-semibold text-black">{keyword}</span>"
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs sm:text-sm text-black/55 tabular-nums">
                  Showing {products.length} of {totalProducts} Products
                </span>

                <select
                  value={sort}
                  onChange={(e) => updateFilter('sort', e.target.value)}
                  className="px-3 py-1.5 rounded-full bg-[#F0F0F0] text-xs font-semibold text-black focus:outline-none cursor-pointer"
                >
                  <option value="newest">Newest</option>
                  <option value="rating">Most Popular</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>

                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden p-2 rounded-full bg-[#F0F0F0] text-black"
                  aria-label="Open filters"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                </button>
              </div>
            </div>
          </ScrollReveal>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="space-y-3">
                  <div className="aspect-[4/5] rounded-[20px] bg-[#F0EEED] animate-pulse" />
                  <div className="h-4 w-3/4 rounded-full bg-[#F0EEED] animate-pulse" />
                  <div className="h-4 w-1/3 rounded-full bg-[#F0EEED] animate-pulse" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-3xl border border-black/10 p-12 text-center space-y-3">
              <Search className="w-8 h-8 text-black/35 mx-auto" />
              <h3 className="font-display text-xl font-bold">No pieces match these filters</h3>
              <p className="text-xs text-black/60">Try clearing a size, color, or price constraint.</p>
              <button
                type="button"
                onClick={resetAll}
                className="px-6 py-2.5 rounded-full bg-black text-white text-xs font-bold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <ScrollStagger
              key={queryString}
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5"
            >
              {products.map((product) => (
                <ScrollStaggerItem key={product._id}>
                  <ProductCard product={product} />
                </ScrollStaggerItem>
              ))}
            </ScrollStagger>
          )}

          {pages > 1 && (
            <div className="pt-8 border-t border-black/10 flex items-center justify-between">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => updateFilter('page', page - 1)}
                className="px-4 py-2 rounded-xl border border-black/15 text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>

              <div className="flex items-center gap-1.5">
                {[...Array(pages).keys()].map((x) => (
                  <button
                    key={x + 1}
                    type="button"
                    onClick={() => updateFilter('page', x + 1)}
                    className={`w-9 h-9 rounded-xl text-xs font-bold cursor-pointer ${
                      page === x + 1 ? 'bg-[#F0F0F0] text-black' : 'text-black/50 hover:text-black'
                    }`}
                  >
                    {x + 1}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={page >= pages}
                onClick={() => updateFilter('page', page + 1)}
                className="px-4 py-2 rounded-xl border border-black/15 text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div onClick={() => setMobileFiltersOpen(false)} className="fixed inset-0 bg-black/50" />
          <div className="relative z-10 w-80 bg-white h-full p-6 overflow-y-auto">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-[#F0F0F0]"
            >
              <X className="w-4 h-4" />
            </button>
            <FilterPanel {...filterProps} />
          </div>
        </div>
      )}
    </div>
  );
}
