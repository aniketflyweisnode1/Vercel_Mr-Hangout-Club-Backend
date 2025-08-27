const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const amountTypeSchema = new mongoose.Schema({
  AmountType_id: {
    type: Number,
    unique: true,
    auto: true
  },
  AmountType: {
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
  CreateBy: {
    type: Number,
    ref: 'User',
    default: null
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

// Auto-increment AmountType_id
amountTypeSchema.plugin(AutoIncrement, { inc_field: 'AmountType_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
amountTypeSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('AmountType', amountTypeSchema);
