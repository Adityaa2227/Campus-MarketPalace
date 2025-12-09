const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Review = require('../models/Review');
const User = require('../models/User');

// Create Review
router.post('/', auth, async (req, res) => {
  try {
    const { targetUserId, listingId, rating, comment } = req.body;
    
    // Prevent self-review
    if(targetUserId === req.user.id) {
       return res.status(400).send('Cannot review yourself');
    }

    const review = new Review({
      reviewer: req.user.id,
      targetUser: targetUserId,
      listing: listingId,
      rating,
      comment
    });
    
    await review.save();

    // Update Target User Rating
    const reviews = await Review.find({ targetUser: targetUserId });
    const avgRating = reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length;
    
    await User.findByIdAndUpdate(targetUserId, { rating: avgRating });

    res.json(review);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Get User Reviews
router.get('/:userId', async (req, res) => {
   try {
     const reviews = await Review.find({ targetUser: req.params.userId })
       .populate('reviewer', 'displayName profileImage')
       .sort({ createdAt: -1 });
     res.json(reviews);
   } catch (err) {
     res.status(500).send('Server Error');
   }
});

module.exports = router;
