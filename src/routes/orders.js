const router = require('express').Router();
const orderService = require('../services/order');
const { auth, adminOnly } = require('../middleware/auth');

router.use(auth);

router.post('/', async (req, res) => {
  res.status(201).json(await orderService.checkout(req.user.userId, req.body?.shippingAddress));
});
router.get('/', async (req, res) => {
  res.json(await orderService.listFor(req.user.userId));
});
router.patch('/:id/status', adminOnly, async (req, res) => {
  const order = await orderService.updateStatus(req.params.id, req.body?.status);
  // Real time: tell the owner of the order
  req.app.get('io')?.to(String(order.userId))
    .emit('order:status', { orderId: order.id, status: order.status });
  res.json(order);
});

module.exports = router;
