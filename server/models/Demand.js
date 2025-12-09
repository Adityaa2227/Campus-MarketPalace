const mongoose = require('mongoose');

const demandSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  campusId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: false },
  budget: { type: Number, required: true },
  category: { type: String, default: 'Others' },
  isFulfilled: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Demand', demandSchema);
