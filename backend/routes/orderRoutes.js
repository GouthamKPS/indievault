import express from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { authorizeRole } from '../middleware/authMiddleware.js';
import {
  createOrder,
  getMyOrders,
  getOrderDetails,
  markAsPaid,
  markAsDelivered,
  getAllOrders
} from '../controllers/orderController.js';

const router = express.Router();

// POST /orders → Create a new order
router.post('/', authenticateToken, authorizeRole(['customer']), createOrder);

// GET /orders/my-orders → Get logged-in user's orders
router.get('/', authenticateToken, getMyOrders);

// GET /orders/:id → Get order details
router.get('/:id', authenticateToken, getOrderDetails);

// PUT /orders/:id/pay → Mark order as paid
router.put('/:id/pay', authenticateToken, authorizeRole(['customer']), markAsPaid);

// PUT /orders/:id/deliver → Mark order as delivered
router.put('/:id/deliver', authenticateToken, authorizeRole(['admin', 'publisher']), markAsDelivered);

// GET /orders → Get all orders (admin only)
router.get('/all', authenticateToken, authorizeRole(['admin']), getAllOrders);

export default router;
