import Cart from '../models/Cart.js';
import Game from '../models/Game.js';
import Order from '../models/Order.js';

// Get the current user's cart
export const getCart = async (req, res) => {
  try {
    const userId = req.user._id;
    const cart = await Cart.findOne({ customer: userId }).populate('items.game');

    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    res.status(200).json({ success: true, cart });
  } catch (error) {
    console.error('Error fetching cart:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Add a game to the cart
export const addToCart = async (req, res) => {
  const { gameId } = req.body;

  if (!gameId) {
    return res.status(400).json({ success: false, message: 'Game ID is required' });
  }

  try {
    const userId = req.user._id;
    const game = await Game.findById(gameId);

    if (!game) {
      return res.status(404).json({ success: false, message: 'Game not found' });
    }

    // Check if already purchased
    const alreadyPurchased = await Order.findOne({
      customer: userId,
      'items.game': gameId
    });

    if (alreadyPurchased) {
      return res.status(400).json({ success: false, message: 'You have already purchased this game' });
    }

    let cart = await Cart.findOne({ customer: userId });

    // Create cart if it doesn't exist
    if (!cart) {
      cart = new Cart({ customer: userId, items: [] });
    }

    // Check if game already in cart
    const existingItem = cart.items.find(item => item.game.toString() === gameId);
    if (existingItem) {
      return res.status(400).json({ success: false, message: 'Game already in cart' });
    }

    cart.items.push({ game: gameId });
    await cart.save();

    res.status(200).json({ success: true, message: 'Game added to cart', cart });
  } catch (error) {
    console.error('Error adding to cart:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Remove an item from the cart
export const removeFromCart = async (req, res) => {
  const { gameId } = req.params; // here itemId will be gameId

  try {
    const userId = req.user._id;
    const cart = await Cart.findOne({ customer: userId });

    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    const itemIndex = cart.items.findIndex(item => item.game.toString() === gameId);
    if (itemIndex === -1) {
      return res.status(404).json({ success: false, message: 'Item not found in cart' });
    }

    cart.items.splice(itemIndex, 1);
    await cart.save();

    res.status(200).json({ success: true, message: 'Item removed from cart', cart });
  } catch (error) {
    console.error('Error removing item from cart:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};


// Clear the entire cart
export const clearCart = async (req, res) => {
  try {
    const userId = req.user._id;
    const cart = await Cart.findOne({ customer: userId });

    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    cart.items = [];
    await cart.save();

    res.status(200).json({ success: true, message: 'Cart cleared', cart });
  } catch (error) {
    console.error('Error clearing cart:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
