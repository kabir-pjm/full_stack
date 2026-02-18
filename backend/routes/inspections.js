const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const Inspection = require('../models/Inspection');

// @route   POST api/inspections
// @desc    Create an inspection report
// @access  Private (Inspector only)
router.post('/', auth, async (req, res) => {
    if (req.user.role !== 'inspector' && req.user.role !== 'admin') {
        return res.status(403).json({ msg: 'Not authorized' });
    }

    const { location, items, rating } = req.body;

    try {
        const newInspection = new Inspection({
            inspectorId: req.user._id,
            location,
            items,
            rating
        });

        const inspection = await newInspection.save();
        res.json(inspection);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/inspections
// @desc    Get all inspections
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const inspections = await Inspection.find().sort({ date: -1 });
        res.json(inspections);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
