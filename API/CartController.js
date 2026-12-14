app.post('/api/cart', async (req, res) => {
  const { userId, productId, quantity } = req.body;

  try {
    let cart = await Cart.findOne({ userId });

    if (!cart) {
      // Create a new cart if the user doesn't have one yet
      cart = await Cart.create({
        userId,
        items: [{ productId, quantity }]
      });
    } else {
      // Check if the product is already in the cart
      const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);

      if (itemIndex > -1) {
        cart.items[itemIndex].quantity += quantity;
      } else {
        cart.items.push({ productId, quantity });
      }
      await cart.save();
    }

    res.status(200).json(cart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/cart/:userId', async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.params.userId })
      .populate('items.productId', 'title price'); // Replaces ID with actual product data

    if (!cart) return res.status(404).json({ message: 'Cart is empty' });
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});