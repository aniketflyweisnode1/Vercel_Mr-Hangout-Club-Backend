const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const paymentMethodDetailsSchema = new mongoose.Schema({
  Payment_Method_details_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Payment_Method_id: {
    type: Number,
    ref: 'Payment_Method',
    required: true
  },
  Mobile: {
    type: String,
    required: true,
    trim: true
  },
  UPI_Id: {
    type: String,
    trim: true
  },
  Bank_name: {
    type: String,
    trim: true
  },
  Holder_name: {
    type: String,
    required: true,
    trim: true
  },
  Account_no: {
    type: String,
    trim: true
  },
  IFSC_code: {
    type: String,
    trim: true
  },
  MICR_code: {
    type: String,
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

// Auto-increment Payment_Method_details_id
paymentMethodDetailsSchema.plugin(AutoIncrement, { inc_field: 'Payment_Method_details_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
paymentMethodDetailsSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Payment_Method_details', paymentMethodDetailsSchema);
