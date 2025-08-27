const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const astologerBookPlanSchema = new mongoose.Schema({
  Astologer_book_Plan_id: {
    type: Number,
    unique: true,
    auto: true
  },
  emozi: {
    type: String,
    required: true,
    trim: true
  },
  images: {
    type: String,
    required: true,
    trim: true
  },
  PlanName: {
    type: String,
    required: true,
    trim: true
  },
  facility_1: {
    type: String,
    required: true,
    trim: true
  },
  facility_2: {
    type: String,
    required: true,
    trim: true
  },
  facility_3: {
    type: String,
    required: true,
    trim: true
  },
  Prices: {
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

// Auto-increment Astologer_book_Plan_id
astologerBookPlanSchema.plugin(AutoIncrement, { inc_field: 'Astologer_book_Plan_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
astologerBookPlanSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Astologer_book_Plan', astologerBookPlanSchema);
