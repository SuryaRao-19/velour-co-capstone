const Product = require('../models/Product');
const Category = require('../models/Category');

const getProducts = async (req, res, next) => {
  try {
    const pageSize = Number(req.query.limit) || 12;
    const page = Number(req.query.page) || 1;
    const filter = { status: 'active' };

    if (req.query.keyword && req.query.keyword.trim()) {
      const regex = new RegExp(req.query.keyword.trim(), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    if (req.query.category && req.query.category !== 'all') {
      const catParam = req.query.category;
      const found = await Category.findOne({
        $or: [{ slug: catParam }, { _id: /^[0-9a-fA-F]{24}$/.test(catParam) ? catParam : null }],
      });
      if (found) filter.category = found._id;
    }

    if (req.query.style && req.query.style !== 'All') {
      filter.dressStyle = req.query.style;
    }

    if (req.query.size && req.query.size !== 'All') {
      filter.sizes = req.query.size;
    }

    if (req.query.color && req.query.color !== 'All') {
      filter['colors.name'] = new RegExp(`^${req.query.color.trim()}$`, 'i');
    }

    if (req.query.newArrivals === 'true') {
      filter.isNewArrival = true;
    }

    if (req.query.featured === 'true') {
      filter.isFeatured = true;
    }

    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : 0;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : 9999999;
    filter.price = { $gte: minPrice, $lte: maxPrice };

    let sortOption = { createdAt: -1 };
    if (req.query.sort === 'price-asc') sortOption = { price: 1 };
    else if (req.query.sort === 'price-desc') sortOption = { price: -1 };
    else if (req.query.sort === 'rating') sortOption = { rating: -1, numReviews: -1 };

    const count = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .populate('category', 'name slug')
      .sort(sortOption)
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    return res.json({
      products,
      page,
      pages: Math.ceil(count / pageSize) || 1,
      totalProducts: count,
    });
  } catch (err) {
    next(err);
  }
};

const getFeaturedProducts = async (req, res, next) => {
  try {
    const [newArrivals, topSelling] = await Promise.all([
      Product.find({ status: 'active', isNewArrival: true }).populate('category', 'name slug').limit(4),
      Product.find({ status: 'active', isFeatured: true })
        .populate('category', 'name slug')
        .sort({ rating: -1 })
        .limit(4),
    ]);
    return res.json({ newArrivals, topSelling });
  } catch (err) {
    next(err);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const isId = /^[0-9a-fA-F]{24}$/.test(req.params.id);
    const product = isId
      ? await Product.findById(req.params.id).populate('category', 'name slug')
      : await Product.findOne({ slug: req.params.id }).populate('category', 'name slug');

    if (!product) return res.status(404).json({ message: 'Product not found' });
    return res.json(product);
  } catch (err) {
    next(err);
  }
};

const createProduct = async (req, res, next) => {
  try {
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

    if (!title || !description || price === undefined || !category) {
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
      description,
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
  } catch (err) {
    next(err);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const fields = [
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
    fields.forEach((f) => {
      if (req.body[f] !== undefined) product[f] = req.body[f];
    });

    const updated = await product.save();
    return res.json(updated);
  } catch (err) {
    next(err);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Product not found' });
    return res.json({ message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getProducts,
  getFeaturedProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
