const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const appServicesSchema = new mongoose.Schema({
  Service_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Service_name: {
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
  timestamps: false // We're handling timestamps manually
});

// Auto-increment Service_id
appServicesSchema.plugin(AutoIncrement, { inc_field: 'Service_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
appServicesSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('App_Services', appServicesSchema);
