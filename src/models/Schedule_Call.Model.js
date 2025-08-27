const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const scheduleCallSchema = new mongoose.Schema({
  Schedule_Call_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Call_type_id: {
    type: Number,
    ref: 'Call_type',
    required: true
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

// Auto-increment Schedule_Call_id
scheduleCallSchema.plugin(AutoIncrement, { inc_field: 'Schedule_Call_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
scheduleCallSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Schedule_Call', scheduleCallSchema);
