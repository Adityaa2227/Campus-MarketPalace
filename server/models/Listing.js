const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  campusId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  isRent: { type: Boolean, default: false },
  rentPeriod: { type: String }, // Day, Week
  category: { type: String, default: 'Others' },
  images: [{ type: String }],
  views: { type: Number, default: 0 },
  status: { type: String, enum: ['available', 'offer_sent', 'sold', 'rented', 'suspended'], default: 'available' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Listing', listingSchema);
