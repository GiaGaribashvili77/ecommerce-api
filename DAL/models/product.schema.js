const mongoose = require('mongoose');

const product = new mongoose.Schema({
    title: { type: String, required: true },
    description: String, 
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0 },
    category: String
}, { timestamps: true });

module.exports = mongoose.model('Product', product);
