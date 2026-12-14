import type { BookedTicket, EventMemory, UpcomingEvent, HotelStay } from '../data/orbitsData';
import { ORIGIN_AIRPORTS, IMAGES } from '../data/orbitsData';

export interface MemoryFilterOptions {
  countryId: string | 'all';
  query: string;
  onlyPinned: boolean;
  pinnedIds: string[];
}

export function filterMemories(
  memories: EventMemory[],
  options: MemoryFilterOptions
): EventMemory[] {
  const normalizedQuery = options.query.trim().toLowerCase();

  return memories.filter((memory) => {
    if (options.countryId !== 'all' && memory.countryId !== options.countryId) {
      return false;
    }
    if (options.onlyPinned && !options.pinnedIds.includes(memory.id)) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = [
      memory.title,
      memory.eventTitle,
      memory.locationLabel,
      memory.caption,
      memory.creatorName,
      ...memory.highlights,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function toggleIdInList(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

export interface NewMemoryInput {
  title: string;
  eventTitle: string;
  countryId: string;
  locationLabel: string;
  creatorName: string;
  caption: string;
  mediaType: 'video' | 'photo';
  highlightTag: string;
  image?: string;
}

export function createMemoryEntry(input: NewMemoryInput): EventMemory {
  const cleanTitle = input.title.trim();
  const cleanCaption = input.caption.trim();
  const handle = `@${input.creatorName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '') || 'explorer'}.orbits`;

  const fallbackImage =
    input.countryId === 'tanzania'
      ? IMAGES.zanzibar
      : input.countryId === 'kenya'
        ? IMAGES.kenya
        : input.countryId === 'morocco'
          ? IMAGES.marrakech
          : input.countryId === 'rwanda'
            ? IMAGES.kigali
            : IMAGES.accra;

  return {
    id: `mem-${Date.now()}`,
    title: cleanTitle,
    eventTitle: input.eventTitle.trim() || 'Orbits Community Trip',
    countryId: input.countryId,
    locationLabel: input.locationLabel.trim() || 'Accra, Ghana',
    creatorName: input.creatorName.trim() || 'Orbits Traveler',
    creatorHandle: handle,
    dateLabel: 'Just now',
    mediaType: input.mediaType,
    durationLabel: input.mediaType === 'video' ? '0:42 vlog' : '1 photo',
    image: input.image || fallbackImage,
    caption: cleanCaption,
    highlights: input.highlightTag.trim() ? [input.highlightTag.trim()] : ['Community pin'],
    likesCount: 1,
    attendeesLabel: 'Community post',
    comments: [],
  };
}

export interface TripPriceInput {
  flightBaseUsd: number;
  eventPassUsd: number;
  hotelNightlyUsd: number;
  nights: number;
  travelers: number;
  cabinClass: 'Economy' | 'Business' | 'Orbits First';
  includeVisaConcierge: boolean;
}

export interface TripPriceBreakdown {
  flightSubtotal: number;
  eventSubtotal: number;
  hotelSubtotal: number;
  visaConciergeFee: number;
  totalUsd: number;
}

export function calculateTripTotal(input: TripPriceInput): TripPriceBreakdown {
  const safeNights = Math.max(1, Math.floor(input.nights));
  const safeTravelers = Math.max(1, Math.floor(input.travelers));
  const cabinMultiplier =
    input.cabinClass === 'Orbits First' ? 1.8 : input.cabinClass === 'Business' ? 1.35 : 1;

  const flightSubtotal = Math.round(input.flightBaseUsd * cabinMultiplier) * safeTravelers;
  const eventSubtotal = input.eventPassUsd * safeTravelers;
  const hotelSubtotal = input.hotelNightlyUsd * safeNights;
  const visaConciergeFee = input.includeVisaConcierge ? 45 * safeTravelers : 0;

  return {
    flightSubtotal,
    eventSubtotal,
    hotelSubtotal,
    visaConciergeFee,
    totalUsd: flightSubtotal + eventSubtotal + hotelSubtotal + visaConciergeFee,
  };
}

export interface PassportValidationInput {
  fullName: string;
  passportNumber: string;
  nationality: string;
  expiryDate: string;
  travelDate: string;
}

export interface PassportValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof PassportValidationInput, string>>;
  daysBeyondTravel: number;
  clearanceStatus: 'Cleared' | 'Fast-Track Verified' | 'Action Required';
}

export function validatePassportAndReadiness(
  input: PassportValidationInput
): PassportValidationResult {
  const errors: Partial<Record<keyof PassportValidationInput, string>> = {};

  if (input.fullName.trim().length < 2) {
    errors.fullName = 'Enter passenger full legal name as shown on passport.';
  }

  const normalizedPassport = input.passportNumber.trim().toUpperCase();
  if (!/^[A-Z0-9]{6,10}$/.test(normalizedPassport)) {
    errors.passportNumber = 'Passport number must be 6–10 letters or digits.';
  }

  if (input.nationality.trim().length < 2) {
    errors.nationality = 'Specify issuing nationality.';
  }

  const expiryMs = Date.parse(input.expiryDate);
  const travelMs = Date.parse(input.travelDate);

  let daysBeyondTravel = 0;
  if (Number.isNaN(expiryMs)) {
    errors.expiryDate = 'Select a valid passport expiration date.';
  } else if (!Number.isNaN(travelMs)) {
    daysBeyondTravel = Math.floor((expiryMs - travelMs) / (1000 * 60 * 60 * 24));
    if (daysBeyondTravel < 180) {
      errors.expiryDate =
        'International entry requires at least 6 months (180 days) passport validity beyond departure.';
    }
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    errors,
    daysBeyondTravel,
    clearanceStatus: valid ? (daysBeyondTravel >= 365 ? 'Fast-Track Verified' : 'Cleared') : 'Action Required',
  };
}

export interface MintTicketInput {
  passengerName: string;
  passportNumber: string;
  passportStatus: 'Cleared' | 'Fast-Track Verified';
  originCode: string;
  event: UpcomingEvent;
  hotel: HotelStay;
  nights: number;
  cabinClass: 'Economy' | 'Business' | 'Orbits First';
  totalUsd: number;
  includeVisaConcierge: boolean;
}

export function maskPassportNumber(raw: string): string {
  const clean = raw.trim().toUpperCase();
  if (clean.length <= 4) {
    return '••••';
  }
  return `${clean.slice(0, 3)}•••${clean.slice(-3)}`;
}

export function mintTicketFromBooking(input: MintTicketInput): BookedTicket {
  const origin =
    ORIGIN_AIRPORTS.find((a) => a.code === input.originCode) ?? ORIGIN_AIRPORTS[0];
  const randomDigits = Math.floor(1000 + Math.random() * 8999);
  const bookingRef = `ORB-${input.event.airportCode}-${randomDigits}`;

  return {
    id: `tkt-${Date.now()}`,
    bookingRef,
    passengerName: input.passengerName.trim(),
    eventTitle: input.event.title,
    countryId: input.event.countryId,
    originCity: origin.city,
    originCode: origin.code,
    originTerminal: origin.terminal,
    destinationCity: input.event.city.split(',')[0].trim(),
    destinationCode: input.event.airportCode,
    destinationTerminal: 'Intl Arrivals',
    layoverCode: input.event.layoverCode,
    layoverDuration: input.event.layoverDuration,
    departureTime: '10:30 AM',
    arrivalTime: '3:50 PM',
    departureDate: input.event.dateLabel.replace(', 2026', '').replace(', 2027', ''),
    arrivalDate: input.event.dateLabel.replace(', 2026', '').replace(', 2027', ''),
    flightDuration: input.event.flightDuration,
    flightNumber: `OA ${Math.floor(210 + (randomDigits % 700))}`,
    gate: `${10 + (randomDigits % 24)}B`,
    seat: input.cabinClass === 'Orbits First' ? '02A' : input.cabinClass === 'Business' ? '08C' : '24F',
    cabinClass: input.cabinClass,
    hotelName: input.hotel.name,
    hotelNights: input.nights,
    passportStatus: input.passportStatus,
    passportNumberMasked: maskPassportNumber(input.passportNumber),
    includedItems: input.includeVisaConcierge
      ? 'Checked baggage · e-Visa concierge · Hotel transfer'
      : 'Checked baggage · Event pass · Hotel check-in',
    totalUsd: input.totalUsd,
    progressPercent: 18,
    timeLeftLabel: input.event.flightDuration,
    statusLabel: 'Pass issued & cleared',
    heroImage: input.event.image,
    barcodeSerial: `ORB-${input.event.airportCode}-${randomDigits}-PASS`,
  };
}
