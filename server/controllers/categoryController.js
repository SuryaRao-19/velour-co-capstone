const Category = require('../models/Category');
const asyncHandler = require('../utils/asyncHandler');

function slugifyCategory(name) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({}).sort({ name: 1 });
  return res.json(categories);
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, description, imageUrl } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ message: 'Category name is required' });
  }

  const slug = slugifyCategory(name);
  const exists = await Category.findOne({ slug });
  if (exists) {
    return res.status(409).json({ message: 'A category with this name already exists' });
  }

  const category = await Category.create({
    name: name.trim(),
    slug,
    description: description || '',
    imageUrl: imageUrl || '',
  });
  return res.status(201).json(category);
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ message: 'Category not found' });

  if (req.body.name?.trim()) {
    const nextName = req.body.name.trim();
    const nextSlug = slugifyCategory(nextName);
    const conflict = await Category.findOne({ slug: nextSlug, _id: { $ne: category._id } });
    if (conflict) {
      return res.status(409).json({ message: 'Another category already uses this name' });
    }
    category.name = nextName;
    category.slug = nextSlug;
  }

  if (req.body.description !== undefined) category.description = req.body.description;
  if (req.body.imageUrl !== undefined) category.imageUrl = req.body.imageUrl;

  const updated = await category.save();
  return res.json(updated);
});

const deleteCategory = asyncHandler(async (req, res) => {
  const deleted = await Category.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Category not found' });

  return res.json({ message: 'Category removed' });
});

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
