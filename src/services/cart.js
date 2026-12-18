const Cart = require('../models/cart');
const Product = require('../models/product');
const HttpError = require('../utils/HttpError');

exports.get = async (userId) =>
  (await Cart.findOne({ userId }).populate('items.productId', 'title price')) || { items: [] };

// Sets the quantity of one product; 0 removes it
exports.setItem = async (userId, productId, quantity) => {
  if (!Number.isInteger(quantity) || quantity < 0) {
    throw new HttpError(400, 'Quantity must be a positive integer or 0');
  }
  if (quantity > 0 && !(await Product.exists({ _id: productId }))) {
    throw new HttpError(404, 'Product not found');
  }
  const cart = (await Cart.findOne({ userId })) || new Cart({ userId, items: [] });
  cart.items = cart.items.filter((item) => String(item.productId) !== String(productId));
  if (quantity > 0) cart.items.push({ productId, quantity });
  await cart.save();
  return exports.get(userId);
};
