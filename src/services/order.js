const Cart = require('../models/cart');
const Order = require('../models/order');
const Product = require('../models/product');
const HttpError = require('../utils/HttpError');

const restock = (items) => Promise.all(items.map((item) =>
  Product.updateOne({ _id: item.productId }, { $inc: { stock: item.quantity } })));

// Takes stock only if enough is left, so two buyers cannot get the last item
async function reserve({ productId, quantity }) {
  const product = await Product.findOneAndUpdate(
    { _id: productId, stock: { $gte: quantity } },
    { $inc: { stock: -quantity } },
  );
  if (!product) throw new HttpError(409, 'Not enough stock');
  return { productId, quantity, title: product.title, price: product.price };
}

exports.checkout = async (userId, shippingAddress) => {
  // Removing the cart first prevents a double checkout
  const cart = await Cart.findOneAndDelete({ userId });
  if (!cart?.items.length) throw new HttpError(400, 'Cart is empty');

  const items = [];
  try {
    for (const item of cart.items) items.push(await reserve(item));
    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    return await Order.create({
      userId, items, shippingAddress, totalAmount: Math.round(total * 100) / 100,
    });
  } catch (err) {
    await restock(items);
    await Cart.create({ userId, items: cart.items });
    throw err;
  }
};

exports.listFor = (userId) => Order.find({ userId }).sort('-createdAt');

exports.updateStatus = async (id, status) => {
  if (!Order.schema.path('status').enumValues.includes(status)) throw new HttpError(400, 'Invalid status');
  const order = await Order.findById(id);
  if (!order) throw new HttpError(404, 'Order not found');
  if (order.status === 'cancelled') throw new HttpError(409, 'Order is cancelled');
  order.status = status;
  await order.save();
  if (status === 'cancelled') await restock(order.items);
  return order;
};
