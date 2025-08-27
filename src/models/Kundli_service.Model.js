const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const kundliServiceSchema = new mongoose.Schema({
  Kundli_service_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Kundli_Plans: [{
    id: {
      type: Number,
      ref: 'Kundli_Plan',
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
  service: {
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

// Auto-increment Kundli_service_id
kundliServiceSchema.plugin(AutoIncrement, { inc_field: 'Kundli_service_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
kundliServiceSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Kundli_service', kundliServiceSchema);
