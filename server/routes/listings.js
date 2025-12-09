const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Listing = require('../models/Listing');
const User = require('../models/User');

// Get All Listings (Filtered by Campus)
router.get('/', auth, async (req, res) => {
  try {
    const { isRent, category, search } = req.query;
    let filter = { campusId: req.user.campusId, status: 'available', deletedAt: null };
    
    if (isRent !== undefined) filter.isRent = isRent === 'true';
    if (category && category !== 'All') filter.category = category;
    
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    const listings = await Listing.find(filter).sort({ createdAt: -1 }).populate('seller', 'displayName profileImage');
    res.json(listings);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Create Listing
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, price, isRent, rentPeriod, category, images } = req.body;
    
    const newListing = new Listing({
      seller: req.user.id,
      campusId: req.user.campusId,
      title,
      description,
      price,
      isRent,
      rentPeriod,
      category,
      images
    });

    const listing = await newListing.save();
    res.json(listing);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Update Listing
router.patch('/:id', auth, async (req, res) => {
    try {
        const listing = await Listing.findById(req.params.id);
        if(!listing) return res.status(404).json({ msg: 'Listing not found' });
        
        if(listing.seller.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        const { title, description, price, isRent, rentPeriod, category, images } = req.body;
        
        listing.title = title || listing.title;
        listing.description = description || listing.description;
        listing.price = price || listing.price;
        listing.isRent = isRent !== undefined ? isRent : listing.isRent;
        listing.rentPeriod = rentPeriod || listing.rentPeriod;
        listing.category = category || listing.category;
        listing.images = images || listing.images;

        await listing.save();
        res.json(listing);
    } catch(err) {
        res.status(500).send('Server Error');
    }
});

// Delete Listing (Soft Delete)
router.delete('/:id', auth, async (req, res) => {
    try {
        const listing = await Listing.findById(req.params.id);
        if(!listing) return res.status(404).json({ msg: 'Listing not found' });
        
        if(listing.seller.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        listing.deletedAt = new Date();
        await listing.save();
        res.json({ msg: 'Listing removed' });
    } catch(err) {
        res.status(500).send('Server Error');
    }
});

// Toggle Save/Like Listing
router.post('/:id/save', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const listingId = req.params.id;

        if(user.savedListings.includes(listingId)) {
             user.savedListings = user.savedListings.filter(id => id.toString() !== listingId);
             await user.save();
             return res.json({ msg: 'Unsaved', isSaved: false });
        } else {
             user.savedListings.push(listingId);
             await user.save();
             return res.json({ msg: 'Saved', isSaved: true });
        }
    } catch(err) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;
