const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const levelNextUserSchema = new mongoose.Schema({
  LevelmapUser_id: {
    type: Number,
    unique: true
  },
  level_id: {
    type: Number,
    ref: 'Level',
    required: true
  },
  user_id: {
    type: Number,
    ref: 'User',
    required: true
  },
  Description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  Status: {
    type: Boolean,
    default: true
  },
  CreateBy: {
    type: Number,
    ref: 'User',
    required: true
  },
  CreateAt: {
    type: Date,
    default: Date.now
  },
  UpdatedBy: {
    type: Number,
    ref: 'User'
  },
  UpdatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: false
});

// Auto-increment plugin for LevelmapUser_id
levelNextUserSchema.plugin(AutoIncrement, { inc_field: 'LevelmapUser_id', start_seq: 1 });

// Pre-save middleware to update UpdatedAt
levelNextUserSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Level_Next_user', levelNextUserSchema);
