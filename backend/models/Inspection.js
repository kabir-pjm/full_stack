const mongoose = require('mongoose');

const InspectionSchema = new mongoose.Schema({
    inspectorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    location: {
        type: String,
        required: true
    },
    items: [{
        name: String,
        status: String, // 'Good', 'Needs Repair'
        remarks: String
    }],
    rating: {
        type: Number,
        min: 1,
        max: 5
    },
    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Inspection', InspectionSchema);
