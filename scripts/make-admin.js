// Usage: npm run make-admin -- someone@mail.com  (log in again afterwards)
const mongoose = require('mongoose');
const env = require('../src/config/env');
const User = require('../src/models/user');

(async () => {
  await mongoose.connect(env.mongoUrl);
  const { matchedCount } = await User.updateOne({ email: process.argv[2] }, { role: 'admin' });
  console.log(matchedCount ? 'User is now admin' : 'User not found');
  await mongoose.disconnect();
})();
