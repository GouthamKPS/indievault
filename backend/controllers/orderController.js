import Order from '../models/Order.js';
import Cart from '../models/Cart.js'; // Assuming you have a Cart model to get cart details
import User from '../models/User.js'; // For user verification (if needed)

// Create a new order from the cart (for customers)
export const createOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    const cart = await Cart.findOne({ customer: userId }).populate('items.game');

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    const totalPrice = cart.items.reduce((total, item) => total + item.game.price, 0);

    const order = new Order({
      customer: userId,
      items: cart.items.map(item => ({
        game: item.game._id,
        price: item.game.price
      })),
      total: totalPrice,
      status: 'pending'
    });

    await order.save();

    cart.items = [];
    await cart.save();

    res.status(201).json({ success: true, message: 'Order created successfully', order });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ success: false, message: 'Server error during order creation' });
  }
};

// Get logged-in user’s orders
export const getMyOrders = async (req, res) => {
  try {
    const userId = req.user._id; // From the token
    const orders = await Order.find({ customer: userId });

    if (!orders) {
      return res.status(404).json({ success: false, message: 'No orders found' });
    }

    res.status(200).json({ success: true, orders });
  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({ success: false, message: 'Server error during order retrieval' });
  }
};

// Get order details by order ID (for customers or admins)
export const getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id).populate('items.game'); // Populate the game details

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Ensure that the user is the one who placed the order or an admin
    if (order.customer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to view this order' });
    }

    res.status(200).json({ success: true, order });
  } catch (error) {
    console.error('Error fetching order details:', error);
    res.status(500).json({ success: false, message: 'Server error during order details retrieval' });
  }
};

// Mark an order as paid (only for customers)
export const markAsPaid = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Ensure that only the customer who placed the order can mark it as paid
    if (order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    order.status = 'completed'; // Mark order as completed after payment
    await order.save();

    res.status(200).json({ success: true, message: 'Order marked as paid', order });
  } catch (error) {
    console.error('Error marking order as paid:', error);
    res.status(500).json({ success: false, message: 'Server error during payment update' });
  }
};

// Mark an order as delivered (admin or publisher)
export const markAsDelivered = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Ensure that only admin or publisher can mark an order as delivered
    if (req.user.role !== 'admin' && req.user.role !== 'publisher') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    order.status = 'delivered'; // Mark the order as delivered
    await order.save();

    res.status(200).json({ success: true, message: 'Order marked as delivered', order });
  } catch (error) {
    console.error('Error marking order as delivered:', error);
    res.status(500).json({ success: false, message: 'Server error during delivery update' });
  }
};

// Get all orders (admin only)
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('customer', 'firstName lastName email'); // Populate customer details for the admin

    res.status(200).json({ success: true, orders });
  } catch (error) {
    console.error('Error fetching all orders:', error);
    res.status(500).json({ success: false, message: 'Server error during order retrieval' });
  }
};