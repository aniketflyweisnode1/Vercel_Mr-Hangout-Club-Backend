const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const fileMapUserSchema = new mongoose.Schema({
  file_Map_user_id: {
    type: Number,
    unique: true,
    auto: true
  },
  file_id: {
    type: Number,
    ref: 'File_Upload',
    required: true
  },
  user_id: {
    type: Number,
    ref: 'User',
    required: true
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

// Auto-increment file_Map_user_id
fileMapUserSchema.plugin(AutoIncrement, { inc_field: 'file_Map_user_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
fileMapUserSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('File_Map_User', fileMapUserSchema);
