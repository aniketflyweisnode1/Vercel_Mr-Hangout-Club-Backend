const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const favouriteHostsSchema = new mongoose.Schema({
  Favourite_Hosts_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Host_id: {
    type: Number,
    ref: 'User',
    required: true
  },
  user_id: {
    type: Number,
    ref: 'User',
    required: true
  },
  TotalCalls: {
    type: Number,
    default: 0,
    min: 0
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

// Auto-increment Favourite_Hosts_id
favouriteHostsSchema.plugin(AutoIncrement, { inc_field: 'Favourite_Hosts_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
favouriteHostsSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Favourite_Hosts', favouriteHostsSchema);
