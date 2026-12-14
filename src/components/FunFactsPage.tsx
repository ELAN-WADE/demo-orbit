import React, { useState } from 'react';
import { ArrowLeft, Compass, MapPin, Plane, Search } from 'lucide-react';
import { COUNTRY_HUBS, type FunFact } from '../data/orbitsData';
import { MediaFallbackImage } from './MediaFallbackImage';

interface FunFactsPageProps {
  initialCountryId: string;
  onBackHome: () => void;
  onBookCountry: (countryId: string) => void;
}

interface EnrichedFact extends FunFact {
  countryId: string;
  countryName: string;
  city: string;
  airportCode: string;
  visaSummary: string;
  image: string;
}

export const FunFactsPage: React.FC<FunFactsPageProps> = ({
  initialCountryId,
  onBackHome,
  onBookCountry,
}) => {
  const [selectedCountry, setSelectedCountry] = useState<string>(initialCountryId || 'all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [query, setQuery] = useState('');

  const maxFacts = Math.max(...COUNTRY_HUBS.map((h) => h.funFacts.length));
  const allFacts: EnrichedFact[] = Array.from({ length: maxFacts }, (_, roundIdx) =>
    COUNTRY_HUBS.map((hub) => {
      const fact = hub.funFacts[roundIdx];
      if (!fact) return null;
      return {
        ...fact,
        countryId: hub.id,
        countryName: hub.name,
        city: hub.city,
        airportCode: hub.airportCode,
        visaSummary: hub.visaSummary,
        image: fact.image || hub.image,
      };
    }).filter((item): item is EnrichedFact => item !== null)
  ).flat();

  const categories = ['all', 'Culture', 'Landmark', 'Nature', 'Heritage'] as const;

  const filtered = allFacts.filter((item) => {
    if (selectedCountry !== 'all' && item.countryId !== selectedCountry) return false;
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.detail.toLowerCase().includes(q) ||
      item.attraction.toLowerCase().includes(q) ||
      item.city.toLowerCase().includes(q) ||
      item.countryName.toLowerCase().includes(q)
    );
  });

  const leadFact = filtered[0];
  const remainingFacts = filtered.slice(1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-28 md:pb-16 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-3">
          <button
            type="button"
            onClick={onBackHome}
            className="min-h-[40px] px-3.5 rounded-full bg-white border border-[#193B25]/15 hover:border-[#397A35] text-[#193B25] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <div>
            <h1
              className="font-display font-bold tracking-tight text-[#193B25]"
              style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)', textWrap: 'balance' }}
            >
              African Destinations &amp; Cultural Dispatches
            </h1>
            <p className="text-sm text-[#193B25]/70 max-w-2xl mt-1">
              Explore hidden landmarks, living traditions, and architectural stories across Orbit Africa&apos;s destinations.
            </p>
          </div>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#193B25]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Search fun facts and destinations"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search places, culture, landmarks..."
            className="w-full min-h-[42px] bg-white border border-[#193B25]/12 rounded-full pl-9 pr-4 text-xs sm:text-sm text-[#193B25] placeholder:text-[#193B25]/45 focus:outline-none focus:ring-2 focus:ring-[#397A35]"
          />
        </div>
      </div>

      {/* Country & Category Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-2 border-b border-[#193B25]/10">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedCountry('all')}
            className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              selectedCountry === 'all'
                ? 'bg-[#397A35] text-white'
                : 'bg-white text-[#193B25]/75 hover:text-[#193B25]'
            }`}
          >
            All Countries
          </button>
          {COUNTRY_HUBS.map((hub) => (
            <button
              key={hub.id}
              type="button"
              onClick={() => setSelectedCountry(hub.id)}
              className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                selectedCountry === hub.id
                  ? 'bg-[#397A35] text-white'
                  : 'bg-white text-[#193B25]/75 hover:text-[#193B25]'
              }`}
            >
              {hub.city}, {hub.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#193B25] text-white'
                  : 'text-[#193B25]/70 hover:bg-white'
              }`}
            >
              {cat === 'all' ? 'All Topics' : cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center space-y-3">
          <Compass className="w-8 h-8 text-[#397A35] mx-auto" />
          <p className="font-display text-lg font-bold text-[#193B25]">
            No destination facts match those filters
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCountry('all');
              setSelectedCategory('all');
              setQuery('');
            }}
            className="px-4 py-2 rounded-full bg-[#397A35] text-white text-xs font-semibold cursor-pointer"
          >
            Show All Destinations
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Editorial Lead Story */}
          {leadFact && (
            <article className="bg-white rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-sm">
              <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[340px]">
                <MediaFallbackImage
                  src={leadFact.image}
                  alt={leadFact.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <p className="text-xs font-medium text-[#397A35]">
                    {leadFact.countryName} · {leadFact.category} · {leadFact.readingTime}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#193B25] leading-tight">
                    {leadFact.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[#193B25]/80 leading-relaxed">
                    {leadFact.detail}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#193B25]/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[#193B25]/70 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#F2A83A]" />
                    <span>{leadFact.attraction}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onBookCountry(leadFact.countryId)}
                    className="min-h-[40px] px-4 rounded-full bg-[#397A35] hover:bg-[#2F662B] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plane className="w-3.5 h-3.5" />
                    <span>Book Trip to {leadFact.city}</span>
                  </button>
                </div>
              </div>
            </article>
          )}

          {/* Editorial Blog Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {remainingFacts.map((fact) => (
              <article
                key={fact.id}
                className="bg-white rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="h-48 overflow-hidden bg-[#F5F7F1]">
                    <MediaFallbackImage
                      src={fact.image}
                      alt={fact.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 space-y-2.5">
                    <p className="text-xs text-[#397A35] font-medium">
                      {fact.city}, {fact.countryName} · {fact.category} · {fact.readingTime}
                    </p>
                    <h3 className="font-display text-lg font-bold text-[#193B25] leading-snug">
                      {fact.title}
                    </h3>
                    <p className="text-sm text-[#193B25]/75 leading-relaxed">
                      {fact.detail}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-[#193B25]/[0.07] flex items-center justify-between gap-2">
                  <span className="text-xs text-[#193B25]/60 truncate">
                    {fact.attraction}
                  </span>
                  <button
                    type="button"
                    onClick={() => onBookCountry(fact.countryId)}
                    className="text-xs font-semibold text-[#397A35] hover:text-[#2F662B] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Visit {fact.city} →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
