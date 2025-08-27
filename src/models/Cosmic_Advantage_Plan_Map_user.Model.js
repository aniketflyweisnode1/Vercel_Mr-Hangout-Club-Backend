const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const cosmicAdvantagePlanMapUserSchema = new mongoose.Schema({
  Advmap_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Cosmic_Advantage_Plan_id: {
    type: Number,
    ref: 'Cosmic_Advantage_Plan',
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

// Auto-increment Advmap_id
cosmicAdvantagePlanMapUserSchema.plugin(AutoIncrement, { inc_field: 'Advmap_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
cosmicAdvantagePlanMapUserSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Cosmic_Advantage_Plan_Map_user', cosmicAdvantagePlanMapUserSchema);
