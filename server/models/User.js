const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String }, // Optional for Google Users
  displayName: { type: String, required: true },
  campusId: { type: String, required: true },
  profileImage: { type: String, default: '' },
  googleId: { type: String }, 
  rating: { type: Number, default: 0 },
  completedTransactions: { type: Number, default: 0 },
  blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  savedListings: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Listing' }],
  reportCount: { type: Number, default: 0 },
  isBanned: { type: Boolean, default: false },
  role: { type: String, enum: ['user', 'moderator', 'admin', 'super-admin'], default: 'user' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema);
