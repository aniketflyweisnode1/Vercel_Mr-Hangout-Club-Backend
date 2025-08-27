const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const ticketsSchema = new mongoose.Schema({
    Tickets_id: {
        type: Number,
        unique: true,
        auto: true
    },
    Ticket_No: {
        type: String,
        unique: true,
        required: true
    },
    Tickets_type_id: {
        type: Number,
        ref: 'Tickets_type',
        required: true
    },
    Description: {
        type: String,
        required: true,
        trim: true
    },
    Images: {
        type: [String],
        default: null
    },
    IsAssigned: {
        type: Number,
        ref: 'User',
        default: null // Default Admin ID will be set in controller
    },
    LastReply: {
        type: String,
        trim: true
    },
    Tickets_Status: {
        type: String,
        enum: ['panding', 'process', 'close', 'open', 'done'],
        default: 'open'
    },
    Status: {
        type: Boolean,
        default: true
    },
    CreateBy: {
        type: Number,
        ref: 'User',
        required: true
    },
    CreateAt: {
        type: Date,
        default: Date.now
    },
    UpdatedBy: {
        type: Number,
        ref: 'User'
    },
    UpdatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: false
});

// Auto-increment Tickets_id
ticketsSchema.plugin(AutoIncrement, { inc_field: 'Tickets_id', start_seq: 1 });



module.exports = mongoose.model('Tickets', ticketsSchema);
