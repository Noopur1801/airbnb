const crypto = require('crypto');
const express = require('express');
const Trip = require('../models/Trip');
const VenueMetadata = require('../models/VenueMetaData');
const ItineraryItem = require('../models/ItineraryItem');
const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { filterCandidates, rankCandidates } = require('../services/concierge');

const router = express.Router();

router.post('/trips', requireAuth, async (req, res) => {
  try {
    const { destination, startDate, endDate, totalBudget, maxParticipants } = req.body;
    const inviteCode = `AB-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const trip = await Trip.create({
      leaderUserId: req.user.sub,
      inviteCode,
      destination,
      startDate,
      endDate,
      totalBudget,
      participantIds: [req.user.sub],
      settings: { maxParticipants: maxParticipants || 8 },
    });
    return res.status(201).json({
      tripId: trip._id,
      inviteCode: trip.inviteCode,
      status: trip.status,
      leaderUserId: trip.leaderUserId,
      createdAt: trip.createdAt,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/destinations/:destination/venues', requireAuth, async (req, res) => {
  try {
    const destination = decodeURIComponent(req.params.destination);
    const venues = await VenueMetadata.find({ destination }).lean();
    const { near, radiusKm } = req.query;
    let filtered = venues;

    if (near) {
      const [lat, lng] = String(near).split(',').map(Number);
      if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
        filtered = filterCandidates(venues, {
          anchorCoords: { lat, lng },
          radiusKm: Number(radiusKm) || 2,
        });
      }
    }
    return res.json({ destination, venues: filtered });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/trips/:id/ai/ask', requireAuth, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id).lean();
    if (!trip) return res.status(404).json({ error: 'Trip not found' });

    const { question, anchorItemId, budgetCeiling, requiredDietaryTags, slotStart, slotEnd } = req.body;
    const venues = await VenueMetadata.find({ destination: trip.destination }).lean();

    let anchorCoords;
    if (anchorItemId) {
      const anchorItem = await ItineraryItem.findById(anchorItemId).populate('venueId').lean();
      anchorCoords = anchorItem?.venueId?.coordinates;
    }

    const valid = filterCandidates(venues, {
      budgetCeiling,
      requiredDietaryTags,
      slotStart,
      slotEnd,
      anchorCoords,
    });
    const ranked = rankCandidates(valid, { budgetCeiling, anchorCoords });
    const top = ranked[0]?.venue;

    if (!top) {
      return res.json({
        answer: 'No venue in the dataset satisfies all active constraints.',
        suggestedVenueId: null,
        sourceEvents: [],
        generatedAt: new Date().toISOString(),
      });
    }

    return res.json({
      answer: `${top.name} (${top.category}, $${top.pricePerPerson}/person) matches your constraints for "${question}".`,
      suggestedVenueId: top._id,
      sourceEvents: [`venue_${top._id}`],
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/admin/venues/upload', requireAuth, requireRole('admin'), async (req, res) => {
  const { venues } = req.body;
  if (!Array.isArray(venues) || venues.length === 0) {
    return res.status(400).json({ error: 'venues array is required' });
  }
  const inserted = await VenueMetadata.insertMany(venues, { ordered: false });
  return res.status(201).json({ count: inserted.length });
});

module.exports = router;