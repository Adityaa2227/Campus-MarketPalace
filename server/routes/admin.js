const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const User = require('../models/User');
const Listing = require('../models/Listing');
const Review = require('../models/Review');
const { Chat } = require('../models/Chat');

// Middleware: All routes here need Auth + AdminAuth
router.use(auth);
router.use(adminAuth);

const activeUserService = require('../utils/activeUsers');

// @route GET /api/admin/analytics/active
// @desc Get Real-time Active User Stats
router.get('/analytics/active', async (req, res) => {
    try {
        const stats = activeUserService.getStats();
        
        // Enrich campus names if needed? 
        // Frontend likely has campus map, or we can fetch names here.
        // Let's fetch Campus names for the IDs.
        const Campus = require('../models/Campus');
        const mongoose = require('mongoose');
        
        const validIds = stats.campusWise
            .map(c => c.campusId)
            .filter(id => mongoose.Types.ObjectId.isValid(id));
            
        const campuses = await Campus.find({ _id: { $in: validIds } }).select('name');
        
        // Fetch all active user details to populate
        const allActiveUserIds = stats.campusWise.flatMap(c => c.users || []); // Assuming getStats now returns users array
        const activeUserDetails = await User.find({ _id: { $in: allActiveUserIds } }).select('displayName email profileImage role');
        
        const enrichedCampusWise = stats.campusWise.map(item => {
            const usersInCampus = activeUserDetails.filter(u => item.users?.includes(u._id.toString()));
            
            if(item.campusId === 'Global') {
                 return { 
                     campusId: 'Global', 
                     campusName: 'Global Campus', 
                     activeCount: item.count,
                     users: usersInCampus 
                 };
            }
            
            const campus = campuses.find(c => c._id.toString() === item.campusId);
            return {
                campusId: item.campusId,
                campusName: campus ? campus.name : 'Unknown Campus',
                activeCount: item.count,
                users: usersInCampus
            };
        });

        res.json({
            totalActiveUsers: stats.total,
            campusWise: enrichedCampusWise
        });

    } catch(err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// @route GET /api/admin/stats
// @desc Get Dashboard Stats
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeListings = await Listing.countDocuments({ status: 'available' });
    const completedDeals = await Listing.countDocuments({ status: { $in: ['sold', 'rented'] } });
    const totalReports = await User.aggregate([{ $group: { _id: null, total: { $sum: "$reportCount" } } }]);
    
    // Simple mock timeline data for graph (last 7 days)
    // In production, would use proper aggregation
    const activityData = [
       { name: 'Mon', active: 400 },
       { name: 'Tue', active: 300 },
       { name: 'Wed', active: 550 },
       { name: 'Thu', active: 450 },
       { name: 'Fri', active: 600 },
       { name: 'Sat', active: 800 },
       { name: 'Sun', active: 700 },
    ];

    res.json({
        totalUsers,
        activeListings,
        completedDeals,
        reports: totalReports[0]?.total || 0,
        activityData
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// @route GET /api/admin/users
// @desc Get Users with Search & Pagination
router.get('/users', async (req, res) => {
    try {
        const { search, role, status, page = 1 } = req.query;
        const query = { deletedAt: null };

        // Search by name or email
        if(search) {
            query.$or = [
                { displayName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        // Filters
        if(role && role !== 'all') query.role = role;
        if(status) {
             if(status === 'banned') query.isBanned = true;
             if(status === 'active') query.isBanned = false;
        }

        const limit = 10;
        const skip = (page - 1) * limit;

        const users = await User.find(query)
            .select('-password')
            .sort({ createdAt: -1 })
            .limit(limit)
            .skip(skip);

        const total = await User.countDocuments(query);

        res.json({
            users,
            totalPages: Math.ceil(total / limit),
            currentPage: Number(page)
        });
    } catch(err) {
        res.status(500).send('Server Error');
    }
});

// @route GET /api/admin/users/:id
// @desc Get User Detailed Profile
router.get('/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if(!user) return res.status(404).json({ msg: 'User not found' });

        // Get recent activity stats
        const listings = await Listing.countDocuments({ seller: user._id });
        const recentListings = await Listing.find({ seller: user._id }).limit(5);
        
        // Mock reports for now
        const reportsAgainst = 0;

        res.json({
            user,
            stats: { listings, reports: reportsAgainst },
            recentListings
        });
    } catch(err) {
        res.status(500).send('Server Error');
    }
});

// @route PATCH /api/admin/users/:id/ban
// @desc Ban/Unban user
router.patch('/users/:id/ban', async (req, res) => {
    try {
      const user = await User.findById(req.params.id);
      if(!user) return res.status(404).json({ msg: 'User not found' });
      
      // Prevent banning super-admin
      if(user.role === 'super-admin') return res.status(403).json({ msg: 'Cannot ban Super Admin' });

      user.isBanned = !user.isBanned;
      await user.save();
      
      res.json(user);
    } catch(err) {
      res.status(500).send('Server Error');
    }
});

// @route PATCH /api/admin/users/:id/role
// @desc Assign Role
router.patch('/users/:id/role', async (req, res) => {
    try {
        const { role } = req.body;
        if(!['user', 'moderator', 'admin'].includes(role)) {
            return res.status(400).json({ msg: 'Invalid role' });
        }

        const user = await User.findById(req.params.id);
        if(!user) return res.status(404).json({ msg: 'User not found' });

        user.role = role;
        await user.save();
        res.json(user);
    } catch(err) {
        res.status(500).send('Server Error');
    }
});

// @route PATCH /api/admin/users/:id/reset
// @desc Reset Profile (Name/Image)
router.patch('/users/:id/reset', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if(!user) return res.status(404).json({ msg: 'User not found' });

        user.profileImage = ''; // Default
        user.displayName = `User ${user._id.toString().slice(-4)}`; // Reset to generic
        await user.save();
        
        res.json({ msg: 'Profile Reset Successfully' });
    } catch(err) {
         res.status(500).send('Server Error');
    }
});

// @route GET /api/admin/listings
// @desc Get All Listings with Filters
router.get('/listings', async (req, res) => {
    try {
        const { status, search, page = 1 } = req.query;
        const query = { deletedAt: null };

        if(status && status !== 'all') query.status = status;
        if(search) {
             query.$or = [
                 { title: { $regex: search, $options: 'i' } },
                 { description: { $regex: search, $options: 'i' } }
             ];
        }

        const limit = 12;
        const skip = (page - 1) * limit;

        const listings = await Listing.find(query)
            .populate('seller', 'displayName email')
            .sort({ createdAt: -1 })
            .limit(limit)
            .skip(skip);

        const total = await Listing.countDocuments(query);

        res.json({
            listings,
            totalPages: Math.ceil(total / limit),
            currentPage: Number(page)
        });
    } catch(err) {
        res.status(500).send('Server Error');
    }
});

// @route PATCH /api/admin/listings/:id/status
// @desc Update listing status (e.g. hide, approve)
router.patch('/listings/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const listing = await Listing.findById(req.params.id);
        if(!listing) return res.status(404).json({ msg: 'Listing not found' });

        listing.status = status;
        await listing.save();
        res.json(listing);
    } catch(err) {
        res.status(500).send('Server Error');
    }
});

// @route DELETE /api/admin/listings/:id
// @desc Delete inappropriate listing
router.delete('/listings/:id', async (req, res) => {
    try {
        const listing = await Listing.findById(req.params.id);
        if(listing) {
            listing.deletedAt = new Date();
            await listing.save();
        }
        res.json({ msg: 'Listing moved to trash' });
    } catch(err) {
        res.status(500).send('Server Error');
    }
});

// @route GET /api/admin/reports
// @desc Get System Reports
router.get('/reports', async (req, res) => {
    try {
        // Fetch reports with populated reporter details
        // Note: targetId population is complex with dynamic refPath, doing basic fetch first
        const reports = await require('../models/Report').find()
            .populate('reporter', 'displayName email')
            .sort({ createdAt: -1 });
        
        res.json(reports);
    } catch(err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// @route GET /api/admin/campus
// @desc Get All Campuses
router.get('/campus', async (req, res) => {
    try {
        const Campus = require('../models/Campus');
        const campuses = await Campus.find();
        
        // Enrich with user counts from ActiveUserService
        const stats = activeUserService.getStats();
        
        // stats.campusWise has [{campusId, count, users}]
        // We map campuses to include this count
        const campusesWithCount = campuses.map(c => {
            const activeData = stats.campusWise.find(s => s.campusId === c._id.toString());
            // Also we might want TOTAL users registered (database count) vs Active users
            // User query was "total user of thier campus". Usually means registered.
            return {
                ...c.toObject(),
                activeCount: activeData ? activeData.count : 0
            };
        });
        
        // If they want TOTAL REGISTERED users, we need aggregation
        // Let's do that too.
        const userCounts = await User.aggregate([
            { $group: { _id: "$campusId", total: { $sum: 1 } } }
        ]);
        
        const finalCampuses = campusesWithCount.map(c => {
             // campusId in User might be string or ObjectId string
             const countData = userCounts.find(u => u._id === c._id.toString() || u._id === c.domain); 
             return {
                 ...c.toObject(),
                 activeCount: activeData ? activeData.count : 0,
                 totalUsers: countData ? countData.total : 0
             };
        });

        res.json(finalCampuses);
    } catch(err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// @route GET /api/admin/demands
// @desc Get All Demands
router.get('/demands', async (req, res) => {
    try {
        const Demand = require('../models/Demand');
        const { search, page = 1 } = req.query;
        const query = {};

        if (search) {
            query.title = { $regex: search, $options: 'i' };
        }

        const limit = 10;
        const skip = (page - 1) * limit;

        const demands = await Demand.find(query)
            .populate('user', 'displayName email profileImage')
            .sort({ createdAt: -1 })
            .limit(limit)
            .skip(skip);

        const total = await Demand.countDocuments(query);

        res.json({
            demands,
            totalPages: Math.ceil(total / limit),
            currentPage: Number(page)
        });
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// @route DELETE /api/admin/demands/:id
// @desc Delete Demand (Admin)
router.delete('/demands/:id', async (req, res) => {
    try {
        const Demand = require('../models/Demand');
        const demand = await Demand.findById(req.params.id);
        if (!demand) return res.status(404).json({ msg: 'Demand not found' });

        await demand.deleteOne();
        res.json({ msg: 'Demand deleted by Admin' });
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;
