const router = require('express').Router();
const cartService = require('../services/cart');
const { auth } = require('../middleware/auth');

// The user comes from the token, so nobody can touch another user's cart
router.use(auth);

router.get('/', async (req, res) => {
  res.json(await cartService.get(req.user.userId));
});
router.put('/items/:productId', async (req, res) => {
  res.json(await cartService.setItem(req.user.userId, req.params.productId, req.body?.quantity));
});

module.exports = router;
