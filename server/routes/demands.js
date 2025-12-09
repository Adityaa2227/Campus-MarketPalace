const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Demand = require('../models/Demand');

// Get All Demands (Filtered by Campus)
router.get('/', auth, async (req, res) => {
  try {
    const demands = await Demand.find({ campusId: req.user.campusId, isFulfilled: false })
      .sort({ createdAt: -1 })
      .populate('user', 'displayName profileImage');
    res.json(demands);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Create Demand
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, budget, category } = req.body;
    
    const newDemand = new Demand({
      user: req.user.id,
      campusId: req.user.campusId,
      title,
      description,
      budget,
      category
    });

    const demand = await newDemand.save();
    res.json(demand);
  } catch (err) {
    console.error("Demand Create Error:", err);
    res.status(500).send('Server Error');
  }
});

// Delete Demand (User)
router.delete('/:id', auth, async (req, res) => {
  try {
    const demand = await Demand.findById(req.params.id);
    if (!demand) return res.status(404).json({ msg: 'Demand not found' });

    // Ensure user owns the demand
    if (demand.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'User not authorized' });
    }
    
    await demand.deleteOne();
    res.json({ msg: 'Demand removed' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
