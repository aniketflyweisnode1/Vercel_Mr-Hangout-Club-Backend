const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const giftTypeSchema = new mongoose.Schema({
  Gift_type_id: {
    type: Number,
    unique: true,
    auto: true
  },
  emozi: {
    type: String,
    required: true,
    trim: true
  },
  images: {
    type: [String],
    default: []
  },
  type_name: {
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

// Auto-increment Gift_type_id
giftTypeSchema.plugin(AutoIncrement, { inc_field: 'Gift_type_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
giftTypeSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Gift_type', giftTypeSchema);
