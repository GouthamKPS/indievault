import express from 'express';
import { authenticateToken,authorizeRole } from '../middleware/authMiddleware.js';
import {
  getCart,
  addToCart,
  removeFromCart,
  clearCart
} from '../controllers/cartController.js';

const router = express.Router();

// GET /cart → Get user's cart
router.get('/', authenticateToken,authorizeRole(['customer']), getCart);

// POST /cart → Add a game to the cart
router.post('/', authenticateToken,authorizeRole(['customer']), addToCart);

// DELETE /cart/item/:itemId → Remove a specific item from cart
router.delete('/:gameId', authenticateToken,authorizeRole(['customer']), removeFromCart);

// DELETE /cart → Clear the entire cart
router.delete('/', authenticateToken,authorizeRole(['customer']), clearCart);

export default router;
