const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const interestTagsSchema = new mongoose.Schema({
  Interest_Tags_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Interest_Name: {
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

// Auto-increment Interest_Tags_id
interestTagsSchema.plugin(AutoIncrement, { inc_field: 'Interest_Tags_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
interestTagsSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Interest_Tags', interestTagsSchema);
