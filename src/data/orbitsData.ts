export interface FunFact {
  id: string;
  title: string;
  detail: string;
  category: 'Culture' | 'Landmark' | 'Nature' | 'Heritage';
  attraction: string;
  readingTime: string;
  image?: string;
}

export interface HotelStay {
  id: string;
  name: string;
  neighborhood: string;
  nightlyRateUsd: number;
  rating: number;
  perks: string;
}

export interface UpcomingEvent {
  id: string;
  title: string;
  countryId: string;
  city: string;
  dateLabel: string;
  isoDate: string;
  venue: string;
  passPriceUsd: number;
  flightFromHubUsd: number;
  airportCode: string;
  layoverCode: string;
  flightDuration: string;
  layoverDuration: string;
  distanceKm: string;
  weatherLabel: string;
  tempC: number;
  image: string;
  recapHook: string;
}

export interface CountryHub {
  id: string;
  name: string;
  city: string;
  airportCode: string;
  flagCode: string;
  tagline: string;
  visaSummary: string;
  processingDays: number;
  image: string;
  funFacts: FunFact[];
  hotels: HotelStay[];
}

export interface MemoryComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface EventMemory {
  id: string;
  title: string;
  eventTitle: string;
  countryId: string;
  locationLabel: string;
  creatorName: string;
  creatorHandle: string;
  dateLabel: string;
  mediaType: 'video' | 'photo';
  durationLabel: string;
  image: string;
  caption: string;
  highlights: string[];
  likesCount: number;
  comments: MemoryComment[];
  attendeesLabel: string;
}

export interface BookedTicket {
  id: string;
  bookingRef: string;
  passengerName: string;
  eventTitle: string;
  countryId: string;
  originCity: string;
  originCode: string;
  originTerminal: string;
  destinationCity: string;
  destinationCode: string;
  destinationTerminal: string;
  layoverCode: string;
  layoverDuration: string;
  departureTime: string;
  arrivalTime: string;
  departureDate: string;
  arrivalDate: string;
  flightDuration: string;
  flightNumber: string;
  gate: string;
  seat: string;
  cabinClass: 'Economy' | 'Business' | 'Orbits First';
  hotelName: string;
  hotelNights: number;
  passportStatus: 'Cleared' | 'Fast-Track Verified';
  passportNumberMasked: string;
  includedItems: string;
  totalUsd: number;
  progressPercent: number;
  timeLeftLabel: string;
  statusLabel: string;
  heroImage: string;
  barcodeSerial: string;
  reviewNote?: string;
}

export const IMAGES = {
  accra: '/src/assets/images/hero_accra_afrofuture_1797274456977.jpg',
  zanzibar: '/src/assets/images/dest_zanzibar_dhow_1797274457252.jpg',
  kenya: '/src/assets/images/dest_kenya_safari_1797274457507.jpg',
  marrakech: '/src/assets/images/dest_marrakech_atlas_1797274455142.jpg',
  kigali: '/src/assets/images/dest_kigali_canopy_1797274455918.jpg',
  airplane: '/src/assets/images/flight_airplane_clouds_1797274455839.jpg',
} as const;

export const ORIGIN_AIRPORTS = [
  { code: 'LOS', city: 'Lagos', terminal: 'MMIA T2' },
  { code: 'ABJ', city: 'Abidjan', terminal: 'FHB T1' },
  { code: 'JNB', city: 'Johannesburg', terminal: 'ORT T1' },
  { code: 'LHR', city: 'London', terminal: 'LHR T5' },
  { code: 'JFK', city: 'New York', terminal: 'JFK T4' },
] as const;

export const COUNTRY_HUBS: CountryHub[] = [
  {
    id: 'ghana',
    name: 'Ghana',
    city: 'Accra',
    airportCode: 'ACC',
    flagCode: 'GH',
    tagline: 'Detty December, Atlantic beaches & highlife nights',
    visaSummary: 'ECOWAS visa-free · International e-Visa in 48h via Orbits Desk',
    processingDays: 2,
    image: IMAGES.accra,
    funFacts: [
      {
        id: 'gh-1',
        title: 'Home to the Prime Meridian',
        detail: 'Tema, just 25 km east of Accra, sits at 0° longitude — making Ghana one of the closest landmasses to the geographical center of the Earth.',
        category: 'Landmark',
        attraction: 'Tema Prime Meridian & Jamestown',
        readingTime: '2 min read',
        image: IMAGES.accra,
      },
      {
        id: 'gh-2',
        title: 'Kente Patterns Carry Proverbs',
        detail: 'Every traditional Bonwire Kente strip woven by hand encodes a specific historical story, moral proverb, or royal lineage.',
        category: 'Culture',
        attraction: 'Bonwire Weaving Village & Makola',
        readingTime: '3 min read',
        image: IMAGES.accra,
      },
      {
        id: 'gh-3',
        title: 'Independence Arch Sunrise Tradition',
        detail: 'December festival travelers gather along Black Star Square at dawn after beach concerts for fresh coconut and ocean breezes.',
        category: 'Heritage',
        attraction: 'Black Star Square & Labadi Beach',
        readingTime: '2 min read',
        image: IMAGES.accra,
      },
    ],
    hotels: [
      {
        id: 'gh-h1',
        name: 'Kempinski Gold Coast City',
        neighborhood: 'Ridge, Accra',
        nightlyRateUsd: 260,
        rating: 4.9,
        perks: 'Airport shuttle · Pool deck · Breakfast included',
      },
      {
        id: 'gh-h2',
        name: 'Labadi Beach Terrace Suites',
        neighborhood: 'Labadi Coast',
        nightlyRateUsd: 175,
        rating: 4.7,
        perks: 'Private oceanfront access · Festival transfer',
      },
    ],
  },
  {
    id: 'tanzania',
    name: 'Tanzania',
    city: 'Zanzibar',
    airportCode: 'ZNZ',
    flagCode: 'TZ',
    tagline: 'Stone Town dhows, spice markets & reef sound sessions',
    visaSummary: 'e-Visa & Zanzibar Travel Insurance processed in 72h',
    processingDays: 3,
    image: IMAGES.zanzibar,
    funFacts: [
      {
        id: 'tz-1',
        title: 'Carved Doors Predate the Houses',
        detail: 'In Stone Town, families traditionally commissioned hand-carved teak and mahogany doors first, then built the coral-stone home around them.',
        category: 'Heritage',
        attraction: 'Stone Town Old Quarter',
        readingTime: '3 min read',
        image: IMAGES.zanzibar,
      },
      {
        id: 'tz-2',
        title: 'Swahili Spice Archipelago',
        detail: 'Zanzibar earned the name Spice Island from centuries-old clove, nutmeg, and cardamom groves that still perfume evening breezes.',
        category: 'Nature',
        attraction: 'Kizimbani Spice Farms',
        readingTime: '2 min read',
        image: IMAGES.zanzibar,
      },
      {
        id: 'tz-3',
        title: 'Dhow Sailing by Monsoon Winds',
        detail: 'Hand-built wooden dhows rely on seasonal Kaskazi and Kusi Indian Ocean trade winds that shift direction twice every year.',
        category: 'Culture',
        attraction: 'Forodhani Harbour & Kendwa Reef',
        readingTime: '3 min read',
        image: IMAGES.zanzibar,
      },
    ],
    hotels: [
      {
        id: 'tz-h1',
        name: 'Emerson Spice Rooftop House',
        neighborhood: 'Stone Town',
        nightlyRateUsd: 195,
        rating: 4.8,
        perks: 'Sunset rooftop tea · Historic coral suites',
      },
      {
        id: 'tz-h2',
        name: 'Nungwi Coral Cove Resort',
        neighborhood: 'North Reef, Zanzibar',
        nightlyRateUsd: 230,
        rating: 4.9,
        perks: 'Private dhow boarding · Snorkel gear included',
      },
    ],
  },
  {
    id: 'kenya',
    name: 'Kenya',
    city: 'Nairobi',
    airportCode: 'NBO',
    flagCode: 'KE',
    tagline: 'Savannah skyline sunrises, Kilifi rhythms & night markets',
    visaSummary: 'Kenya eTA clearance verified directly before departure',
    processingDays: 2,
    image: IMAGES.kenya,
    funFacts: [
      {
        id: 'ke-1',
        title: 'The Only Capital With a Safari Park',
        detail: 'Nairobi National Park sits just 15 minutes from glass skyscrapers, where giraffes silhouette directly against the downtown skyline.',
        category: 'Nature',
        attraction: 'Nairobi National Park & Langata',
        readingTime: '2 min read',
        image: IMAGES.kenya,
      },
      {
        id: 'ke-2',
        title: 'Matatu Moving Art Galleries',
        detail: 'Nairobi’s custom minibuses feature hand-airbrushed murals, sound systems, and playful typography curated by local visual artists.',
        category: 'Culture',
        attraction: 'Westlands & CBD Street Art',
        readingTime: '3 min read',
        image: IMAGES.kenya,
      },
      {
        id: 'ke-3',
        title: 'Equatorial 12-Hour Daylight',
        detail: 'Sitting almost directly on the Equator, Kenya enjoys consistent sunrise around 6:30 AM and golden sunset at 6:45 PM all year.',
        category: 'Landmark',
        attraction: 'Rift Valley Viewpoint & Karura',
        readingTime: '2 min read',
        image: IMAGES.kenya,
      },
    ],
    hotels: [
      {
        id: 'ke-h1',
        name: 'Tribe Design Hotel',
        neighborhood: 'Gigiri, Nairobi',
        nightlyRateUsd: 215,
        rating: 4.8,
        perks: 'Contemporary African art collection · Spa access',
      },
      {
        id: 'ke-h2',
        name: 'Savannah Edge Tented Camp',
        neighborhood: 'Langata Reserve',
        nightlyRateUsd: 245,
        rating: 4.9,
        perks: 'Dawn game drive · Fireside dinner',
      },
    ],
  },
  {
    id: 'morocco',
    name: 'Morocco',
    city: 'Marrakech',
    airportCode: 'RAK',
    flagCode: 'MA',
    tagline: 'Atlas Mountain dusk sessions, courtyard riads & desert vinyl',
    visaSummary: 'e-Visa & fast-track customs manifest handled by Orbits Desk',
    processingDays: 3,
    image: IMAGES.marrakech,
    funFacts: [
      {
        id: 'ma-1',
        title: 'The Ochre City Palette',
        detail: 'Marrakech’s warm terracotta walls come from sun-baked red clay sourced from the foothills of the High Atlas Mountains.',
        category: 'Landmark',
        attraction: 'Koutoubia & Old Medina Ramparts',
        readingTime: '2 min read',
        image: IMAGES.marrakech,
      },
      {
        id: 'ma-2',
        title: 'Riads Are Designed Inward',
        detail: 'Traditional Moroccan homes turn modest street doors into lush orange-tree courtyards built to cool rooms naturally.',
        category: 'Heritage',
        attraction: 'Historic Medina Riads',
        readingTime: '3 min read',
        image: IMAGES.marrakech,
      },
      {
        id: 'ma-3',
        title: 'Snow Peaks Above Desert Palms',
        detail: 'Between December and April, visitors sip mint tea beneath palm fronds while looking straight at snow-dusted Atlas peaks.',
        category: 'Nature',
        attraction: 'Palmeraie & High Atlas Foothills',
        readingTime: '2 min read',
        image: IMAGES.marrakech,
      },
    ],
    hotels: [
      {
        id: 'ma-h1',
        name: 'Riad El Fenn Courtyard',
        neighborhood: 'Medina Quarter',
        nightlyRateUsd: 255,
        rating: 4.9,
        perks: 'Rooftop Atlas view · Hammam & breakfast',
      },
      {
        id: 'ma-h2',
        name: 'Palmeraie Terra Pavilion',
        neighborhood: 'Palmeraie',
        nightlyRateUsd: 190,
        rating: 4.7,
        perks: 'Acoustic lounge · Evening shuttle to Medina',
      },
    ],
  },
  {
    id: 'rwanda',
    name: 'Rwanda',
    city: 'Kigali',
    airportCode: 'KGL',
    flagCode: 'RW',
    tagline: 'Emerald canopy festivals, specialty coffee & mountain trails',
    visaSummary: 'Visa on arrival / AU-Commonwealth seamless waiver verified',
    processingDays: 1,
    image: IMAGES.kigali,
    funFacts: [
      {
        id: 'rw-1',
        title: 'Car-Free Wellness Sundays',
        detail: 'Twice a month, major Kigali boulevards close to cars so communities can walk, cycle, and host pop-up music sessions.',
        category: 'Culture',
        attraction: 'Kiyovu & Nyamirambo Boulevards',
        readingTime: '2 min read',
        image: IMAGES.kigali,
      },
      {
        id: 'rw-2',
        title: 'Land of a Thousand Hills',
        detail: 'Kigali sits across misty emerald ridges at 1,567 meters elevation, giving it crisp mountain evenings even in the tropics.',
        category: 'Nature',
        attraction: 'Mount Kigali Ridge & Canopy',
        readingTime: '2 min read',
        image: IMAGES.kigali,
      },
      {
        id: 'rw-3',
        title: 'Zero Single-Use Plastic Pioneers',
        detail: 'Rwanda banned non-biodegradable plastic bags in 2008, making Kigali one of the cleanest capitals in the world.',
        category: 'Heritage',
        attraction: 'Kigali Eco Parks & Roasteries',
        readingTime: '3 min read',
        image: IMAGES.kigali,
      },
    ],
    hotels: [
      {
        id: 'rw-h1',
        name: 'The Retreat Eco Sanctuary',
        neighborhood: 'Kiyovu Ridge, Kigali',
        nightlyRateUsd: 270,
        rating: 4.9,
        perks: 'Solar-heated saltwater pool · Farm-to-table dining',
      },
      {
        id: 'rw-h2',
        name: 'Nyamirambo Timber Loft',
        neighborhood: 'Nyamirambo Hills',
        nightlyRateUsd: 145,
        rating: 4.8,
        perks: 'Guided coffee cupping · Valley terrace',
      },
    ],
  },
];

export const UPCOMING_EVENTS: UpcomingEvent[] = [
  {
    id: 'evt-accra-afrofuture',
    title: 'AfroFuture & Labadi Coastal Sound',
    countryId: 'ghana',
    city: 'Accra, Ghana',
    dateLabel: 'Dec 28, 2026',
    isoDate: '2026-12-28',
    venue: 'El Wak & Labadi Shore',
    passPriceUsd: 165,
    flightFromHubUsd: 290,
    airportCode: 'ACC',
    layoverCode: 'ABJ',
    flightDuration: '1h 35m',
    layoverDuration: '45m',
    distanceKm: '2.1Km',
    weatherLabel: 'Sunny',
    tempC: 28,
    image: IMAGES.accra,
    recapHook: '24.3k travelers pinned last year’s golden-hour mainstage.',
  },
  {
    id: 'evt-zanzibar-dhow',
    title: 'Zanzibar Full Moon Dhow & Reef Week',
    countryId: 'tanzania',
    city: 'Zanzibar, Tanzania',
    dateLabel: 'Jan 16, 2027',
    isoDate: '2027-01-16',
    venue: 'Stone Town Harbour & Kendwa',
    passPriceUsd: 195,
    flightFromHubUsd: 460,
    airportCode: 'ZNZ',
    layoverCode: 'NBO',
    flightDuration: '5h 20m',
    layoverDuration: '1h 15m',
    distanceKm: '3.4Km',
    weatherLabel: 'Breezy',
    tempC: 29,
    image: IMAGES.zanzibar,
    recapHook: 'Sunset sail flotilla with acoustic sets on the Indian Ocean.',
  },
  {
    id: 'evt-kenya-rift',
    title: 'Nairobi Dawn Safari & Rhythm Summit',
    countryId: 'kenya',
    city: 'Nairobi, Kenya',
    dateLabel: 'Feb 06, 2027',
    isoDate: '2027-02-06',
    venue: 'Langata Reserve & Alchemist Yard',
    passPriceUsd: 180,
    flightFromHubUsd: 420,
    airportCode: 'NBO',
    layoverCode: 'ADD',
    flightDuration: '5h 10m',
    layoverDuration: '1h 30m',
    distanceKm: '4.8Km',
    weatherLabel: 'Clear',
    tempC: 25,
    image: IMAGES.kenya,
    recapHook: 'Morning giraffe drives followed by rooftop vinyl sets.',
  },
  {
    id: 'evt-marrakech-atlas',
    title: 'Marrakech Atlas Dusk Sessions',
    countryId: 'morocco',
    city: 'Marrakech, Morocco',
    dateLabel: 'Mar 12, 2027',
    isoDate: '2027-03-12',
    venue: 'Palmeraie & Medina Rooftops',
    passPriceUsd: 210,
    flightFromHubUsd: 495,
    airportCode: 'RAK',
    layoverCode: 'CMN',
    flightDuration: '5h 45m',
    layoverDuration: '1h 05m',
    distanceKm: '1.8Km',
    weatherLabel: 'Golden',
    tempC: 24,
    image: IMAGES.marrakech,
    recapHook: 'Lantern-lit courtyard dinners beneath snow-capped Atlas peaks.',
  },
  {
    id: 'evt-kigali-canopy',
    title: 'Kigali Canopy Design & Music Week',
    countryId: 'rwanda',
    city: 'Kigali, Rwanda',
    dateLabel: 'Apr 03, 2027',
    isoDate: '2027-04-03',
    venue: 'Kiyovu Ridge & Convention Dome',
    passPriceUsd: 155,
    flightFromHubUsd: 380,
    airportCode: 'KGL',
    layoverCode: 'EBB',
    flightDuration: '4h 15m',
    layoverDuration: '55m',
    distanceKm: '2.6Km',
    weatherLabel: 'Crisp',
    tempC: 23,
    image: IMAGES.kigali,
    recapHook: 'Coffee origin tastings, mountain walks, and live electronic ensembles.',
  },
];

export const INITIAL_MEMORIES: EventMemory[] = [
  {
    id: 'mem-1',
    title: 'Golden Hour at Labadi Pavilion',
    eventTitle: 'AfroFuture Accra ’25',
    countryId: 'ghana',
    locationLabel: 'Accra, Ghana',
    creatorName: 'Ama Boateng',
    creatorHandle: '@ama.orbits',
    dateLabel: 'Dec 29, 2025',
    mediaType: 'video',
    durationLabel: '0:48 vlog',
    image: IMAGES.accra,
    caption: 'Arrived straight from Kotoka Airport to palm shadows and brass horns right next to the Atlantic surf. Nobody sat down for four hours.',
    highlights: ['Live percussion intro', 'Atlantic sunset stage', 'Airport-to-beach shuttle'],
    likesCount: 2430,
    attendeesLabel: '18.4k there',
    comments: [
      { id: 'c1', author: 'Tunde A.', text: 'That sunset transition when the brass section came in was unreal.', createdAt: '2h ago' },
      { id: 'c2', author: 'Zainab K.', text: 'Booked my return flight for December already.', createdAt: '5h ago' },
    ],
  },
  {
    id: 'mem-2',
    title: 'Sailing the Zanzibar Dhow Flotilla',
    eventTitle: 'Zanzibar Dhow & Reef Week',
    countryId: 'tanzania',
    locationLabel: 'Stone Town, Zanzibar',
    creatorName: 'Idris Mushi',
    creatorHandle: '@idris.coast',
    dateLabel: 'Jan 18, 2026',
    mediaType: 'video',
    durationLabel: '1:12 reel',
    image: IMAGES.zanzibar,
    caption: 'Twelve wooden dhows anchored off Stone Town with acoustic oud and coastal percussion drifting across turquoise water at dusk.',
    highlights: ['Stone Town harbour departure', 'Sandbank dinner', 'Moonrise dhow race'],
    likesCount: 1890,
    attendeesLabel: '6.2k there',
    comments: [
      { id: 'c3', author: 'Nadia M.', text: 'Orbits handled our Zanzibar e-Visa in two days before this sail!', createdAt: '1d ago' },
    ],
  },
  {
    id: 'mem-3',
    title: 'Dawn Giraffes & Skyline Beats',
    eventTitle: 'Nairobi Rhythm Summit',
    countryId: 'kenya',
    locationLabel: 'Nairobi, Kenya',
    creatorName: 'Wanjiku Njoroge',
    creatorHandle: '@wanjiku.nbo',
    dateLabel: 'Feb 08, 2026',
    mediaType: 'photo',
    durationLabel: '6 photos',
    image: IMAGES.kenya,
    caption: 'Started at 6:15 AM watching giraffes cross acacia grasslands with the Nairobi skyline glowing orange, then straight to Westlands for brunch.',
    highlights: ['6:15 AM park entry', 'Skyline horizon frame', 'Roastery vinyl swap'],
    likesCount: 1540,
    attendeesLabel: '9.1k there',
    comments: [],
  },
  {
    id: 'mem-4',
    title: 'Mint Tea & Atlas Dusk Echoes',
    eventTitle: 'Marrakech Atlas Sessions',
    countryId: 'morocco',
    locationLabel: 'Marrakech, Morocco',
    creatorName: 'Youssef Benali',
    creatorHandle: '@youssef.atlas',
    dateLabel: 'Mar 14, 2026',
    mediaType: 'video',
    durationLabel: '0:56 vlog',
    image: IMAGES.marrakech,
    caption: 'Terracotta rooftops lit by brass lanterns while snow on the High Atlas turned violet. Our riad crew ended up jamming until midnight.',
    highlights: ['Medina rooftop lantern walk', 'Atlas twilight view', 'Gnawa fusion set'],
    likesCount: 2110,
    attendeesLabel: '7.5k there',
    comments: [],
  },
  {
    id: 'mem-5',
    title: 'Misty Morning Over Kigali Ridges',
    eventTitle: 'Kigali Canopy Week',
    countryId: 'rwanda',
    locationLabel: 'Kigali, Rwanda',
    creatorName: 'Claudine Uwase',
    creatorHandle: '@claudine.kgl',
    dateLabel: 'Apr 05, 2026',
    mediaType: 'photo',
    durationLabel: '4 photos',
    image: IMAGES.kigali,
    caption: 'Fresh Rwandan bourbon pour-over on a stone balcony above the valley mist before the afternoon gallery walks in Kiyovu.',
    highlights: ['Single-origin coffee cupping', 'Car-free boulevard walk', 'Canopy acoustic night'],
    likesCount: 1325,
    attendeesLabel: '4.8k there',
    comments: [],
  },
];

export const INITIAL_TICKETS: BookedTicket[] = [
  {
    id: 'tkt-demo-1',
    bookingRef: 'ORB-ACC-8842',
    passengerName: 'Kwame Mensah',
    eventTitle: 'AfroFuture & Labadi Coastal Sound',
    countryId: 'ghana',
    originCity: 'Lagos',
    originCode: 'LOS',
    originTerminal: 'MMIA T2',
    destinationCity: 'Accra',
    destinationCode: 'ACC',
    destinationTerminal: 'Kotoka T3',
    layoverCode: 'ABJ',
    layoverDuration: '45m',
    departureTime: '2:45 PM',
    arrivalTime: '4:20 PM',
    departureDate: 'Dec 27',
    arrivalDate: 'Dec 27',
    flightDuration: '1h 35m',
    flightNumber: 'OA 402',
    gate: '14A',
    seat: '12A',
    cabinClass: 'Business',
    hotelName: 'Labadi Beach Terrace Suites',
    hotelNights: 4,
    passportStatus: 'Fast-Track Verified',
    passportNumberMasked: 'A49•••812',
    includedItems: 'Checked baggage · Lounge · Beach transfer',
    totalUsd: 1155,
    progressPercent: 68,
    timeLeftLabel: '0h 32m',
    statusLabel: 'Flight in progress',
    heroImage: IMAGES.accra,
    barcodeSerial: 'ORB-2026-ACC-4021-998',
  },
  {
    id: 'tkt-demo-2',
    bookingRef: 'ORB-ZNZ-5519',
    passengerName: 'Kwame Mensah',
    eventTitle: 'Zanzibar Full Moon Dhow & Reef Week',
    countryId: 'tanzania',
    originCity: 'Lagos',
    originCode: 'LOS',
    originTerminal: 'MMIA T2',
    destinationCity: 'Zanzibar',
    destinationCode: 'ZNZ',
    destinationTerminal: 'Abeid Karume T3',
    layoverCode: 'NBO',
    layoverDuration: '1h 15m',
    departureTime: '7:45 PM',
    arrivalTime: '5:10 AM',
    departureDate: 'Jan 15',
    arrivalDate: 'Jan 16',
    flightDuration: '5h 20m',
    flightNumber: 'OA 718',
    gate: '32A',
    seat: '21A',
    cabinClass: 'Business',
    hotelName: 'Emerson Spice Rooftop House',
    hotelNights: 3,
    passportStatus: 'Cleared',
    passportNumberMasked: 'A49•••812',
    includedItems: 'Checked baggage · e-Visa pack · Dhow transfer',
    totalUsd: 1240,
    progressPercent: 54,
    timeLeftLabel: '2h 25m',
    statusLabel: 'Boarding ready',
    heroImage: IMAGES.zanzibar,
    barcodeSerial: 'ORB-2027-ZNZ-7184-301',
  },
];
