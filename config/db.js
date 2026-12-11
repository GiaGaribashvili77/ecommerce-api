const mongoose = require('mongoose');

// Connects to MongoDB once, when the app starts
async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log('Connected to MongoDB');
    } catch (err) {
        console.error('Cannot connect to the database:', err.message);
        process.exit(1);
    }
}

module.exports = connectDB;