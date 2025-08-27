const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const giftSendUserSchema = new mongoose.Schema({
  Gift_Send_user_id: {
    type: Number,
    unique: true,
    auto: true
  },
  To_user_id: {
    type: Number,
    ref: 'User',
    required: true
  },
  From_user_id: {
    type: Number,
    ref: 'User',
    required: true
  },
  Gift_id: {
    type: Number,
    ref: 'Gift',
    required: true
  },
  accepted_Status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Reject'],
    default: 'Pending'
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
  timestamps: false // We're handling timestamps manually
});

// Auto-increment Gift_Send_user_id
giftSendUserSchema.plugin(AutoIncrement, { inc_field: 'Gift_Send_user_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
giftSendUserSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Gift_Send_user', giftSendUserSchema);
