const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const ticketsReplyUpdatesSchema = new mongoose.Schema({
    Tickets_Reply_Updates_id: {
        type: Number,
        unique: true,
        auto: true
    },
    Tickets_id: {
        type: Number,
        ref: 'Tickets',
        required: true
    },
    ReplyDescription: {
        type: String,
        required: true,
        trim: true
    },
    Images: {
        type: [String],
        default: null
    },
    Tickets_Status: {
        type: String,
        enum: ['panding', 'process', 'close', 'open', 'done'],
        required: true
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

// Auto-increment Tickets_Reply_Updates_id
ticketsReplyUpdatesSchema.plugin(AutoIncrement, { inc_field: 'Tickets_Reply_Updates_id', start_seq: 1 });

module.exports = mongoose.model('Tickets_Reply_Updates', ticketsReplyUpdatesSchema);
