const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const avatarsSchema = new mongoose.Schema({
  Avatars_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Avatars_img: {
    type: String,
    required: true,
    trim: true
  },
  emozi: {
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
  timestamps: false
});

// Auto-increment Avatars_id
avatarsSchema.plugin(AutoIncrement, { inc_field: 'Avatars_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
avatarsSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Avatars', avatarsSchema);
