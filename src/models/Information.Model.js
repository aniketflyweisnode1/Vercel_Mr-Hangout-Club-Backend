const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const informationSchema = new mongoose.Schema({
  Information_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Emozi: {
    type: String,
    required: true,
    trim: true
  },
  Images: {
    type: [String],
    default: []
  },
  Heading: {
    type: String,
    required: true,
    trim: true
  },
  SubHeading: {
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
  expiryDate: {
    type: Date,
    required: true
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

// Auto-increment Information_id
informationSchema.plugin(AutoIncrement, { inc_field: 'Information_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
informationSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Information', informationSchema);
