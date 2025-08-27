const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const chatQuestionWithAnswerSchema = new mongoose.Schema({
  Question_Answer_id: {
    type: Number,
    unique: true,
    auto: true
  },
  Question_id: {
    type: Number,
    ref: 'Chat_Question',
    required: true
  },
  Answer_text: {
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

// Auto-increment Question_Answer_id
chatQuestionWithAnswerSchema.plugin(AutoIncrement, { inc_field: 'Question_Answer_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
chatQuestionWithAnswerSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Chat_Question_with_Answer', chatQuestionWithAnswerSchema);
