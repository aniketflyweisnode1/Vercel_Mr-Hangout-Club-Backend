const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const offerMapUserSchema = new mongoose.Schema({
  offer_Map_id: {
    type: Number,
    unique: true,
    auto: true
  },
  offer_id: {
    type: Number,
    ref: 'Offer',
    required: true
  },
  User_id: {
    type: Number,
    ref: 'User',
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

// Auto-increment offer_Map_id
offerMapUserSchema.plugin(AutoIncrement, { inc_field: 'offer_Map_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
offerMapUserSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Offer_Map_User', offerMapUserSchema);
