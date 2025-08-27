const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const reportsMapUserSchema = new mongoose.Schema({
  Reports_Map_User_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Report_id: {
    type: Number,
    ref: 'Chat_Reports',
    required: true
  },
  user_id: {
    type: Number,
    ref: 'User',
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

// Auto-increment Reports_Map_User_id
reportsMapUserSchema.plugin(AutoIncrement, { inc_field: 'Reports_Map_User_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
reportsMapUserSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Chat_Reports_Map_User', reportsMapUserSchema);
