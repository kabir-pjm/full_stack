const mongoose = require('mongoose');

const PolicySchema = new mongoose.Schema({
    content: {
        type: String,
        required: true
    },
    embedding: {
        type: [Number],
        required: true
    },
    category: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Policy', PolicySchema);
