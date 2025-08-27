const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const backgroundColorMapAvatarSchema = new mongoose.Schema({
  Background_color_Map_Avatar_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Background_color_id: {
    type: Number,
    ref: 'Background_color',
    required: true
  },
  Avatar_id: {
    type: Number,
    ref: 'Avatars',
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
  timestamps: false
});

// Auto-increment Background_color_Map_Avatar_id
backgroundColorMapAvatarSchema.plugin(AutoIncrement, { inc_field: 'Background_color_Map_Avatar_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
backgroundColorMapAvatarSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Background_color_Map_Avatar', backgroundColorMapAvatarSchema);
