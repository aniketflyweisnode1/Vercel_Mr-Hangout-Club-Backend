const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const gameHistorySchema = new mongoose.Schema({
  GameHistory_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Emozi: {
    type: String,
    required: true,
    trim: true
  },
  Images: {
    type: [String],
    default: []
  },
  game_id: {
    type: Number,
    required: true
  },
  play_Status: {
    type: String,
    enum: ['Win', 'Loss'],
    default: null
  },
  Win_Price_Coins: {
    type: Number,
    required: true,
    min: 0
  },
  Streaks: {
    type: Number,
    required: true,
    min: 0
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

// Auto-increment GameHistory_id
gameHistorySchema.plugin(AutoIncrement, { inc_field: 'GameHistory_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
gameHistorySchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('GameHistory', gameHistorySchema);
