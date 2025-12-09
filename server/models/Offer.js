const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema({
  title: { type: String, required: true },
  brand: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  description: { type: String },
  logo: { type: String }, // URL to uploaded brand logo
  image: { type: String }, // URL to uploaded offer banner (optional)
  targetCampuses: { type: [String], default: ['all'] }, // ['all'] or ['harvard.edu', 'mit.edu']
  expiryDate: { type: Date, required: true },
  isActive: { type: Boolean, default: true },
  deletedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Offer', offerSchema);
