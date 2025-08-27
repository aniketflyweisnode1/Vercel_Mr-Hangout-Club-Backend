const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);
const otpTypeSchema = new mongoose.Schema({
  otp_type_id: {
    type: Number,
    unique: true,
    auto: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true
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
  timestamps: false // We're handling timestamps manually
});

// Auto-increment User_id
otpTypeSchema.plugin(AutoIncrement, { inc_field: 'otp_type_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
otpTypeSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('OtpType', otpTypeSchema);
