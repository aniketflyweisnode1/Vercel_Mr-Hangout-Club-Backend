const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const cosmicAdvantageSchema = new mongoose.Schema({
  Cosmic_Advantage_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Cosmic_Advantage_Plans: [{
    id: {
      type: Number,
      ref: 'Cosmic_Advantage_Plan',
      required: true
    },
    Status: {
      type: Boolean,
      default: false
    }
  }],
  emozi: {
    type: String,
    required: true,
    trim: true
  },
  Advantage_Name: {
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

// Auto-increment Cosmic_Advantage_id
cosmicAdvantageSchema.plugin(AutoIncrement, { inc_field: 'Cosmic_Advantage_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
cosmicAdvantageSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Cosmic_Advantage', cosmicAdvantageSchema);
