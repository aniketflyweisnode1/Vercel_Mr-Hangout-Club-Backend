const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const gamesSchema = new mongoose.Schema({
  Games_id: {
    type: Number,
    unique: true,
    auto: true
  },
  emozi: {
    type: String,
    required: true,
    trim: true
  },
  images: {
    type: String,
    required: true,
    trim: true
  },
  Name: {
    type: String,
    required: true,
    trim: true
  },
  Playing_Prices: {
    type: Number,
    required: true,
    min: 0
  },
  Totel_Earning_Prices: {
    type: Number,
    required: true,
    min: 0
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

// Auto-increment Games_id
gamesSchema.plugin(AutoIncrement, { inc_field: 'Games_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
gamesSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Games', gamesSchema);
