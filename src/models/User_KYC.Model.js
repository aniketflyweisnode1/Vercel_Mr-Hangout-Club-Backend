const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const userKYCSchema = new mongoose.Schema({
  User_KYC_id: {
    type: Number,
    unique: true,
    auto: true
  },
  User_Id: {
    type: Number,
    ref: 'User',
    required: true
  },
  Document_Name: {
    type: String,
    required: true,
    trim: true
  },
  Attech: {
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

// Auto-increment User_KYC_id
userKYCSchema.plugin(AutoIncrement, { inc_field: 'User_KYC_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
userKYCSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('User_KYC', userKYCSchema);
