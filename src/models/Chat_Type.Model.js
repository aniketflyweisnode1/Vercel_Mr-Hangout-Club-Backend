const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const chatTypeSchema = new mongoose.Schema({
  Chat_Type_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Chat_Type: {
    type: String,
    required: true,
    trim: true
  },
  Chat_Type_emozi: {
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

// Auto-increment Chat_Type_id
chatTypeSchema.plugin(AutoIncrement, { inc_field: 'Chat_Type_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
chatTypeSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Chat_Type', chatTypeSchema);
