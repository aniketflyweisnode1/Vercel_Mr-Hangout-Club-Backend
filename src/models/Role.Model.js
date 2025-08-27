const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);
const roleSchema = new mongoose.Schema({
  role_id: {
    type: Number,
    unique: true,
    auto: true
  },
  name: {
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

// Auto-increment role_id
roleSchema.plugin(AutoIncrement, { inc_field: 'role_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
roleSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Role', roleSchema);
