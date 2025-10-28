import express from 'express';
import {
  getAllPublishers,
  getGamesByPublisher,
  getPublisherGames,
  createPublisherGame,
  updatePublisherGame,
  deletePublisherGame
} from '../controllers/publisherController.js';
import { authenticateToken, authorizeRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require the user to be a publisher
// router.use(authenticateToken, authorizeRole(['publisher']));
router.get('/',getAllPublishers);
router.get('/:id',getGamesByPublisher);
// router.get('/:id/games', getPublisherGames);
// router.post('/games', createPublisherGame);
// router.put('/games/:id', updatePublisherGame);
// router.delete('/games/:id', deletePublisherGame);

export default router;
