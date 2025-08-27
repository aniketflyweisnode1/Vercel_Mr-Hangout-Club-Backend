const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const paymentMethodSchema = new mongoose.Schema({
  Payment_Method_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Payment_Method: {
    type: String,
    required: true,
    trim: true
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
  timestamps: false
});

// Auto-increment Payment_Method_id
paymentMethodSchema.plugin(AutoIncrement, { inc_field: 'Payment_Method_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
paymentMethodSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Payment_Method', paymentMethodSchema);
