const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const Policy = require('../models/Policy');
const { ragChat } = require('../services/aiService');

// @route   POST api/chat
// @desc    RAG-based policy chatbot
// @access  Private
router.post('/', auth, async (req, res) => {
    const { question } = req.body;

    if (!question || question.trim().length === 0) {
        return res.status(400).json({ msg: 'Please provide a question' });
    }

    try {
        // Fetch all policies with embeddings
        const policies = await Policy.find({});

        if (policies.length === 0) {
            return res.json({
                answer: 'The hostel policy database has not been set up yet. Please contact the administration.',
                sources: []
            });
        }

        const result = await ragChat(question, policies);
        res.json(result);
    } catch (err) {
        console.error('Chat endpoint error:', err.message);
        res.status(500).json({
            answer: 'Sorry, something went wrong. Please try again later.',
            sources: []
        });
    }
});

module.exports = router;
