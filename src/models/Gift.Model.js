const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const giftSchema = new mongoose.Schema({
  Gift_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Gift_type_id: {
    type: Number,
    ref: 'Gift_type',
    required: true
  },
  Emozi: {
    type: String,
    required: true,
    trim: true
  },
  Name: {
    type: String,
    required: true,
    trim: true
  },
  Price: {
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

// Auto-increment Gift_id
giftSchema.plugin(AutoIncrement, { inc_field: 'Gift_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
giftSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Gift', giftSchema);
