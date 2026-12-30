const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema(
  {
    leaderUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    inviteCode: { type: String, required: true, unique: true },
    destination: { type: String, required: true, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    totalBudget: { type: Number, required: true, min: 0 },
    participantIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    status: {
      type: String,
      enum: ['drafting', 'live', 'finalized'],
      default: 'drafting',
    },
    settings: {
      maxParticipants: { type: Number, default: 8, min: 1, max: 50 },
      aiVerbosity: { type: String, enum: ['concise', 'detailed'], default: 'concise' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Trip', tripSchema);