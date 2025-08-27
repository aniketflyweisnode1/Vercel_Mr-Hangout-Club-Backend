const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

const faqSchema = new mongoose.Schema({
  faq_id: {
    type: Number,
    unique: true,
    auto: true
  },
  question: {
    type: String,
    required: true,
    trim: true
  },
  question_emozi: {
    type: String,
    required: true,
    trim: true
  },
  answer: {
    type: String,
    required: true,
    trim: true
  },
  answer_emozi: {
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

// Auto-increment faq_id
faqSchema.plugin(AutoIncrement, { inc_field: 'faq_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
faqSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('FAQ', faqSchema);
