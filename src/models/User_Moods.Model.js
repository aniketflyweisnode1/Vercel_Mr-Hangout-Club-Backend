const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const userMoodsSchema = new mongoose.Schema({
  User_Moods_id: {
    type: Number,
    unique: true,
    auto: true
  },
  emozi: {
    type: String,
    required: true,
    trim: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  offer_text: {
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
  timestamps: false // We're handling timestamps manually
});

// Auto-increment User_Moods_id
userMoodsSchema.plugin(AutoIncrement, { inc_field: 'User_Moods_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
userMoodsSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('User_Moods', userMoodsSchema);
