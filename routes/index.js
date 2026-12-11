const express = require('express');
const router = express.Router();

router.get('/:msg', (req, res) => {
    console.log(req);
    const { msg } = req.params;
    res.json({ message: `Hello ${msg} !` });
});

router.get('/', (req, res) => {
    res.json({ message: 'Hello ISEN !' });
});

module.exports = router;