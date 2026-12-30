function haversineKm(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function toMinutes(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + m;
}

function filterCandidates(venues, constraints = {}) {
  const {
    budgetCeiling,
    requiredDietaryTags = [],
    slotStart,
    slotEnd,
    bufferMinutes = 30,
    anchorCoords,
    radiusKm = 2,
  } = constraints;

  return venues.filter((v) => {
    if (typeof budgetCeiling === 'number' && v.pricePerPerson > budgetCeiling) {
      return false;
    }

    const venueTags = new Set(v.dietaryTags || []);
    for (const tag of requiredDietaryTags) {
      if (!venueTags.has(tag)) return false;
    }

    if (slotStart && slotEnd && v.hours?.open && v.hours?.close) {
      const openMin = toMinutes(v.hours.open);
      const closeMin = toMinutes(v.hours.close);
      const startMin = toMinutes(slotStart) - bufferMinutes;
      const endMin = toMinutes(slotEnd) + bufferMinutes;
      if (startMin < openMin || endMin > closeMin) return false;
    }

    if (anchorCoords && v.coordinates) {
      const dist = haversineKm(anchorCoords, v.coordinates);
      if (dist > radiusKm) return false;
    }

    return true;
  });
}

function rankCandidates(candidates, constraints = {}) {
  const { budgetCeiling = 100, anchorCoords, radiusKm = 2 } = constraints;

  return [...candidates]
    .map((v) => {
      const dist = anchorCoords && v.coordinates ? haversineKm(anchorCoords, v.coordinates) : 0;
      const proximityScore = anchorCoords ? Math.max(0, 1 - dist / Math.max(radiusKm, 0.1)) : 1;
      const ratingScore = (v.rating || 0) / 5;
      const headroomScore =
        budgetCeiling > 0 ? Math.max(0, Math.min(1, (budgetCeiling - v.pricePerPerson) / budgetCeiling)) : 0;

      const score = 0.4 * proximityScore + 0.3 * ratingScore + 0.3 * headroomScore;
      return { venue: v, distanceKm: Number(dist.toFixed(2)), score: Number(score.toFixed(4)) };
    })
    .sort((a, b) => b.score - a.score);
}

module.exports = { haversineKm, filterCandidates, rankCandidates };