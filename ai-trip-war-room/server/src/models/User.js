const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    displayName: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['viewer', 'planner', 'leader', 'admin'],
      default: 'planner',
    },
    preferences: {
      dietaryTags: {
        type: [String],
        enum: ['vegetarian', 'vegan', 'halal', 'gluten-free', 'nut-free'],
        default: [],
      },
      budgetCeiling: { type: Number, default: 150, min: 0 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);