const mongoose = require('mongoose');

const interactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
    destination: { type: String, required: true },
    category: { type: String, required: true },
    liked: { type: Boolean, default: true },
    coTraveledWith: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

interactionSchema.index({ userId: 1, destination: 1 });

module.exports = mongoose.model('Interaction', interactionSchema);