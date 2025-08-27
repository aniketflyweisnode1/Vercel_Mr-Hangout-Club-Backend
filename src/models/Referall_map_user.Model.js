const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const referallMapUserSchema = new mongoose.Schema({
  Referall_map_user_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Byuser_id: {
    type: Number,
    ref: 'User',
    required: true
  },
  Earning_Amount: {
    type: Number,
    required: true,
    default: 0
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
  timestamps: false
});

// Auto-increment Referall_map_user_id
referallMapUserSchema.plugin(AutoIncrement, { inc_field: 'Referall_map_user_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
referallMapUserSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Referall_map_user', referallMapUserSchema);
