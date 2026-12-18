const { Schema, model } = require('mongoose');

// One document per logged-in device
const sessionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  tokenHash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, expires: 0 }, // MongoDB deletes it when expired
});

module.exports = model('Session', sessionSchema);
