const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const callTypeSchema = new mongoose.Schema({
  Call_type_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Call_type: {
    type: String,
    enum: ['Schedule', 'Intent'],
    default: 'Intent'
  },
  emozi: {
    type: String,
    required: true,
    trim: true
  },
  Description: {
    type: String,
    trim: true,
    default: null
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

// Auto-increment Call_type_id
callTypeSchema.plugin(AutoIncrement, { inc_field: 'Call_type_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
callTypeSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Call_type', callTypeSchema);
