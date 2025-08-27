const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const feedBackSchema = new mongoose.Schema({
  FeedBack_id: {
    type: Number,
    unique: true,
    auto: true
  },
  emozi: {
    type: String,
    required: true,
    trim: true
  },
  reteing: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  user_id: {
    type: Number,
    ref: 'User',
    required: true
  },
  feedbackFor: {
    type: String,
    enum: ['Session', 'User', 'Game', 'Service'],
    required: true
  },
  feedbackBy_id: {
    type: Number,
    ref: 'User',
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

// Auto-increment FeedBack_id
feedBackSchema.plugin(AutoIncrement, { inc_field: 'FeedBack_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
feedBackSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('FeedBack', feedBackSchema);
