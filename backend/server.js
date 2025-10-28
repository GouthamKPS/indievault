import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import morgan from 'morgan'

import connectDB from './config/db.js'

import authRoutes from './Routes/authRoutes.js';
import cartRoutes from './Routes/cartRoutes.js'
import gameRoutes from './Routes/gameRoutes.js';
import publisherRoutes from './Routes/publisherRoutes.js'
import reviewRoutes from './Routes/reviewRoutes.js'
import orderRoutes from './Routes/orderRoutes.js'
import userRoutes from './Routes/userRoutes.js'

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use('/auth',authRoutes);
app.use('/games', gameRoutes);
app.use('/publishers',publisherRoutes);
app.use('/orders',orderRoutes);
app.use('/cart',cartRoutes);
app.use('/user',userRoutes);
app.use('/reviews',reviewRoutes);

connectDB();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

