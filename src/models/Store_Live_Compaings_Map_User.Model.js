const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const storeLiveCompaingsMapUserSchema = new mongoose.Schema({
  LiveCompaingsMap_id: {
    type: Number,
    unique: true,
    auto: true
  },
  live_compaings_id: {
    type: Number,
    ref: 'Store_Live_Compaings',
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

// Auto-increment LiveCompaingsMap_id
storeLiveCompaingsMapUserSchema.plugin(AutoIncrement, { inc_field: 'LiveCompaingsMap_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
storeLiveCompaingsMapUserSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Store_Live_Compaings_Map_User', storeLiveCompaingsMapUserSchema);
