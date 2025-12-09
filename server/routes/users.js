const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Report = require('../models/Report');

// @route POST /api/users/:id/block
// @desc Block a user
router.post('/:id/block', auth, async (req, res) => {
    try {
        const userToBlock = req.params.id;
        if(userToBlock === req.user.id) return res.status(400).send('Cannot block self');

        // Add to blocked array if not exists
        await User.findByIdAndUpdate(req.user.id, {
            $addToSet: { blockedUsers: userToBlock }
        });

        res.json({ msg: 'User blocked' });
    } catch(err) {
        res.status(500).send('Server Error');
    }
});

// @route POST /api/users/:id/unblock
// @desc Unblock a user
router.post('/:id/unblock', auth, async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.user.id, {
            $pull: { blockedUsers: req.params.id }
        });
        res.json({ msg: 'User unblocked' });
    } catch(err) {
        res.status(500).send('Server Error');
    }
});

// @route POST /api/users/:id/report
// @desc Report a user
router.post('/:id/report', auth, async (req, res) => {
    try {
        const { reason, description } = req.body;
        
        const newReport = new Report({
            type: 'User',
            targetId: req.params.id,
            targetModel: 'User',
            reporter: req.user.id,
            reason,
            description
        });

        await newReport.save();

        // Increment user report count?
        await User.findByIdAndUpdate(req.params.id, { $inc: { reportCount: 1 } });

        res.json({ msg: 'Report submitted' });
    } catch(err) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;
