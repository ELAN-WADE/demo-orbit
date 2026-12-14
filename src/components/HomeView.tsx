import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Compass,
  Film,
  Heart,
  MapPin,
  Plane,
  Search,
  X,
} from 'lucide-react';
import {
  COUNTRY_HUBS,
  UPCOMING_EVENTS,
  type CountryHub,
  type EventMemory,
  type UpcomingEvent,
} from '../data/orbitsData';
import { MediaFallbackImage } from './MediaFallbackImage';
import { CinematicHeroVideo, TypewriterHeading } from './CinematicHeroVideo';
import { MemoryOverlayCard } from './MemoryOverlayCard';

interface HomeViewProps {
  selectedCountryId: string;
  onSelectCountry: (countryId: string) => void;
  memories: EventMemory[];
  pinnedMemoryIds: string[];
  likedMemoryIds: string[];
  onTogglePinMemory: (memoryId: string) => void;
  onToggleLikeMemory: (memoryId: string) => void;
  onOpenMemoriesFeed: (focusMemoryId?: string) => void;
  onSelectMemoryForModal: (memoryId: string) => void;
  onOpenFunFactsPage: (countryId: string) => void;
  onBookEvent: (event: UpcomingEvent) => void;
  onOpenCreateMemory: () => void;
  onOpenTickets: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  selectedCountryId,
  onSelectCountry,
  memories,
  pinnedMemoryIds,
  likedMemoryIds,
  onTogglePinMemory,
  onToggleLikeMemory,
  onOpenMemoriesFeed,
  onSelectMemoryForModal,
  onOpenFunFactsPage,
  onBookEvent,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [factSlideIndex, setFactSlideIndex] = useState(0);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  const activeCountry: CountryHub =
    COUNTRY_HUBS.find((c) => c.id === selectedCountryId) ?? COUNTRY_HUBS[0];

  const featuredEvent: UpcomingEvent =
    UPCOMING_EVENTS.find((e) => e.countryId === activeCountry.id) ?? UPCOMING_EVENTS[0];

  // Collapse instant search panel on outside tap/click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Build dynamic Fun Facts rotation interleaving active country with other African hubs
  const orderedHubs = [
    activeCountry,
    ...COUNTRY_HUBS.filter((c) => c.id !== activeCountry.id),
  ];
  const maxFactsPerHub = Math.max(...orderedHubs.map((h) => h.funFacts.length));
  const dynamicFacts = Array.from({ length: maxFactsPerHub }, (_, roundIdx) =>
    orderedHubs
      .map((hub) => {
        const fact = hub.funFacts[roundIdx];
        if (!fact) return null;
        return {
          ...fact,
          countryId: hub.id,
          countryName: hub.name,
          city: hub.city,
          image: fact.image || hub.image,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
  )
    .flat()
    .slice(0, 8);

  useEffect(() => {
    setFactSlideIndex(0);
  }, [activeCountry.id]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setFactSlideIndex((i) => (i + 1) % dynamicFacts.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [dynamicFacts.length]);

  const activeFact = dynamicFacts[factSlideIndex % dynamicFacts.length];
  const activeFactHub =
    COUNTRY_HUBS.find((c) => c.id === activeFact.countryId) ?? activeCountry;

  const q = searchQuery.trim().toLowerCase();

  const matchingDestinations = COUNTRY_HUBS.filter((hub) => {
    if (!q) return true;
    return (
      hub.name.toLowerCase().includes(q) ||
      hub.city.toLowerCase().includes(q) ||
      hub.tagline.toLowerCase().includes(q)
    );
  });

  const filteredCompactMemories = memories.filter((memory) => {
    if (!q) return true;
    return (
      memory.title.toLowerCase().includes(q) ||
      memory.locationLabel.toLowerCase().includes(q) ||
      memory.eventTitle.toLowerCase().includes(q)
    );
  });

  const matchingEvents = UPCOMING_EVENTS.filter((evt) => {
    if (!q) return true;
    return (
      evt.title.toLowerCase().includes(q) ||
      evt.city.toLowerCase().includes(q) ||
      evt.venue.toLowerCase().includes(q)
    );
  });

  const matchingFacts = COUNTRY_HUBS.flatMap((hub) =>
    hub.funFacts.map((fact) => ({ ...fact, countryId: hub.id, city: hub.city, countryName: hub.name }))
  ).filter((fact) => {
    if (!q) return false;
    return (
      fact.title.toLowerCase().includes(q) ||
      fact.detail.toLowerCase().includes(q) ||
      fact.attraction.toLowerCase().includes(q)
    );
  });

  const baseLikes = 24300;
  const topEventLiked = likedMemoryIds.includes(featuredEvent.id);
  const topLikesLabel = `${((baseLikes + (topEventLiked ? 100 : 0)) / 1000).toFixed(1)}k`;

  const isExpanded = searchExpanded || q.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-6 pb-28 md:pb-16 space-y-8 sm:space-y-10">
      {/* Centered Animated Global Search Bar */}
      <div ref={searchBoxRef} className="relative flex flex-col items-center z-30">
        <div
          className={`w-full mx-auto bg-white rounded-full border transition-all duration-300 ease-out flex items-center gap-2.5 px-4 ${
            isExpanded
              ? 'max-w-2xl h-13 border-[#397A35]/40 shadow-lg ring-4 ring-[#397A35]/10'
              : 'max-w-md h-12 border-[#193B25]/12 shadow-sm hover:border-[#397A35]/30'
          }`}
        >
          <label htmlFor="home-destination-search" className="sr-only">
            Search destinations, events, memories, or fun facts
          </label>
          <Search
            className={`w-4 h-4 shrink-0 transition-colors duration-300 ${
              isExpanded ? 'text-[#397A35]' : 'text-[#193B25]/45'
            }`}
            aria-hidden="true"
          />
          <input
            id="home-destination-search"
            type="search"
            value={searchQuery}
            onFocus={() => setSearchExpanded(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchExpanded(true);
            }}
            placeholder="Search destinations, events, or vlogs..."
            className="w-full bg-transparent text-sm text-[#193B25] placeholder:text-[#193B25]/45 focus:outline-none py-2 min-w-0"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchQuery('')}
              className="w-7 h-7 rounded-full bg-[#F5F7F1] hover:bg-[#EAEFE4] text-[#193B25]/70 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Instant Discovery Panel on Tap / Search (overlay so hero never jumps) */}
        {searchExpanded && (
          <div
            role="region"
            aria-label="Quick discovery results"
            className="absolute top-full left-1/2 -translate-x-1/2 w-full max-w-2xl mt-2 bg-white rounded-2xl border border-[#193B25]/10 shadow-xl p-4 space-y-4 z-40"
          >
            {/* Destination Hubs */}
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#193B25]/50">
                Destinations
              </p>
              <div className="flex flex-wrap gap-2">
                {matchingDestinations.length === 0 ? (
                  <span className="text-xs text-[#193B25]/55">No matching countries</span>
                ) : (
                  matchingDestinations.map((hub) => (
                    <button
                      key={hub.id}
                      type="button"
                      onClick={() => {
                        onSelectCountry(hub.id);
                        setSearchExpanded(false);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                        hub.id === activeCountry.id
                          ? 'bg-[#397A35] text-white'
                          : 'bg-[#F5F7F1] text-[#193B25] hover:bg-[#EAEFE4]'
                      }`}
                    >
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span>
                        {hub.city}, {hub.name}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Upcoming Events & Memories Quick Picks */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#193B25]/10">
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#193B25]/50 flex items-center gap-1">
                  <Plane className="w-3 h-3 text-[#397A35]" />
                  <span>Upcoming Events</span>
                </p>
                {matchingEvents.slice(0, 3).map((evt) => (
                  <button
                    key={evt.id}
                    type="button"
                    onClick={() => {
                      setSearchExpanded(false);
                      onBookEvent(evt);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#F5F7F1] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="text-xs font-medium text-[#193B25] truncate">
                      {evt.title}
                    </span>
                    <span className="text-[11px] font-semibold text-[#397A35] shrink-0">
                      ${evt.flightFromHubUsd + evt.passPriceUsd}
                    </span>
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#193B25]/50 flex items-center gap-1">
                  <Film className="w-3 h-3 text-[#F2A83A]" />
                  <span>Memories &amp; Stories</span>
                </p>
                {filteredCompactMemories.slice(0, 3).map((mem) => (
                  <button
                    key={mem.id}
                    type="button"
                    onClick={() => {
                      setSearchExpanded(false);
                      onSelectMemoryForModal(mem.id);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#F5F7F1] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="text-xs font-medium text-[#193B25] truncate">
                      {mem.title}
                    </span>
                    <span className="text-[11px] text-[#193B25]/55 shrink-0">
                      {mem.durationLabel}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {matchingFacts.length > 0 && (
              <div className="pt-2 border-t border-[#193B25]/10 flex items-center justify-between gap-2">
                <span className="text-xs text-[#193B25]/75 truncate">
                  {matchingFacts.length} cultural fun fact{matchingFacts.length > 1 ? 's' : ''} matched
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchExpanded(false);
                    onOpenFunFactsPage('all');
                  }}
                  className="text-xs font-semibold text-[#397A35] hover:underline flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Read Fun Facts</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Hero Section: Typewriter Heading + Automatic Cinematic Video + Country Stories */}
      <section className="space-y-5 sm:space-y-6">
        <div className="space-y-1.5">
          <TypewriterHeading text="Let's plan your trip" />
          <p className="text-sm sm:text-base text-[#193B25]/75 max-w-2xl leading-relaxed">
            Relive past festivals through community vlogs, explore local fun facts, and bundle flights, stays, and passport clearance in one place.
          </p>
        </div>

        {/* Automatic Cinematic Travel Intro Video (No Cluttering Buttons) */}
        <CinematicHeroVideo selectedCountryId={selectedCountryId} />

        {/* Circular Country Story Avatars */}
        <div
          aria-label="Explore African country hubs"
          className="flex items-center justify-between sm:justify-start gap-2.5 sm:gap-6 overflow-x-auto no-scrollbar py-1 px-0.5 scroll-smooth"
        >
          {COUNTRY_HUBS.map((hub) => {
            const isSelected = hub.id === activeCountry.id;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => onSelectCountry(hub.id)}
                aria-pressed={isSelected}
                className="group flex flex-col items-center gap-1.5 sm:gap-2 shrink-0 cursor-pointer focus-visible:outline-none"
              >
                <div
                  className={`w-[58px] h-[58px] sm:w-[72px] sm:h-[72px] rounded-full p-0.5 transition-transform duration-200 group-hover:scale-105 ${
                    isSelected
                      ? 'ring-2 ring-[#397A35] ring-offset-2 ring-offset-[#F5F7F1]'
                      : 'ring-1 ring-[#193B25]/15'
                  }`}
                >
                  <MediaFallbackImage
                    src={hub.image}
                    alt={`${hub.city}, ${hub.name}`}
                    fallbackTitle={hub.name}
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
                <span
                  className={`text-xs whitespace-nowrap transition-colors ${
                    isSelected ? 'font-semibold text-[#397A35]' : 'font-medium text-[#193B25]/70'
                  }`}
                >
                  {hub.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Compact Event Memories Strip (Full-Bleed Image Overlays + Modal Playback) */}
      <section aria-labelledby="compact-memories-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="compact-memories-heading"
              className="font-display text-xl sm:text-2xl font-bold text-[#193B25]"
            >
              Memories
            </h2>
            <p className="text-xs sm:text-sm text-[#193B25]/65 mt-0.5 truncate">
              Video highlights &amp; trip recaps
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenMemoriesFeed()}
            className="min-h-[40px] px-3.5 sm:px-4 rounded-full bg-[#397A35] hover:bg-[#2F662B] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <span className="sm:hidden">See All</span>
            <span className="hidden sm:inline">Open Memories Feed</span>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        {filteredCompactMemories.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center">
            <p className="text-sm font-medium text-[#193B25]">
              No memories match &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-3 px-4 py-2 rounded-full bg-[#397A35] text-white text-xs font-semibold cursor-pointer"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="flex gap-3.5 sm:gap-4 overflow-x-auto no-scrollbar pb-1 snap-x snap-mandatory scroll-smooth">
            {filteredCompactMemories.map((memory) => (
              <MemoryOverlayCard
                key={memory.id}
                memory={memory}
                isPinned={pinnedMemoryIds.includes(memory.id)}
                isLiked={likedMemoryIds.includes(memory.id)}
                className="w-[224px] sm:w-[235px] shrink-0 snap-start"
                onOpenModal={onSelectMemoryForModal}
                onTogglePin={onTogglePinMemory}
                onToggleLike={onToggleLikeMemory}
              />
            ))}
          </div>
        )}
      </section>

      {/* Main Split: Edge-to-Edge Top Recommendation Bento + Full-Bleed Dynamic Fun Facts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 7 Cols: Top Recommendation Card with Full-Height Edge-to-Edge Left Photo */}
        <div className="lg:col-span-7 flex flex-col space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#193B25]">
              Top Recommendation
            </h2>
            <span className="text-xs text-[#397A35] font-semibold">
              {activeCountry.name} Spotlight
            </span>
          </div>

          <div className="bg-white rounded-2xl overflow-hidden shadow-sm flex-1 grid grid-cols-1 sm:grid-cols-12 items-stretch">
            {/* Full-bleed edge-to-edge image filling the left side with zero padding */}
            <div className="sm:col-span-6 relative min-h-[230px] sm:min-h-[380px] bg-[#193B25]">
              <MediaFallbackImage
                src={featuredEvent.image}
                alt={featuredEvent.title}
                fallbackTitle={featuredEvent.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => onToggleLikeMemory(featuredEvent.id)}
                aria-label={`Like ${featuredEvent.title}`}
                aria-pressed={topEventLiked}
                className="absolute top-3.5 left-3.5 bg-white/95 backdrop-blur-sm text-[#193B25] rounded-full px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer hover:bg-white transition-colors tabular-nums"
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    topEventLiked ? 'fill-[#F2A83A] text-[#F2A83A]' : 'text-[#397A35]'
                  }`}
                />
                <span>{topLikesLabel}</span>
              </button>
            </div>

            {/* Right Column: Weather Card + Mini Map + Title & Booking CTA */}
            <div className="sm:col-span-6 p-4 sm:p-5 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-3 flex-1">
                <div
                  className="rounded-xl p-4 text-white flex flex-col justify-between min-h-[116px]"
                  style={{
                    background: 'linear-gradient(135deg, #397A35 0%, #193B25 100%)',
                  }}
                >
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#F2A83A]">
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span>{featuredEvent.dateLabel}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-3">
                    <div>
                      <p className="text-[11px] text-white/75">Distance</p>
                      <p className="font-display text-xl font-bold tabular-nums">
                        {featuredEvent.distanceKm}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-white/75">{featuredEvent.weatherLabel}</p>
                      <p className="font-display text-xl font-bold tabular-nums">
                        {featuredEvent.tempC}°
                      </p>
                    </div>
                  </div>
                </div>

                {/* Stylized Mini Route Map */}
                <div className="flex-1 min-h-[136px] rounded-xl bg-[#F5F7F1] relative overflow-hidden p-3 flex flex-col justify-between">
                  <svg
                    viewBox="0 0 220 140"
                    className="absolute inset-0 w-full h-full"
                    aria-hidden="true"
                  >
                    <rect width="220" height="140" fill="#EDF2E8" />
                    <path d="M0 35 L220 55 M0 95 L220 75 M65 0 L45 140 M155 0 L175 140" stroke="#FFFFFF" strokeWidth="7" fill="none" />
                    <path d="M120 15 Q165 40 190 120" stroke="#D5E5C8" strokeWidth="26" fill="none" />
                    <path
                      d="M42 106 L82 68 L145 48"
                      stroke="#397A35"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                    <circle cx="42" cy="106" r="8" fill="#397A35" />
                    <circle cx="42" cy="106" r="3" fill="#FFFFFF" />
                    <circle cx="145" cy="48" r="9" fill="#193B25" />
                    <circle cx="145" cy="48" r="4" fill="#F2A83A" />
                  </svg>
                  <div className="relative z-10 self-end bg-white/95 rounded-full px-2.5 py-1 text-[11px] font-medium text-[#193B25] shadow-sm">
                    {featuredEvent.venue}
                  </div>
                  <div className="relative z-10 bg-white/95 rounded-lg px-2.5 py-1 text-[11px] text-[#193B25]/75 self-start shadow-sm">
                    From {activeCountry.airportCode} · {featuredEvent.distanceKm} shuttle
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-bold text-[#193B25] leading-snug line-clamp-2">
                    {featuredEvent.title}
                  </h3>
                  <p className="text-xs text-[#193B25]/65 truncate mt-0.5">
                    {featuredEvent.city} · From ${featuredEvent.passPriceUsd} pass
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onBookEvent(featuredEvent)}
                  aria-label={`Book trip to ${featuredEvent.title}`}
                  className="w-11 h-11 rounded-full bg-[#397A35] hover:bg-[#2F662B] text-white flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer shadow-sm"
                >
                  <ArrowUpRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Full-Bleed Image Fun Facts Card with Overlaid Story Content */}
        <div className="lg:col-span-5 flex flex-col space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#193B25]">
              Fun Facts
            </h2>
            <span className="text-xs font-semibold text-[#397A35]">
              {activeFact.city}, {activeFact.countryName}
            </span>
          </div>

          <article className="relative rounded-2xl overflow-hidden shadow-sm flex-1 min-h-[340px] sm:min-h-[380px] bg-[#193B25] group">
            <button
              type="button"
              onClick={() => onOpenFunFactsPage('all')}
              aria-label={`Explore fun facts: ${activeFact.title} in ${activeFact.city}, ${activeFact.countryName}`}
              className="absolute inset-0 w-full h-full block text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#78B943]"
            >
              {dynamicFacts.map((item, idx) => (
                <img
                  key={item.id}
                  src={item.image}
                  alt={`${item.attraction} in ${item.city}, ${item.countryName}`}
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 group-hover:scale-105 ${
                    idx === factSlideIndex ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              ))}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0D2114]/95 via-[#0D2114]/45 to-black/25"
              />
            </button>

            {/* Top Controls: Story indicator bars + Prev/Next arrows */}
            <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-3 pointer-events-none">
              <div className="flex items-center gap-1 flex-1 pointer-events-auto">
                {dynamicFacts.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`View fact ${idx + 1}: ${item.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setFactSlideIndex(idx);
                    }}
                    className={`h-1 rounded-full transition-all cursor-pointer ${
                      idx === factSlideIndex
                        ? 'flex-1 bg-[#F2A83A]'
                        : 'w-4 bg-white/35 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5 shrink-0 pointer-events-auto">
                <button
                  type="button"
                  aria-label="Previous fun fact"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFactSlideIndex(
                      (i) => (i - 1 + dynamicFacts.length) % dynamicFacts.length
                    );
                  }}
                  className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-sm text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next fun fact"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFactSlideIndex((i) => (i + 1) % dynamicFacts.length);
                  }}
                  className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-sm text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Bottom Overlaid Content Directly on Image */}
            <div className="absolute bottom-5 left-4 right-4 sm:left-5 sm:right-5 z-10 text-white space-y-3 pointer-events-none">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[#F2A83A]">
                  {activeFact.category} · {activeFact.attraction}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug">
                  {activeFact.title}
                </h3>
                <p className="text-xs sm:text-sm text-white/85 leading-relaxed line-clamp-3">
                  {activeFact.detail}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-white/15">
                <span className="text-[11px] text-white/80 truncate">
                  {activeFactHub.city}, {activeFactHub.name} · ~{activeFactHub.processingDays}d entry
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenFunFactsPage('all');
                  }}
                  className="pointer-events-auto min-h-[38px] px-3.5 rounded-full bg-[#397A35] hover:bg-[#2F662B] text-white text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <span>Explore More Fun Facts</span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Upcoming Events & Experiences Strip */}
      <section aria-labelledby="upcoming-events-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2
              id="upcoming-events-heading"
              className="font-display text-xl sm:text-2xl font-bold text-[#193B25]"
            >
              Upcoming Trips &amp; Events
            </h2>
            <p className="text-xs sm:text-sm text-[#193B25]/65 mt-0.5">
              Tap any upcoming tour to bundle flights, hotels, and passport processing
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {matchingEvents.map((evt) => (
            <article
              key={evt.id}
              className="bg-white rounded-2xl p-3.5 shadow-sm hover:shadow-md transition-all active:scale-[0.99] flex items-center gap-4"
            >
              <div className="w-20 h-24 rounded-xl overflow-hidden bg-[#F5F7F1] shrink-0">
                <MediaFallbackImage
                  src={evt.image}
                  alt={evt.title}
                  fallbackTitle={evt.city}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="text-xs text-[#193B25]/60 truncate">
                  {evt.dateLabel} · {evt.city}
                </p>
                <h3 className="font-display text-sm font-bold text-[#193B25] line-clamp-2">
                  {evt.title}
                </h3>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-semibold text-[#193B25] tabular-nums">
                    From ${evt.flightFromHubUsd + evt.passPriceUsd}
                  </span>
                  <button
                    type="button"
                    onClick={() => onBookEvent(evt)}
                    className="px-3.5 py-1.5 rounded-full bg-[#397A35] hover:bg-[#2F662B] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Book Trip
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
