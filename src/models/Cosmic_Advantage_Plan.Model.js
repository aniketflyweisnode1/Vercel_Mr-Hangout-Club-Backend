const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const cosmicAdvantagePlanSchema = new mongoose.Schema({
  Cosmic_Advantage_Plan_id: {
    type: Number,
    unique: true,
    auto: true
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

// Auto-increment Cosmic_Advantage_Plan_id
cosmicAdvantagePlanSchema.plugin(AutoIncrement, { inc_field: 'Cosmic_Advantage_Plan_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
cosmicAdvantagePlanSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Cosmic_Advantage_Plan', cosmicAdvantagePlanSchema);
