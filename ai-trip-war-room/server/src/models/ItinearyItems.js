const mongoose = require('mongoose');

const itineraryItemSchema = new mongoose.Schema(
  {
    tripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
    venueId: { type: mongoose.Schema.Types.ObjectId, ref: 'VenueMetadata', required: true },
    dayIndex: { type: Number, required: true, min: 0 },
    startTime: { type: String, required: true }, // "HH:MM"
    endTime: { type: String, required: true },   // "HH:MM"
    lifecycleStage: {
      type: String,
      enum: ['drafting', 'voting', 'locked'],
      default: 'drafting',
    },
    pinnedByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    positionVersion: { type: Number, default: 1 },
    votes: { type: Map, of: String, default: {} }, // userId -> choiceVenueId
  },
  { timestamps: true }
);

// Compound index for fast board reads by trip and day
itineraryItemSchema.index({ tripId: 1, dayIndex: 1 });

module.exports = mongoose.model('ItineraryItem', itineraryItemSchema);