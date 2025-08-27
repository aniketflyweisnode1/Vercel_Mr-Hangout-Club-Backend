const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const languagesSchema = new mongoose.Schema({
  Languages_id: {
    type: Number,
    unique: true,
    auto: true
  },
  emozi: {
    type: String,
    required: true,
    trim: true
  },
  Languages: {
    type: String,
    required: true,
    trim: true
  },
  Description: {
    type: String,
    default: null,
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

// Auto-increment Languages_id
languagesSchema.plugin(AutoIncrement, { inc_field: 'Languages_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
languagesSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Languages', languagesSchema);
