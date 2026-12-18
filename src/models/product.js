const { Schema, model } = require('mongoose');

module.exports = model('Product', new Schema({
  title: { type: String, required: true, trim: true },
  description: String,
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0 },
  category: String,
}, { timestamps: true }));
