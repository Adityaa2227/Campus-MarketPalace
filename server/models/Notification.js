const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  campusScope: {
    type: [String],
    default: ['all'] // ['all'] or ['campusId1', 'campusId2']
  },
  type: {
    type: String,
    enum: ['announcement', 'alert'],
    default: 'announcement'
  },
  priority: {
    type: String,
    enum: ['normal', 'high'],
    default: 'normal'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  readBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  viewCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Notification', NotificationSchema);
