const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const kundliPlanMapUserSchema = new mongoose.Schema({
  Kundli_Map_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Kundli_Plan_id: {
    type: Number,
    ref: 'Kundli_Plan',
    required: true
  },
  user_id: {
    type: Number,
    ref: 'User',
    required: true
  },
  Payment_status: {
    type: String,
    enum: ['Pending', 'Failed', 'Success'],
    default: 'Pending'
  },
  Trangection_id: {
    type: Number,
    ref: 'Transaction',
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

// Auto-increment Kundli_Map_id
kundliPlanMapUserSchema.plugin(AutoIncrement, { inc_field: 'Kundli_Map_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
kundliPlanMapUserSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Kundli_Plan_Map_user', kundliPlanMapUserSchema);
