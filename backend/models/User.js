import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['customer', 'publisher', 'admin'],
    default: 'customer'
  },
  firstName: String,
  lastName: String,
  avatar: String
}, {
  timestamps: true
});

const User = mongoose.model('User',userSchema);
export default User;