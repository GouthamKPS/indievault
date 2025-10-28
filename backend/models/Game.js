import mongoose from "mongoose";

const gameSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: String,
    publisher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    categories: [String],
    tags: [String],
    thumbnail: String,
    screenshots: [String],
    downloadUrl: String,
    fileSize: Number,
    status: {
        type: String,
        enum: ['draft','pending','approved','rejected'],
        default: 'draft'
    },
    totalDownloads: {
        type: Number,
        default: 0
    },
    avgRating: {
        type: Number,
        default: 0
    }
},{
    timestamps: true
});

const Game = mongoose.model('Game',gameSchema);
export default Game;