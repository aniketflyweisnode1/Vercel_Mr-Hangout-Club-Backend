const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const blockedUserSchema = new mongoose.Schema({
  Blocked_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Blocked_user_id: {
    type: Number,
    ref: 'User',
    required: true
  },
  Blocked_Status: {
    type: Boolean,
    default: true
  },
  Description: {
    type: String,
    default: null,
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
  timestamps: false // We're handling timestamps manually
});

// Auto-increment Blocked_id
blockedUserSchema.plugin(AutoIncrement, { inc_field: 'Blocked_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
blockedUserSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Blocked_user', blockedUserSchema);
