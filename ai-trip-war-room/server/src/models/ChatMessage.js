const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema(
  {
    tripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // null for AI/system
    type: {
      type: String,
      enum: ['chat', 'ai_answer', 'system', 'conflict'],
      default: 'chat',
    },
    body: { type: String, required: true },
    sourceEvents: { type: [String], default: [] }, // cited venue IDs for AI answers
    ts: { type: Number, default: () => Date.now() },
  },
  { timestamps: true }
);

chatMessageSchema.index({ tripId: 1, ts: 1 });

module.exports = mongoose.model('ChatMessage', chatMessageSchema);