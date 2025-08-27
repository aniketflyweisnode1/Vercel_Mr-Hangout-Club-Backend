const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const streakSchema = new mongoose.Schema({
  Streak_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Emozi: {
    type: String,
    required: true,
    trim: true
  },
  Images: {
    type: [String],
    default: []
  },
  SteakDay: {
    type: Number,
    required: true,
    min: 1
  },
  Heading: {
    type: String,
    required: true,
    trim: true
  },
  Days: {
    type: String,
    enum: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
    required: true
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

// Auto-increment Streak_id
streakSchema.plugin(AutoIncrement, { inc_field: 'Streak_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
streakSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Streak', streakSchema);
