const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { OAuth2Client } = require('google-auth-library');
const auth = require('../middleware/auth');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const allowedDomains = {
  'gmail.com': 'Global'
};

// Register
router.post('/register', async (req, res) => {
  const { email, password, displayName } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: 'User already exists' });

    const domain = email.split('@')[1];
    const campusId = allowedDomains[domain];
    
    if (!campusId) return res.status(400).json({ msg: 'Domain not supported' });

    user = new User({ email, password, displayName, campusId });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    await user.save();

    const payload = { 
      user: { 
        id: user.id, 
        campusId: user.campusId,
        email: user.email,
        displayName: user.displayName,
        profileImage: user.profileImage
      } 
    };
    jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: 360000 }, (err, token) => {
      if (err) throw err;
      res.json({ token, user: payload.user });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Admin Login
router.post('/admin-login', async (req, res) => {
  const { email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });
    
    // Check Role
    if (!['admin', 'super-admin'].includes(user.role)) {
       return res.status(403).json({ msg: 'Access Denied: Not an Admin' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });

    const payload = { 
      user: { 
        id: user.id, 
        campusId: user.campusId,
        email: user.email,
        displayName: user.displayName,
        profileImage: user.profileImage,
        role: user.role
      } 
    };
    jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: 360000 }, (err, token) => {
      if (err) throw err;
      res.json({ token, user: payload.user });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });
    
    // If Admin tries to login via normal portal, maybe allow? 
    // Usually yes, but user requested separate. Ideally they can login as user on main site.
    // We won't block them here, but we blocked non-admins on admin-login.
    
    // If user created via Google, they might not have a password
    if (!user.password) return res.status(400).json({ msg: 'Please login with Google' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });

    const payload = { 
      user: { 
        id: user.id, 
        campusId: user.campusId,
        email: user.email,
        displayName: user.displayName,
        profileImage: user.profileImage,
        role: user.role
      } 
    };
    jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: 360000 }, (err, token) => {
      if (err) throw err;
      res.json({ token, user: payload.user });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Google Login
router.post('/google', async (req, res) => {
  const { token } = req.body;
  try {
    // 1. Verify Token
    // Ideally use verifyIdToken, but for now we might simple decode if client ID not set?
    // No, must verify for security.
    
    const ticket = await client.verifyIdToken({
        idToken: token,
        audience: process.env.GOOGLE_CLIENT_ID, 
    });
    const { name, email, picture, sub } = ticket.getPayload();
    
    // 2. Domain Check
    const domain = email.split('@')[1];
    const campusId = allowedDomains[domain];
    if (!campusId) return res.status(400).json({ msg: 'Email domain not supported for this campus market' });

    // 3. Find or Create User
    let user = await User.findOne({ email });

    if (!user) {
      user = new User({
        email,
        displayName: name,
        campusId,
        profileImage: picture,
        googleId: sub
      });
      await user.save();
    } else {
      // Update Google ID if not present
      if (!user.googleId) {
        user.googleId = sub;
        if (!user.profileImage) user.profileImage = picture;
        await user.save();
      }
    }

    // 4. Return JWT
    const payload = { 
      user: { 
        id: user.id, 
        campusId: user.campusId,
        email: user.email,
        displayName: user.displayName,
        profileImage: user.profileImage
      } 
    };
    jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: 360000 }, (err, jwtToken) => {
      if (err) throw err;
      res.json({ token: jwtToken, user: payload.user });
    });

  } catch (err) {
    console.error("Google Auth Error:", err);
    res.status(500).send('Google Authentication Failed');
  }
});

// Update Profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { displayName, profileImage } = req.body;
    let user = await User.findById(req.user.id);
    
    if (displayName) user.displayName = displayName;
    if (profileImage) user.profileImage = profileImage;
    
    await user.save();
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Get User Stats
router.get('/stats', auth, async (req, res) => {
  try {
    const Listing = require('../models/Listing');
    const Demand = require('../models/Demand');
    
    const listingsCount = await Listing.countDocuments({ seller: req.user.id });
    const demandsCount = await Demand.countDocuments({ user: req.user.id });
    
    // Mock sales for now until Order system implemented
    const user = await User.findById(req.user.id);
    
    res.json({
      listings: listingsCount,
      demands: demandsCount,
      sales: user.completedTransactions,
      rating: user.rating
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// DEV ONLY: Promote self to Admin
router.post('/dev/promote', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        user.role = 'admin';
        await user.save();
        res.json({ msg: 'Promoted to Admin', role: user.role });
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;
