const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const walletSchema = new mongoose.Schema({
  Wallet_id: {
    type: Number,
    unique: true,
    auto: true
  },
  WalletType_id: {
    type: Number,
    ref: 'WalletType',
    required: true
  },
  Amount: {
    type: Number,
    default: 0,
    required: true
  },
  user_id: {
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
  timestamps: false
});

// Auto-increment Wallet_id
walletSchema.plugin(AutoIncrement, { inc_field: 'Wallet_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
walletSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Wallet', walletSchema);
