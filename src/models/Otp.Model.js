const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);
const otpSchema = new mongoose.Schema({
  otp_id: {
    type: Number,
    unique: true,
    auto: true
  },
  user_id: {
    type: Number,
    ref: 'User',
    required: true
  },
  mobile: {
    type: String,
    required: true,
    trim: true
  },
  otp_code: {
    type: String,
    required: true,
    length: 6
  },
  otp_type: {
    type: Number,
    ref: 'OtpType',
    required: true
  },
  is_verified: {
    type: Boolean,
    default: false
  },
  expires_at: {
    type: Date,
    required: true
  },
  verified_at: {
    type: Date,
    default: null
  },
  attempts: {
    type: Number,
    default: 0
  },
  max_attempts: {
    type: Number,
    default: 3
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

// Auto-increment otp_id
otpSchema.plugin(AutoIncrement, { inc_field: 'otp_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
otpSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

// Index for faster queries
otpSchema.index({ mobile: 1, otp_code: 1 });
otpSchema.index({ user_id: 1, otp_type: 1 });
otpSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Otp', otpSchema);
