require('dotenv').config();
const connectDB = require('../config/db');
const VenueMetadata = require('../models/VenueMetaData');

const LISBON_VENUES = [
  {
    destination: 'Lisbon, Portugal',
    name: 'Taberna da Rua',
    category: 'dinner',
    pricePerPerson: 22,
    dietaryTags: ['vegetarian'],
    hours: { open: '11:00', close: '22:00' },
    coordinates: { lat: 38.7142, lng: -9.1398 },
    rating: 4.7,
    description: 'Neighborhood bistro near Baixa with vegetarian plates and fixed-price menus.',
  },
  {
    destination: 'Lisbon, Portugal',
    name: 'Verde & Grao',
    category: 'dinner',
    pricePerPerson: 19,
    dietaryTags: ['vegetarian', 'vegan', 'gluten-free'],
    hours: { open: '12:00', close: '23:00' },
    coordinates: { lat: 38.7165, lng: -9.1421 },
    rating: 4.6,
    description: 'Plant-forward kitchen offering vegan and gluten-free bowls.',
  },
  {
    destination: 'Lisbon, Portugal',
    name: 'Miradouro Tasting Room',
    category: 'dinner',
    pricePerPerson: 65,
    dietaryTags: ['gluten-free'],
    hours: { open: '18:00', close: '23:30' },
    coordinates: { lat: 38.7151, lng: -9.1385 },
    rating: 4.9,
    description: 'High-end tasting room; useful for testing budget-ceiling breach alerts.',
  },
  {
    destination: 'Lisbon, Portugal',
    name: 'Alfama Morning Bakery',
    category: 'breakfast',
    pricePerPerson: 9,
    dietaryTags: ['vegetarian'],
    hours: { open: '07:00', close: '13:00' },
    coordinates: { lat: 38.7118, lng: -9.1302 },
    rating: 4.5,
    description: 'Restrictive morning hours; tests operating-hours filtering for evening slots.',
  },
  {
    destination: 'Lisbon, Portugal',
    name: 'Belem Riverfront Walk',
    category: 'tour',
    pricePerPerson: 15,
    dietaryTags: [],
    hours: { open: '09:00', close: '18:00' },
    coordinates: { lat: 38.6979, lng: -9.2066 },
    rating: 4.4,
    description: 'Farther west from downtown; tests the 2 km proximity filter.',
  },
];

async function seed() {
  await connectDB();
  for (const venue of LISBON_VENUES) {
    await VenueMetadata.updateOne(
      { destination: venue.destination, name: venue.name },
      { $set: venue },
      { upsert: true }
    );
  }
  console.log(`Seeded ${LISBON_VENUES.length} Lisbon venues.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});