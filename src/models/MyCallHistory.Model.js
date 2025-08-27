const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const myCallHistorySchema = new mongoose.Schema({
  MyCallHistory_id: {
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
  Call_with_user_id: {
    type: Number,
    ref: 'User',
    required: true
  },
  Cost_Coins: {
    type: Number,
    required: true,
    min: 0
  },
  DurationTime: {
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

// Auto-increment MyCallHistory_id
myCallHistorySchema.plugin(AutoIncrement, { inc_field: 'MyCallHistory_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
myCallHistorySchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('MyCallHistory', myCallHistorySchema);
