const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const trendingVibesSchema = new mongoose.Schema({
  Trending_vibes_id: {
    type: Number,
    unique: true,
    auto: true
  },
  emozi: {
    type: String,
    required: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  Description: {
    type: String,
    trim: true
  },
  Short_name: {
    type: String,
    trim: true
  },
  emozi_two: {
    type: String,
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

// Auto-increment Trending_vibes_id
trendingVibesSchema.plugin(AutoIncrement, { inc_field: 'Trending_vibes_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
trendingVibesSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Trending_vibes', trendingVibesSchema);
