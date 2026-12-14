require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const Cart = require('./DAL/models/Cart');
const Product = require('./DAL/models/product.schema');
const Order = require('./DAL/models/Order');

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

// Routes will go here...

app.listen(3000, () => console.log('Server running on port 3000'));
