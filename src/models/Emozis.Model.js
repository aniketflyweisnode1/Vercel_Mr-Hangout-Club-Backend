const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const emozisSchema = new mongoose.Schema({
  Emozi_id: {
    type: Number,
    unique: true,
    auto: true
  },
  emozi: {
    type: String,
    required: true,
    trim: true
  },
  name: {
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

// Auto-increment Emozi_id
emozisSchema.plugin(AutoIncrement, { inc_field: 'Emozi_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
emozisSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Emozis', emozisSchema);
