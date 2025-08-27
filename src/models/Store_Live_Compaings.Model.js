const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const storeLiveCompaingsSchema = new mongoose.Schema({
  live_compaings_id: {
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
  PackName: {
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
  expiryDate: {
    type: Date,
    required: true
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

// Auto-increment live_compaings_id
storeLiveCompaingsSchema.plugin(AutoIncrement, { inc_field: 'live_compaings_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
storeLiveCompaingsSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Store_Live_Compaings', storeLiveCompaingsSchema);
