const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const dailyAstroBoostSchema = new mongoose.Schema({
  Daily_Astro_boost_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Heading: {
    type: String,
    required: true,
    trim: true
  },
  SubHeading: {
    type: String,
    required: true,
    trim: true
  },
  image: {
    type: String,
    required: true,
    trim: true
  },
  emozi: {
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

// Auto-increment Daily_Astro_boost_id
dailyAstroBoostSchema.plugin(AutoIncrement, { inc_field: 'Daily_Astro_boost_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
dailyAstroBoostSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Daily_Astro_boost', dailyAstroBoostSchema);
