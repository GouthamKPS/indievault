import express from 'express';
import { authenticateToken, authorizeRole } from '../middleware/authMiddleware.js';
import {
  getReviewsForGame,
  createReview,
  updateReview,
  deleteReview
} from '../controllers/reviewController.js';

const router = express.Router();

// Public - view all reviews for a game
router.get('/game/:gameId', getReviewsForGame);

// Customer only - create a review (must have purchased the game)
router.post('/game/:gameId',authenticateToken,authorizeRole(['customer']),createReview);

// Customer only - update own review
router.put('/:id',authenticateToken,authorizeRole(['customer']),updateReview);

// Customer only - delete own review
router.delete('/:id',authenticateToken,authorizeRole(['customer']),deleteReview);

export default router;
