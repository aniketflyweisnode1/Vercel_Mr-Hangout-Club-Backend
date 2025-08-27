const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const adviceTypeSchema = new mongoose.Schema({
  Advice_type_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Advice_type: {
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

// Auto-increment Advice_type_id
adviceTypeSchema.plugin(AutoIncrement, { inc_field: 'Advice_type_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
adviceTypeSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Advice_type', adviceTypeSchema);
