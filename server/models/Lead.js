const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true
    },
    phone: String,
    company: String,
    status: {
        type: String,
        enum: ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'],
        default: 'New'
    },
    value: {
        type: Number,
        default: 0
    },
    source: String,
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    lastContacted: Date
}, { timestamps: true });

module.exports = mongoose.model('Lead', leadSchema);
