const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const notificationMapUserSchema = new mongoose.Schema({
  notification_Map_id: {
    type: Number,
    unique: true,
    auto: true
  },
  notification_id: {
    type: Number,
    ref: 'Notification',
    required: true
  },
  User_id: {
    type: Number,
    ref: 'User',
    required: true
  },
  isRead: {
    type: Boolean,
    default: false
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

// Auto-increment notification_Map_id
notificationMapUserSchema.plugin(AutoIncrement, { inc_field: 'notification_Map_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
notificationMapUserSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Notification_Map_User', notificationMapUserSchema);
