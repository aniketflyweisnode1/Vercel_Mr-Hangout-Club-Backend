const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const notificationSchema = new mongoose.Schema({
  notification_id: {
    type: Number,
    unique: true,
    auto: true
  },
  notification_type_id: {
    type: Number,
    ref: 'Notification_type',
    required: true
  },
  notification_text: {
    type: String,
    required: true,
    trim: true
  },
  notification_emozi: {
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
  timestamps: false // We're handling timestamps manually
});

// Auto-increment notification_id
notificationSchema.plugin(AutoIncrement, { inc_field: 'notification_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
notificationSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Notification', notificationSchema);
