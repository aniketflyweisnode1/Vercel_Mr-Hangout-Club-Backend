const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const levelSchema = new mongoose.Schema({
  Level_id: {
    type: Number,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  Description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  level_emozi_img: {
    type: String,
    trim: true,
    maxlength: 200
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

// Auto-increment plugin for Level_id
levelSchema.plugin(AutoIncrement, { inc_field: 'Level_id', start_seq: 1 });

// Pre-save middleware to update UpdatedAt
levelSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Level', levelSchema);
