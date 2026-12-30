const { splitEvenly, splitWeighted } = require('../services/budgetEngine');
const { filterCandidates, rankCandidates } = require('../services/concierge');

describe('Budget Engine', () => {
  test('splitEvenly preserves exact cent sum', () => {
    const shares = splitEvenly(100, ['u1', 'u2', 'u3']);
    const sum = Object.values(shares).reduce((a, b) => a + b, 0);
    expect(Number(sum.toFixed(2))).toBe(100);
  });

  test('splitWeighted respects weights and exact sum', () => {
    const shares = splitWeighted(200, { u1: 2, u2: 1, u3: 1 });
    expect(shares.u1).toBe(100);
    expect(shares.u2).toBe(50);
    expect(shares.u3).toBe(50);
  });
});

describe('AI Concierge Constraints', () => {
  const venues = [
    {
      _id: 'v1',
      name: 'Taberna da Rua',
      pricePerPerson: 22,
      dietaryTags: ['vegetarian'],
      hours: { open: '11:00', close: '22:00' },
      coordinates: { lat: 38.7142, lng: -9.1398 },
      rating: 4.7,
    },
    {
      _id: 'v2',
      name: 'Miradouro Tasting Room',
      pricePerPerson: 65,
      dietaryTags: ['vegetarian'],
      hours: { open: '18:00', close: '23:30' },
      coordinates: { lat: 38.7151, lng: -9.1385 },
      rating: 4.9,
    },
  ];

  test('filters out venues over budget and ranks remaining candidates', () => {
    const anchor = { lat: 38.7139, lng: -9.1394 };
    const filtered = filterCandidates(venues, {
      budgetCeiling: 25,
      requiredDietaryTags: ['vegetarian'],
      slotStart: '17:00',
      slotEnd: '19:00',
      anchorCoords: anchor,
      radiusKm: 2,
    });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].name).toBe('Taberna da Rua');

    const ranked = rankCandidates(filtered, { budgetCeiling: 25, anchorCoords: anchor });
    expect(ranked[0].venue._id).toBe('v1');
  });
});