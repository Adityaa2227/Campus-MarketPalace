const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async function(req, res, next) {
  // 1. Check for token (handled by auth middleware usually, but let's be double sure if used standalone)
  // We assume 'auth' middleware runs BEFORE this.
  
  if (!req.user) {
      return res.status(401).json({ msg: 'No token, authorization denied' });
  }

  try {
    const user = await User.findById(req.user.id);
    
    if (!['admin', 'super-admin', 'moderator'].includes(user.role)) {
       return res.status(403).json({ msg: 'Access denied: Admins only' });
    }
    
    // Attach full user role info if needed
    req.user.role = user.role;
    next();
  } catch (err) {
    res.status(500).send('Server Error');
  }
};
