const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const refundsPolicySchema = new mongoose.Schema({
  Refunds_policy_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Emozi: {
    type: String,
    required: true,
    trim: true
  },
  policy: {
    type: String,
    required: true,
    trim: true
  },
  Description: {
    type: String,
    trim: true,
    default: null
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

// Auto-increment Refunds_policy_id
refundsPolicySchema.plugin(AutoIncrement, { inc_field: 'Refunds_policy_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
refundsPolicySchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Refunds_policy', refundsPolicySchema);
