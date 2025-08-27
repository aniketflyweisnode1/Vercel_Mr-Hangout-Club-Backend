const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);
const userSchema = new mongoose.Schema({
  User_id: {
    type: Number,
    unique: true,
    auto: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  mobile: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  role_id: {
    type: Number,
    ref: 'Role',
    required: true
  },
  level_id: {
    type: Number,
    ref: 'Level',
    default: 1
  },
  user_type_id: {
    type: Number,
    ref: 'User_type',
    default: 1
  },
  User_Moods_id: {
    type: Number,
    ref: 'User_Moods',
    default: 1
  },
  address: {
    type: String,
    required: true,
    trim: true
  },
  city_id: {
    type: Number,
    ref: 'City',
    required: true
  },
  state_id: {
    type: Number,
    ref: 'State',
    required: true
  },
  country_id: {
    type: Number,
    ref: 'Country',
    required: true
  },
  user_pic: {
    type: String,
    default: null
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    default: 'Male'
  },
  born_date: {
    type: Date,
    default: null
  },
  sparks_vibe: {
    type: [String],
    default: []
  },
  Background_color: {
    type: String,
    default: null
  },
  Bio: {
    type: String,
    default: null,
    trim: true
  },
  Languages: {
    type: [Number],
    ref: 'Languages',
    default: []
  },
  interest_Tags_ids: {
    type: [Number],
    ref: 'Interest_Tags',
    default: []
  },
  ReferralCode: {
    type: String,
    default: null
  },
  DOB: {
    type: Date,
    default: null
  },
  birth_time: {
    type: String,
    default: null
  },
  birth_location: {
    type: String,
    default: null
  },
  Relationship_status: {
    type: String,
    enum: ['In a relationship', 'Single', 'Married', 'Engaged', 'Divorced', 'Widow'],
    default: 'Single'
  },
  Analysing: {
    type: String,
    enum: ['Sagittarius', 'Leo', 'Earth', 'Feminine', null],
    default: null
  },
  Status: {
    type: Boolean,
    default: true
  },
  login_permissions: {
    type: Boolean,
    default: true
  },
  deleteRequest: {
    type: Boolean,
    default: false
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

// Auto-increment User_id
userSchema.plugin(AutoIncrement, { inc_field: 'User_id', start_seq: 1 });

// Update UpdatedAt timestamp on save
userSchema.pre('save', function(next) {
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('User', userSchema);
