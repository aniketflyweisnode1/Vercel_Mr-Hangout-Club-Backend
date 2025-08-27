const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const hcCoinsPacksMapUserSchema = new mongoose.Schema({
  CoinsPacksmap_id: {
    type: Number,
    unique: true,
    auto: true
  },
  CoinsPacks_id: {
    type: Number,
    ref: 'Hc_Coins_Packs',
    required: true
  },
  user_id: {
    type: Number,
    ref: 'User',
    required: true
  },
  transaction_id: {
    type: Number,
    ref: 'Transaction',
    required: true
  },
  payment_status: {
    type: String,
    enum: ['Pending', 'Failed', 'Success'],
    default: 'Pending'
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

// Auto-increment CoinsPacksmap_id
hcCoinsPacksMapUserSchema.plugin(AutoIncrement, { inc_field: 'CoinsPacksmap_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
hcCoinsPacksMapUserSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Hc_Coins_Packs_Map_User', hcCoinsPacksMapUserSchema);
