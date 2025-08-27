const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const gamesMapUserSchema = new mongoose.Schema({
  Games_Map_User_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Game_id: {
    type: Number,
    ref: 'Games',
    required: true
  },
  user_id: {
    type: Number,
    ref: 'User',
    required: true
  },
  GameStatus: {
    type: String,
    enum: ['pending', 'active', 'completed', 'cancelled'],
    default: 'pending'
  },
  Win_user_id: {
    type: Number,
    ref: 'User',
    default: null
  },
  Description: {
    type: String,
    trim: true,
    default: ''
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

// Auto-increment Games_Map_User_id
gamesMapUserSchema.plugin(AutoIncrement, { inc_field: 'Games_Map_User_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
gamesMapUserSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Games_Map_User', gamesMapUserSchema);
