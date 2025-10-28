import express from 'express';
import {
  getProfile,
  updateProfile,
  listUsers,
  getUserById,
  updateUserById,
  deleteUserById
} from '../controllers/userController.js';
import { authenticateToken,authorizeRole } from '../middleware/authMiddleware.js';


const router = express.Router();

// Logged-in user routes
router.get('/profile', authenticateToken, getProfile);
router.put('/profile', authenticateToken, updateProfile);

// Admin routes
router.get('/', authenticateToken, authorizeRole(['admin']), listUsers);
router.get('/:id', authenticateToken, authorizeRole(['admin']), getUserById);
router.put('/:id', authenticateToken, authorizeRole(['admin']), updateUserById);
router.delete('/:id', authenticateToken, authorizeRole(['admin']), deleteUserById);

export default router;
