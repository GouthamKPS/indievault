import Game from '../models/Game.js';
import User from '../models/User.js';


// @desc Get all publishers
// @route GET /publishers
// @access Public (or Admin if you want to restrict)
export const getAllPublishers = async (req, res) => {
  try {
    const publishers = await User.find({ role: 'publisher' }).select('-password');
    res.status(200).json({ success: true, data: publishers });
  } catch (err) {
    console.error('Error fetching publishers:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};


// @desc Get all games for the logged-in publisher
// @route GET /publisher/games
// @access Publisher
export const getPublisherGames = async (req, res) => {
  try {
    const games = await Game.find({ publisher: req.user._id });
    res.status(200).json({ success: true, data: games });
  } catch (err) {
    console.error('Error fetching publisher games:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getGamesByPublisher = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if publisher exists
    const publisher = await User.findById(id);
    if (!publisher) {
      return res.status(404).json({  success: false, message: "Publisher not found" });
    }

    // Find games under this publisher
    const games = await Game.find({ publisher: id });

    res.status(200).json({ success:true,publisher, games });
  } catch (error) {
    res.status(500).json({ success:false, message: "Error fetching games", error });
  }
};

// @desc Create a game under the logged-in publisher
// @route POST /publisher/games
// @access Publisher
export const createPublisherGame = async (req, res) => {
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
    console.error('Error creating publisher game:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Update a game (only if it belongs to the logged-in publisher)
// @route PUT /publisher/games/:id
// @access Publisher
export const updatePublisherGame = async (req, res) => {
  try {
    const game = await Game.findOne({ _id: req.params.id, publisher: req.user._id });
    if (!game) {
      return res.status(404).json({ success: false, message: 'Game not found or not owned by you' });
    }

    Object.assign(game, req.body);
    await game.save();

    res.status(200).json({ success: true, data: game });
  } catch (err) {
    console.error('Error updating publisher game:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Delete a game (only if it belongs to the logged-in publisher)
// @route DELETE /publisher/games/:id
// @access Publisher
export const deletePublisherGame = async (req, res) => {
  try {
    const game = await Game.findOne({ _id: req.params.id, publisher: req.user._id });
    if (!game) {
      return res.status(404).json({ success: false, message: 'Game not found or not owned by you' });
    }

    await game.deleteOne();
    res.status(200).json({ success: true, message: 'Game deleted successfully' });
  } catch (err) {
    console.error('Error deleting publisher game:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
