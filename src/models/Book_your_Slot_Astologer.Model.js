const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const bookYourSlotAstologerSchema = new mongoose.Schema({
  Book_Slot_id: {
    type: Number,
    unique: true,
    auto: true
  },
  emozi: {
    type: String,
    required: true,
    trim: true
  },
  images: {
    type: [String],
    default: []
  },
  Date: {
    type: Date,
    required: true
  },
  Time: {
    type: String,
    required: true,
    trim: true
  },
  Remarks: {
    type: String,
    trim: true,
    default: null
  },
  Astologer_id: {
    type: Number,
    ref: 'User',
    required: true
  },
  Prices: {
    type: Number,
    required: true,
    min: 0
  },
  payment_status: {
    type: String,
    enum: ['Pending', 'Failed', 'Success'],
    default: 'Pending'
  },
  Trangaction_id: {
    type: Number,
    ref: 'Transaction',
    default: null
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
    ref: 'User',
    default: null
  },
  UpdatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: false
});

// Auto-increment Book_Slot_id
bookYourSlotAstologerSchema.plugin(AutoIncrement, { inc_field: 'Book_Slot_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
bookYourSlotAstologerSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Book_your_Slot_Astologer', bookYourSlotAstologerSchema);
