const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Offer = require('../models/Offer');

// @route GET /api/offers
// @desc Get all active offers
// @access Private (or Public if we want) - let's make it Private (LoggedIn users only)
router.get('/', auth, async (req, res) => {
    try {
        const User = require('../models/User');
        const Campus = require('../models/Campus');
        
        const user = await User.findById(req.user.id);
        if(!user) return res.status(404).json({ msg: 'User not found' });

        const emailDomain = user.email.split('@')[1];
        let allowedTargets = ['all', emailDomain];

        // Also add the user's explicit campusId (e.g. 'Global')
        if (user.campusId) {
            allowedTargets.push(user.campusId);
            
            // And the domain associated with that campusId (in case of aliases)
            // Try matching name or domain or _id
            const campus = await Campus.findOne({ 
                $or: [{ name: user.campusId }, { domain: user.campusId }, { _id: user.campusId.match(/^[0-9a-fA-F]{24}$/) ? user.campusId : null }] 
            });
            
            if (campus) {
                allowedTargets.push(campus.domain);
                allowedTargets.push(campus.name);
            }
        }

        // De-duplicate
        allowedTargets = [...new Set(allowedTargets.filter(Boolean))];

        console.log(`[OffersAPI] User: ${user.email}, Targets: ${JSON.stringify(allowedTargets)}`);

        const now = new Date();
        const query = { 
            expiryDate: { $gte: now },
            $or: [
                { targetCampuses: 'all' },
                { targetCampuses: { $in: allowedTargets } }
            ],
            deletedAt: null // Exclude soft deleted
        };

        const offers = await Offer.find(query).sort({ createdAt: -1 });
        res.json(offers);
    } catch(err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
