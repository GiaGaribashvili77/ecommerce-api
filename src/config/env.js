require('dotenv').config({ quiet: true });

for (const name of ['MONGO_URL', 'JWT_SECRET']) {
  if (!process.env[name]) throw new Error(`Missing environment variable: ${name}`);
}

module.exports = {
  port: process.env.PORT || 3000,
  mongoUrl: process.env.MONGO_URL,
  jwtSecret: process.env.JWT_SECRET,
  accessTtl: '15m',
  sessionDays: 7,
};
