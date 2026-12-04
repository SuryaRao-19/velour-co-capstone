const Product = require('../models/Product');
const Category = require('../models/Category');
const asyncHandler = require('../utils/asyncHandler');

const SORT_MAP = {
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  rating: { rating: -1, numReviews: -1 },
  newest: { createdAt: -1 },
};

const EDITABLE_FIELDS = [
  'title',
  'description',
  'details',
  'price',
  'compareAtPrice',
  'category',
  'dressStyle',
  'colors',
  'sizes',
  'images',
  'stock',
  'isFeatured',
  'isNewArrival',
  'status',
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const getProducts = asyncHandler(async (req, res) => {
  const limit = Math.min(48, Math.max(1, Number(req.query.limit) || 12));
  const page = Math.max(1, Number(req.query.page) || 1);
  const filter = { status: 'active' };

  if (req.query.keyword?.trim()) {
    const regex = new RegExp(escapeRegex(req.query.keyword.trim()), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  if (req.query.category && req.query.category !== 'all') {
    const catParam = req.query.category.trim();
    const query = /^[0-9a-fA-F]{24}$/.test(catParam)
      ? { $or: [{ slug: catParam }, { _id: catParam }] }
      : { slug: catParam };

    const foundCategory = await Category.findOne(query);
    if (!foundCategory) {
      return res.json({ products: [], page: 1, pages: 1, totalProducts: 0 });
    }
    filter.category = foundCategory._id;
  }

  if (req.query.style && req.query.style !== 'All') {
    filter.dressStyle = req.query.style;
  }

  if (req.query.size && req.query.size !== 'All') {
    filter.sizes = req.query.size;
  }

  if (req.query.color && req.query.color !== 'All') {
    filter['colors.name'] = new RegExp(`^${escapeRegex(req.query.color.trim())}$`, 'i');
  }

  if (req.query.newArrivals === 'true') filter.isNewArrival = true;
  if (req.query.featured === 'true') filter.isFeatured = true;

  const parsedMin = Number(req.query.minPrice);
  const parsedMax = Number(req.query.maxPrice);
  const minPrice = Number.isFinite(parsedMin) && parsedMin >= 0 ? parsedMin : 0;
  const maxPrice = Number.isFinite(parsedMax) && parsedMax > 0 ? parsedMax : Number.MAX_SAFE_INTEGER;
  filter.price = { $gte: minPrice, $lte: maxPrice };

  const sortOption = SORT_MAP[req.query.sort] || { createdAt: -1 };
  const totalProducts = await Product.countDocuments(filter);

  const products = await Product.find(filter)
    .populate('category', 'name slug')
    .sort(sortOption)
    .limit(limit)
    .skip(limit * (page - 1));

  return res.json({
    products,
    page,
    pages: Math.ceil(totalProducts / limit) || 1,
    totalProducts,
  });
});

const getFeaturedProducts = asyncHandler(async (req, res) => {
  const [newArrivals, topSelling] = await Promise.all([
    Product.find({ status: 'active', isNewArrival: true })
      .populate('category', 'name slug')
      .limit(4),
    Product.find({ status: 'active', isFeatured: true })
      .populate('category', 'name slug')
      .sort({ rating: -1 })
      .limit(4),
  ]);

  return res.json({ newArrivals, topSelling });
});

const getProductById = asyncHandler(async (req, res) => {
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(req.params.id);
  const product = isObjectId
    ? await Product.findById(req.params.id).populate('category', 'name slug')
    : await Product.findOne({ slug: req.params.id }).populate('category', 'name slug');

  if (!product) return res.status(404).json({ message: 'Product not found' });
  return res.json(product);
});

const createProduct = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    details,
    price,
    compareAtPrice,
    category,
    dressStyle,
    colors,
    sizes,
    images,
    stock,
    isFeatured,
    isNewArrival,
  } = req.body;

  if (!title?.trim() || !description?.trim() || price === undefined || !category) {
    return res.status(400).json({ message: 'Title, description, price, and category are required' });
  }

  const baseSlug = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
  const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

  const product = await Product.create({
    title: title.trim(),
    slug,
    description: description.trim(),
    details: details || '',
    price: Number(price),
    compareAtPrice: Number(compareAtPrice) || 0,
    category,
    dressStyle: dressStyle || 'Casual',
    colors: colors?.length ? colors : [{ name: 'Obsidian', hex: '#111111' }],
    sizes: sizes?.length ? sizes : ['Small', 'Medium', 'Large', 'X-Large'],
    images: images?.length ? images : [],
    stock: Number(stock) || 0,
    isFeatured: Boolean(isFeatured),
    isNewArrival: Boolean(isNewArrival),
  });

  return res.status(201).json(product);
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  for (const field of EDITABLE_FIELDS) {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field];
    }
  }

  const updated = await product.save();
  return res.json(updated);
});

const deleteProduct = asyncHandler(async (req, res) => {
  const deleted = await Product.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Product not found' });

  return res.json({ message: 'Product removed from catalog' });
});

module.exports = {
  getProducts,
  getFeaturedProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
