const http = require('node:http');
const mongoose = require('mongoose');
const env = require('./config/env');
const app = require('./app');
const attachSocket = require('./socket');

async function start() {
  await mongoose.connect(env.mongoUrl);
  const server = http.createServer(app);
  app.set('io', attachSocket(server));
  server.listen(env.port, () => console.log(`Server running on port ${env.port}`));
}

start().catch((err) => {
  console.error('Cannot start:', err.message);
  process.exit(1);
});
