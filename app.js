require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const Cart = require('./DAL/models/cart.schema');
const Product = require('./DAL/models/product.schema');
const Order = require('./DAL/models/order.schema');

const app = express();
app.use(express.json());

// Routes
app.get('/', (req, res) => res.send('Hello'));

app.post('/api/cart', async (req, res) => {
  const { userId, productId, quantity } = req.body;

  try {
    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = await Cart.create({
        userId,
        items: [{ productId, quantity }]
      });
    } else {
      const itemIndex = cart.items.findIndex(
        item => item.productId.toString() === productId
      );

      if (itemIndex > -1) {
        cart.items[itemIndex].quantity += quantity;
      } else {
        cart.items.push({ productId, quantity });
      }
      await cart.save();
    }

    res.status(200).json(cart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/cart/:userId', async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.params.userId })
      .populate('items.productId', 'title price');

    if (!cart) return res.status(404).json({ message: 'Cart is empty' });
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Connect to DB and start server
async function startServer() {
  await connectDB();

  // Temporary test: creates 'ecommerce' DB and 'products' collection
  await Product.create({
    title: 'Test Laptop',
    price: 999,
    stock: 10
  });
  console.log('Test product saved!');

  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Server running on port ${port}`));
}

startServer();
