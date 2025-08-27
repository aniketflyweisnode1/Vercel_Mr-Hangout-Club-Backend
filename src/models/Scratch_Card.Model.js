const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const scratchCardSchema = new mongoose.Schema({
  Scratch_Card_id: {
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
    type: String,
    required: true,
    trim: true
  },
  CardName: {
    type: String,
    required: true,
    trim: true
  },
  TotalCoins: {
    type: Number,
    required: true,
    min: 0
  },
  Prices: {
    type: Number,
    required: true,
    min: 0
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

// Auto-increment Scratch_Card_id
scratchCardSchema.plugin(AutoIncrement, { inc_field: 'Scratch_Card_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
scratchCardSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Scratch_Card', scratchCardSchema);
