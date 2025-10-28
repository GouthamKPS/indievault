import express from 'express';
import {
  getGames,
  getGameById,
  createGame,
  updateGame,
  deleteGame
} from '../controllers/gameController.js';
import { authenticateToken, authorizeRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public
router.get('/', getGames);
router.get('/:id', getGameById);

// Protected: Admin or Publisher
router.post('/', authenticateToken, authorizeRole(['admin', 'publisher']), createGame);
router.put('/:id', authenticateToken, authorizeRole(['admin', 'publisher']), updateGame);
router.delete('/:id', authenticateToken, authorizeRole(['admin', 'publisher']), deleteGame);

export default router;
