import Review from '../models/Review.js';
import Game from '../models/Game.js';
import Order from '../models/Order.js';

// @desc Get all reviews for a game
// @route GET /reviews/game/:gameId
// @access Public
export const getReviewsForGame = async (req, res) => {
  try {
    const reviews = await Review.find({ game: req.params.gameId })
      .populate('customer', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: reviews });
  } catch (err) {
    console.error('Error fetching reviews:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Create a new review (only if game purchased)
// @route POST /reviews/game/:gameId
// @access Customer only
export const createReview = async (req, res) => {
  try {
    const { rating, content } = req.body;

    // Check if game exists
    const game = await Game.findById(req.params.gameId);
    if (!game) {
      return res.status(404).json({ success: false, message: 'Game not found' });
    }

    // Check if user purchased this game (completed orders)
    const purchased = await Order.exists({
      customer: req.user._id,
      status: 'completed', // or 'completed' depending on your model
      'items.game': req.params.gameId
    });

    if (!purchased) {
      return res.status(403).json({ success: false, message: 'You can only review games you have purchased' });
    }

    // Check if user already reviewed this game
    const existingReview = await Review.findOne({
      game: req.params.gameId,
      customer: req.user._id
    });

    if (existingReview) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this game' });
    }

    const review = new Review({
      game: req.params.gameId,
      customer: req.user._id,
      rating,
      content
    });

    await review.save();
    res.status(201).json({ success: true, data: review });
  } catch (err) {
    console.error('Error creating review:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Update a review
// @route PUT /reviews/:id
// @access Owner only
export const updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    if (review.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    review.rating = req.body.rating ?? review.rating;
    review.content = req.body.content ?? review.content;
    await review.save();

    res.status(200).json({ success: true, data: review });
  } catch (err) {
    console.error('Error updating review:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Delete a review
// @route DELETE /reviews/:id
// @access Owner only
export const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    if (review.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await review.deleteOne();
    res.status(200).json({ success: true, message: 'Review deleted successfully' });
  } catch (err) {
    console.error('Error deleting review:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
