const router = require('express').Router();
const Product = require('../models/product');
const HttpError = require('../utils/HttpError');
const { auth, adminOnly } = require('../middleware/auth');

// Keeps only the fields a client is allowed to set
const fields = ({ title, description, price, stock, category } = {}) =>
  ({ title, description, price, stock, category });
const defined = (object) =>
  Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined));
const found = (product) => {
  if (!product) throw new HttpError(404, 'Product not found');
  return product;
};
//Todo:refactor this bs database calls should not be in controller 
//Add normal filters and search
// GET /api/products?search=shirt&sort=-price&page=2&limit=10
router.get('/', async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
  const sort = ['price', '-price', 'title', '-createdAt'].includes(req.query.sort)
    ? req.query.sort : '-createdAt';
  const filter = {};
  if (req.query.search) {
    const safe = String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.title = new RegExp(safe, 'i');
  }
  const [items, total] = await Promise.all([
    Product.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter),
  ]);
  res.json({ items, page, total });
});
router.get('/:id', async (req, res) => {
  res.json(found(await Product.findById(req.params.id)));
});
router.post('/', auth, adminOnly, async (req, res) => {
  res.status(201).json(await Product.create(fields(req.body)));
});
router.put('/:id', auth, adminOnly, async (req, res) => {
  res.json(found(await Product.findByIdAndUpdate(req.params.id, defined(fields(req.body)),
    { returnDocument: 'after', runValidators: true })));
});
router.delete('/:id', auth, adminOnly, async (req, res) => {
  found(await Product.findByIdAndDelete(req.params.id));
  res.status(204).end();
});

module.exports = router;
