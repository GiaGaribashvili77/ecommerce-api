const { test, before, after } = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const request = require('supertest');

// Always a separate database, because it is erased after the tests
process.env.MONGO_URL = process.env.TEST_MONGO_URL || 'mongodb://127.0.0.1:27017/ecommerce_test';
process.env.JWT_SECRET ||= 'test-secret';

const app = require('../src/app');
const User = require('../src/models/user');
const api = request(app);
const account = { name: 'Ann', email: 'ann@test.com', password: 'password123' };
const bearer = (token) => ({ Authorization: `Bearer ${token}` });
const login = async () => (await api.post('/api/auth/login').send(account).expect(200)).body;

before(async () => {
  await mongoose.connect(process.env.MONGO_URL);
  await mongoose.connection.dropDatabase();
  await User.init();
});
after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('register, refresh rotation and logout', async () => {
  await api.post('/api/auth/register').send(account).expect(201);
  await api.post('/api/auth/register').send(account).expect(409);
  const first = await login();
  const second = await api.post('/api/auth/refresh').send(first).expect(200);
  await api.post('/api/auth/refresh').send(first).expect(401);
  await api.post('/api/auth/logout').set(bearer(second.body.accessToken)).expect(204);
  await api.get('/api/cart').set(bearer(second.body.accessToken)).expect(401);
});

test('roles, cart, checkout and stock', async () => {
  const product = { title: 'Mug', price: 9.5, stock: 2 };
  const customer = bearer((await login()).accessToken);
  await api.post('/api/products').set(customer).send(product).expect(403);

  await User.updateOne({ email: account.email }, { role: 'admin' });
  const admin = bearer((await login()).accessToken);
  const { body } = await api.post('/api/products').set(admin).send(product).expect(201);
  const item = `/api/cart/items/${body._id}`;

  await api.put(item).set(admin).send({ quantity: 3 }).expect(200);
  await api.post('/api/orders').set(admin).expect(409);
  await api.put(item).set(admin).send({ quantity: 2 }).expect(200);
  const order = await api.post('/api/orders').set(admin).expect(201);
  assert.strictEqual(order.body.totalAmount, 19);
  assert.strictEqual((await api.get(`/api/products/${body._id}`)).body.stock, 0);

  await api.patch(`/api/orders/${order.body._id}/status`).set(admin)
    .send({ status: 'cancelled' }).expect(200);
  assert.strictEqual((await api.get(`/api/products/${body._id}`)).body.stock, 2);
});
