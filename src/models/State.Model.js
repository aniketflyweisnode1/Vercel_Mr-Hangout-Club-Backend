const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const stateSchema = new mongoose.Schema({
  state_id: {
    type: Number,
    unique: true,
    auto: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  country_id: {
    type: Number,
    ref: 'Country',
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

// Auto-increment state_id
stateSchema.plugin(AutoIncrement, { inc_field: 'state_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
stateSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('State', stateSchema);
