const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const offerSchema = new mongoose.Schema({
  offer_id: {
    type: Number,
    unique: true,
    auto: true
  },
  offer_type_id: {
    type: Number,
    ref: 'Offer_type',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  offer_text: {
    type: String,
    required: true,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  earning_type: {
    type: String,
    enum: ['Coin', 'Points', 'Fee Call', 'Discount'],
    default: 'Coin',
    required: true
  },
  offer_emozi: {
    type: String,
    trim: true
  },
  Description: {
    type: String,
    trim: true
  },
  expiryDate: {
    type: Date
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

// Auto-increment offer_id
offerSchema.plugin(AutoIncrement, { inc_field: 'offer_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
offerSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Offer', offerSchema);
