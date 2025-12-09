const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', default: null },
  lastMessage: { type: String, default: '' },
  lastMessageTime: { type: Date, default: Date.now },
});

const messageSchema = new mongoose.Schema({
  chatId: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat', required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  type: { type: String, enum: ['text', 'offer', 'system', 'listing', 'image'], default: 'text' },
  offerAmount: { type: Number },
  offerStatus: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  attachment: {
      listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing' },
      title: String,
      price: Number,
      image: String
  },
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  timestamp: { type: Date, default: Date.now }
});

module.exports = {
  Chat: mongoose.model('Chat', chatSchema),
  Message: mongoose.model('Message', messageSchema)
};
