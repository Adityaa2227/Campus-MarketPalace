const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const Notification = require('../models/Notification');

// @route POST /api/notifications/admin
// @desc Create Notification (Admin Only)
router.post('/admin', [auth, adminAuth], async (req, res) => {
  try {
    const { title, message, campusScope, type, priority } = req.body;
    
    const newNotification = new Notification({
      title,
      message,
      campusScope,
      type,
      priority,
      createdBy: req.user.id
    });

    const notification = await newNotification.save();

    // Real-time Emit
    const io = req.app.get('io');
    if (io) {
        // We broadcast to everyone, and the client filters based on its own campusId
        // matching the notification.campusScope array.
        io.emit('new_notification', notification);
    }

    res.json(notification);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// @route GET /api/notifications/admin
// @desc Get All Notifications (Admin)
router.get('/admin', [auth, adminAuth], async (req, res) => {
    try {
        const notifications = await Notification.find()
            .sort({ createdAt: -1 })
            .populate('createdBy', 'displayName');
        res.json(notifications);
    } catch(err) {
        res.status(500).send('Server Error');
    }
});

// @route DELETE /api/notifications/admin/:id
// @desc Delete Notification
router.delete('/admin/:id', [auth, adminAuth], async (req, res) => {
    try {
        await Notification.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Notification deleted' });
    } catch(err) {
        res.status(500).send('Server Error');
    }
});

// @route GET /api/notifications/me
// @desc Get Notifications for Student
router.get('/me', auth, async (req, res) => {
    try {
        // Fetch notifications where campusScope contains 'all' OR the user's campusId
        const notifications = await Notification.find({
            campusScope: { $in: ['all', req.user.campusId] }
        }).sort({ createdAt: -1 }).limit(20);

        res.json(notifications);
    } catch(err) {
        res.status(500).send('Server Error');
    }
});

// @route PATCH /api/notifications/read-all
// @desc Mark All as Read
router.patch('/read-all', auth, async (req, res) => {
    try {
        // Find notifications for this user (all or campus-specific)
        // Update them to include user in readBy if not already there
        // Update them to include user in readBy if not already there
        await Notification.updateMany(
            {
                campusScope: { $in: ['all', req.user.campusId] },
                readBy: { $ne: req.user.id }
            },
            {
                $push: { readBy: req.user.id },
                $inc: { viewCount: 1 }
            }
        );
        res.json({ msg: 'All marked as read' });
    } catch(err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// @route PATCH /api/notifications/:id/read
// @desc Mark as Read
router.patch('/:id/read', auth, async (req, res) => {
    try {
        const notification = await Notification.findById(req.params.id);
        if(!notification) return res.status(404).json({ msg: 'Not found' });

        // Add user to readBy if not already there
        if(!notification.readBy.includes(req.user.id)) {
            notification.readBy.push(req.user.id);
            notification.viewCount += 1; // Increment analytics
            await notification.save();
        }

        res.json(notification);
    } catch(err) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;
