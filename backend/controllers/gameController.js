import Game from '../models/Game.js';
import Order from '../models/Order.js';

// @desc Get all games
// @route GET /games
// @access Public
export const getGames = async (req, res) => {
  try {
    const games = await Game.find().populate('publisher', 'firstName lastName email');
    res.status(200).json({ success: true, data: games });
  } catch (err) {
    console.error('Error fetching games:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Get single game
// @route GET /games/:id
// @access Public
export const getGameById = async (req, res) => {
  try {
    const game = await Game.findById(req.params.id).populate('publisher', 'firstName lastName email');
    if (!game) {
      return res.status(404).json({ success: false, message: 'Game not found' });
    }
    res.status(200).json({ success: true, data: game });
  } catch (err) {
    console.error('Error fetching game:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Create a new game (admin or publisher)
// @route POST /games
// @access Admin/Publisher
export const createGame = async (req, res) => {
  try {
    const { title, description, price, genre, releaseDate } = req.body;

    if (!title || !price) {
      return res.status(400).json({ success: false, message: 'Title and price are required' });
    }

    const newGame = new Game({
      title,
      description,
      price,
      genre,
      releaseDate,
      publisher: req.user._id
    });

    await newGame.save();
    res.status(201).json({ success: true, data: newGame });
  } catch (err) {
    console.error('Error creating game:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Update a game
// @route PUT /games/:id
// @access Admin or Publisher who owns the game
export const updateGame = async (req, res) => {
  try {
    let query = { _id: req.params.id };

    // If publisher, ensure they own the game
    if (req.user.role === 'publisher') {
      query.publisher = req.user._id;
    }

    const game = await Game.findOne(query);
    if (!game) {
      return res.status(404).json({ success: false, message: 'Game not found or not authorized' });
    }

    Object.assign(game, req.body);
    await game.save();

    res.status(200).json({ success: true, data: game });
  } catch (err) {
    console.error('Error updating game:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Delete a game
// @route DELETE /games/:id
// @access Admin or Publisher who owns the game
export const deleteGame = async (req, res) => {
  try {
    let query = { _id: req.params.id };

    if (req.user.role === 'publisher') {
      query.publisher = req.user._id;
    }

    const game = await Game.findOne(query);
    if (!game) {
      return res.status(404).json({ success: false, message: 'Game not found or not authorized' });
    }

    await game.deleteOne();
    res.status(200).json({ success: true, message: 'Game deleted successfully' });
  } catch (err) {
    console.error('Error deleting game:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
