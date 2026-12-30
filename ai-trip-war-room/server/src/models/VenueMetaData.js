const mongoose = require('mongoose');

const venueMetadataSchema = new mongoose.Schema(
  {
    destination: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true }, // e.g., dinner, tour, lodging
    pricePerPerson: { type: Number, required: true, min: 0 },
    dietaryTags: {
      type: [String],
      enum: ['vegetarian', 'vegan', 'halal', 'gluten-free', 'nut-free'],
      default: [],
    },
    hours: {
      open: { type: String, required: true },  // "HH:MM" 24-hour format
      close: { type: String, required: true }, // "HH:MM" 24-hour format
    },
    coordinates: {
      lat: { type: Number, required: true, min: -90, max: 90 },
      lng: { type: Number, required: true, min: -180, max: 180 },
    },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    description: { type: String, required: true },
  },
  { timestamps: true }
);

// Compound index for proximity queries per destination
venueMetadataSchema.index({ destination: 1, 'coordinates.lat': 1, 'coordinates.lng': 1 });

module.exports = mongoose.model('VenueMetadata', venueMetadataSchema);