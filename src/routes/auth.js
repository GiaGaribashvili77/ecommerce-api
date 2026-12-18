const router = require('express').Router();
const authService = require('../services/auth');
const { auth } = require('../middleware/auth');

router.post('/register', async (req, res) => {
  res.status(201).json(await authService.register(req.body || {}));
});
router.post('/login', async (req, res) => {
  res.json(await authService.login(req.body || {}));
});
router.post('/refresh', async (req, res) => {
  res.json(await authService.refresh(req.body?.refreshToken));
});
router.post('/logout', auth, async (req, res) => {
  await authService.logout(req.user.sessionId);
  res.status(204).end();
});

module.exports = router;
