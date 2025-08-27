const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const scratchCardMapUserSchema = new mongoose.Schema({
  Scratch_Card_Map_User_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Game_id: {
    type: Number,
    ref: 'Games',
    required: true
  },
  user_id: {
    type: Number,
    ref: 'User',
    required: true
  },
  IsScratch: {
    type: Boolean,
    default: false
  },
  payment_status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  expiryDate: {
    type: Date,
    required: true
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

// Auto-increment Scratch_Card_Map_User_id
scratchCardMapUserSchema.plugin(AutoIncrement, { inc_field: 'Scratch_Card_Map_User_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
scratchCardMapUserSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Scratch_Card_Map_User', scratchCardMapUserSchema);
