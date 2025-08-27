const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const kundliPlanSchema = new mongoose.Schema({
  Kundli_Plan_id: {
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
  duration_days: {
    type: Number,
    default: 7,
    min: 1
  },
  features: {
    type: [String],
    default: ["Birth Chart", "Basic Predictions", "Remedies"]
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

// Auto-increment Kundli_Plan_id
kundliPlanSchema.plugin(AutoIncrement, { inc_field: 'Kundli_Plan_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
kundliPlanSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Kundli_Plan', kundliPlanSchema);
