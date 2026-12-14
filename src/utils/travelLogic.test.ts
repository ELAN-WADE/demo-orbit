import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateTripTotal,
  createMemoryEntry,
  filterMemories,
  maskPassportNumber,
  mintTicketFromBooking,
  toggleIdInList,
  validatePassportAndReadiness,
} from './travelLogic';
import { removeWhiteCutoutBackdrop } from './cutoutFilter';
import { COUNTRY_HUBS, INITIAL_MEMORIES, UPCOMING_EVENTS } from '../data/orbitsData';

test('filterMemories filters by country, pinned flag, and search text', () => {
  const ghanaOnly = filterMemories(INITIAL_MEMORIES, {
    countryId: 'ghana',
    query: '',
    onlyPinned: false,
    pinnedIds: [],
  });
  assert.equal(ghanaOnly.length, 1);
  assert.equal(ghanaOnly[0].countryId, 'ghana');

  const pinnedOnly = filterMemories(INITIAL_MEMORIES, {
    countryId: 'all',
    query: '',
    onlyPinned: true,
    pinnedIds: ['mem-2', 'mem-4'],
  });
  assert.deepEqual(
    pinnedOnly.map((m) => m.id),
    ['mem-2', 'mem-4']
  );

  const queryMatch = filterMemories(INITIAL_MEMORIES, {
    countryId: 'all',
    query: 'dhow',
    onlyPinned: false,
    pinnedIds: [],
  });
  assert.equal(queryMatch.length, 1);
  assert.equal(queryMatch[0].id, 'mem-2');
});

test('toggleIdInList adds and removes IDs cleanly', () => {
  const added = toggleIdInList(['mem-1'], 'mem-2');
  assert.deepEqual(added, ['mem-1', 'mem-2']);
  const removed = toggleIdInList(added, 'mem-1');
  assert.deepEqual(removed, ['mem-2']);
});

test('calculateTripTotal sums flight, event, hotel, and optional visa concierge', () => {
  const total = calculateTripTotal({
    flightBaseUsd: 300,
    eventPassUsd: 150,
    hotelNightlyUsd: 200,
    nights: 3,
    travelers: 2,
    cabinClass: 'Business',
    includeVisaConcierge: true,
  });
  // Flight: round(300 * 1.35) = 405 * 2 = 810
  // Event: 150 * 2 = 300
  // Hotel: 200 * 3 = 600
  // Visa: 45 * 2 = 90
  assert.equal(total.flightSubtotal, 810);
  assert.equal(total.eventSubtotal, 300);
  assert.equal(total.hotelSubtotal, 600);
  assert.equal(total.visaConciergeFee, 90);
  assert.equal(total.totalUsd, 1800);
});

test('validatePassportAndReadiness enforces 6-month rule and passport format', () => {
  const invalid = validatePassportAndReadiness({
    fullName: 'A',
    passportNumber: '123',
    nationality: 'Ghanaian',
    expiryDate: '2027-02-01',
    travelDate: '2026-12-28',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.passportNumber);
  assert.ok(invalid.errors.expiryDate);
  assert.equal(invalid.clearanceStatus, 'Action Required');

  const valid = validatePassportAndReadiness({
    fullName: 'Kwame Mensah',
    passportNumber: 'A49281812',
    nationality: 'Ghanaian',
    expiryDate: '2029-06-15',
    travelDate: '2026-12-28',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.clearanceStatus, 'Fast-Track Verified');
  assert.ok(valid.daysBeyondTravel > 365);
});

test('mintTicketFromBooking creates a complete ticket with masked passport', () => {
  const event = UPCOMING_EVENTS[0];
  const hotel = COUNTRY_HUBS[0].hotels[0];
  const ticket = mintTicketFromBooking({
    passengerName: 'Ama Boateng',
    passportNumber: 'G7710293',
    passportStatus: 'Fast-Track Verified',
    originCode: 'LOS',
    event,
    hotel,
    nights: 3,
    cabinClass: 'Business',
    totalUsd: 1200,
    includeVisaConcierge: true,
  });

  assert.equal(ticket.destinationCode, 'ACC');
  assert.equal(ticket.originCode, 'LOS');
  assert.equal(ticket.passportNumberMasked, maskPassportNumber('G7710293'));
  assert.equal(ticket.hotelName, hotel.name);
});

test('createMemoryEntry builds a valid community memory item', () => {
  const entry = createMemoryEntry({
    title: 'Sunset Jam',
    eventTitle: 'AfroFuture',
    countryId: 'ghana',
    locationLabel: 'Accra, Ghana',
    creatorName: 'Kofi Mensah',
    caption: 'Amazing energy on the coastline!',
    mediaType: 'video',
    highlightTag: 'Beach Stage',
  });
  assert.equal(entry.creatorHandle, '@kofi.mensah.orbits');
  assert.equal(entry.mediaType, 'video');
  assert.deepEqual(entry.highlights, ['Beach Stage']);
});

test('removeWhiteCutoutBackdrop clears exterior and seeded interior white while preserving artwork', () => {
  // 5x5 RGBA grid: white outer ring, colored 3x3 frame, white center (2,2)
  const w = 5;
  const h = 5;
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      const isFrame = x >= 1 && x <= 3 && y >= 1 && y <= 3 && !(x === 2 && y === 2);
      if (isFrame) {
        data[p] = 40;
        data[p + 1] = 100;
        data[p + 2] = 200;
        data[p + 3] = 255;
      } else {
        data[p] = 255;
        data[p + 1] = 255;
        data[p + 2] = 255;
        data[p + 3] = 255;
      }
    }
  }

  removeWhiteCutoutBackdrop(data, w, h, [[0.5, 0.5]]);

  // Exterior corner (0,0) cleared
  assert.equal(data[3], 0);
  // Seeded interior pocket (2,2) cleared
  assert.equal(data[(2 * w + 2) * 4 + 3], 0);
  // Colored frame pixel (1,1) remains opaque
  assert.equal(data[(1 * w + 1) * 4 + 3], 255);
});
