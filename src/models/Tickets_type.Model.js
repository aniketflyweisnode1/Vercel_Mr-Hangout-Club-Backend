const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const ticketsTypeSchema = new mongoose.Schema({
    Tickets_type_id: {
        type: Number,
        unique: true,
        auto: true
    },
    emozi: {
        type: String,
        required: true,
        trim: true
    },
    Tickets_type: {
        type: String,
        required: true,
        trim: true
    },
    Description: {
        type: String,
        required: true,
        trim: true
    },
    Status: {
        type: Boolean,
        default: true
    },
    expiryDate: {
        type: Date,
        required: true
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

// Auto-increment Tickets_type_id
ticketsTypeSchema.plugin(AutoIncrement, { inc_field: 'Tickets_type_id', start_seq: 1 });

module.exports = mongoose.model('Tickets_type', ticketsTypeSchema);
