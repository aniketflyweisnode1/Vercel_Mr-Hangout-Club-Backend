const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const transactionSchema = new mongoose.Schema({
  Transaction_id: {
    type: Number,
    unique: true,
    auto: true
  },
  transaction_type_id: {
    type: Number,
    ref: 'Transaction_Type',
    required: true
  },
  'Send-By-User_id': {
    type: Number,
    ref: 'User',
    required: true
  },
  AmountType_id: {
    type: Number,
    ref: 'AmountType',
    required: true
  },
  Amount: {
    type: Number,
    required: true
  },
  walletType_id: {
    type: Number,
    ref: 'WalletType',
    required: true
  },
  Transaction_status: {
    type: String,
    enum: ['Pending', 'Failed', 'Success'],
    default: 'Pending'
  },
  Payment_Method_details_id: {
    type: Number,
    ref: 'Payment_Method_details',
    required: true
  },
  Transaction_No: {
    type: String,
    required: true,
    unique: true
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

// Auto-increment Transaction_id
transactionSchema.plugin(AutoIncrement, { inc_field: 'Transaction_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
transactionSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Transaction', transactionSchema);
