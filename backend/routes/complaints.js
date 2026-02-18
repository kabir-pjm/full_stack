const express = require('express');
const router = express.Router();
const { auth, authorizeRoles } = require('../middleware/auth');
const Complaint = require('../models/Complaint');
const { triageComplaint } = require('../services/aiService');

// @route   POST api/complaints
// @desc    Create a complaint (with AI triage)
// @access  Private (student)
router.post('/', auth, async (req, res) => {
    const { type, description, isEmergency, roomNumber } = req.body;

    try {
        // AI Triage — classify priority, category, sentiment
        let aiResult = { priority: 'Medium', category: type || 'General', sentiment: 'Neutral' };
        try {
            aiResult = await triageComplaint(description);
        } catch (aiErr) {
            console.error('AI Triage failed, using defaults:', aiErr.message);
        }

        const newComplaint = new Complaint({
            studentId: req.user._id,
            type,
            description,
            isEmergency,
            roomNumber: roomNumber || '',
            ai_priority: aiResult.priority,
            ai_category: aiResult.category,
            ai_sentiment: aiResult.sentiment
        });

        const complaint = await newComplaint.save();
        res.json(complaint);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/complaints
// @desc    Get own complaints (for students)
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const complaints = await Complaint.find({ studentId: req.user._id }).sort({ dateReported: -1 });
        return res.json(complaints);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/complaints/all
// @desc    Get ALL complaints (for warden/admin — priority sorted)
// @access  Private (warden, admin)
router.get('/all', auth, authorizeRoles('warden', 'admin'), async (req, res) => {
    try {
        const complaints = await Complaint.find()
            .populate('studentId', 'name email hostelBlock')
            .sort({ dateReported: -1 });

        // Sort by AI priority: High > Medium > Low
        const priorityOrder = { 'High': 0, 'Medium': 1, 'Low': 2 };
        const sorted = complaints.sort((a, b) => {
            return (priorityOrder[a.ai_priority] || 1) - (priorityOrder[b.ai_priority] || 1);
        });

        res.json(sorted);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PATCH api/complaints/:id/status
// @desc    Update complaint status (warden/admin)
// @access  Private (warden, admin)
router.patch('/:id/status', auth, authorizeRoles('warden', 'admin'), async (req, res) => {
    try {
        const complaint = await Complaint.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { new: true }
        );
        if (!complaint) return res.status(404).json({ msg: 'Complaint not found' });
        res.json(complaint);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
