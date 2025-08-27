const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const backgroundColorSchema = new mongoose.Schema({
  Background_color_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Color_name: {
    type: String,
    required: true,
    trim: true
  },
  Color_Code: {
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

// Auto-increment Background_color_id
backgroundColorSchema.plugin(AutoIncrement, { inc_field: 'Background_color_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
backgroundColorSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Background_color', backgroundColorSchema);
