import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  FileCheck2,
  Plane,
  ShieldCheck,
} from 'lucide-react';
import {
  COUNTRY_HUBS,
  ORIGIN_AIRPORTS,
  UPCOMING_EVENTS,
  type BookedTicket,
  type UpcomingEvent,
} from '../data/orbitsData';
import {
  calculateTripTotal,
  mintTicketFromBooking,
  validatePassportAndReadiness,
} from '../utils/travelLogic';
import { MediaFallbackImage } from './MediaFallbackImage';

interface BookingFlowViewProps {
  initialEventId: string;
  onBackHome: () => void;
  onTicketBooked: (ticket: BookedTicket) => void;
}

export const BookingFlowView: React.FC<BookingFlowViewProps> = ({
  initialEventId,
  onBackHome,
  onTicketBooked,
}) => {
  const [selectedEventId, setSelectedEventId] = useState(initialEventId);
  const selectedEvent: UpcomingEvent =
    UPCOMING_EVENTS.find((e) => e.id === selectedEventId) ?? UPCOMING_EVENTS[0];
  const selectedCountry =
    COUNTRY_HUBS.find((c) => c.id === selectedEvent.countryId) ?? COUNTRY_HUBS[0];

  const [originCode, setOriginCode] = useState<string>('LOS');
  const [cabinClass, setCabinClass] = useState<'Economy' | 'Business' | 'Orbits First'>('Business');
  const [travelers, setTravelers] = useState<number>(1);
  const [selectedHotelId, setSelectedHotelId] = useState<string>(selectedCountry.hotels[0].id);
  const [nights, setNights] = useState<number>(4);

  const [fullName, setFullName] = useState('Kwame Mensah');
  const [passportNumber, setPassportNumber] = useState('A49281812');
  const [nationality, setNationality] = useState('Ghanaian');
  const [expiryDate, setExpiryDate] = useState('2029-08-20');
  const [includeVisaConcierge, setIncludeVisaConcierge] = useState(true);
  const [submittedAttempt, setSubmittedAttempt] = useState(false);

  useEffect(() => {
    setSelectedEventId(initialEventId);
  }, [initialEventId]);

  useEffect(() => {
    setSelectedHotelId(selectedCountry.hotels[0].id);
  }, [selectedCountry.id]);

  const selectedHotel =
    selectedCountry.hotels.find((h) => h.id === selectedHotelId) ?? selectedCountry.hotels[0];

  const pricing = calculateTripTotal({
    flightBaseUsd: selectedEvent.flightFromHubUsd,
    eventPassUsd: selectedEvent.passPriceUsd,
    hotelNightlyUsd: selectedHotel.nightlyRateUsd,
    nights,
    travelers,
    cabinClass,
    includeVisaConcierge,
  });

  const passportCheck = validatePassportAndReadiness({
    fullName,
    passportNumber,
    nationality,
    expiryDate,
    travelDate: selectedEvent.isoDate,
  });

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedAttempt(true);
    if (!passportCheck.valid) {
      return;
    }

    const issued = mintTicketFromBooking({
      passengerName: fullName,
      passportNumber,
      passportStatus:
        passportCheck.clearanceStatus === 'Fast-Track Verified'
          ? 'Fast-Track Verified'
          : 'Cleared',
      originCode,
      event: selectedEvent,
      hotel: selectedHotel,
      nights,
      cabinClass,
      totalUsd: pricing.totalUsd,
      includeVisaConcierge,
    });

    onTicketBooked(issued);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-28 md:pb-16 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="min-h-[44px] px-3.5 rounded-full bg-white border border-slate-200 hover:border-slate-300 text-[#193B25] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#193B25]">
              Book Trip, Hotel &amp; Passport Clearance
            </h1>
            <p className="text-xs text-slate-600">
              Bundle your flight, stay, and entry paperwork to mint your digital pass
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleConfirmBooking}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left 8 Cols: 3-Part Builder */}
        <div className="lg:col-span-8 space-y-6">
          {/* 01. Event & Flight Route */}
          <section className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-[#193B25]">
                01. Event &amp; Flight Route
              </h2>
              <span className="text-xs font-mono text-slate-500">
                {originCode} → {selectedEvent.airportCode}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="booking-event-select"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Select Experience
                </label>
                <select
                  id="booking-event-select"
                  value={selectedEvent.id}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F5F7F1] px-3 text-sm text-[#193B25] focus:outline-none focus:ring-2 focus:ring-[#397A35]"
                >
                  {UPCOMING_EVENTS.map((evt) => (
                    <option key={evt.id} value={evt.id}>
                      {evt.city} · {evt.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="booking-origin-select"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Departure Airport
                </label>
                <select
                  id="booking-origin-select"
                  value={originCode}
                  onChange={(e) => setOriginCode(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F5F7F1] px-3 text-sm text-[#193B25] focus:outline-none focus:ring-2 focus:ring-[#397A35]"
                >
                  {ORIGIN_AIRPORTS.map((apt) => (
                    <option key={apt.code} value={apt.code}>
                      {apt.city} ({apt.code}) — {apt.terminal}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Cabin Class
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['Economy', 'Business', 'Orbits First'] as const).map((cls) => (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => setCabinClass(cls)}
                      className={`min-h-[42px] px-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        cabinClass === cls
                          ? 'bg-[#193B25] text-white'
                          : 'bg-[#F5F7F1] text-slate-700 hover:bg-slate-200/70'
                      }`}
                    >
                      {cls}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-travelers"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Travelers
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Decrease travelers"
                    onClick={() => setTravelers((t) => Math.max(1, t - 1))}
                    className="w-11 h-11 rounded-xl bg-[#F5F7F1] border border-slate-200 text-base font-bold text-[#193B25] cursor-pointer"
                  >
                    -
                  </button>
                  <span
                    id="booking-travelers"
                    className="w-10 text-center font-display font-bold text-base tabular-nums"
                  >
                    {travelers}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase travelers"
                    onClick={() => setTravelers((t) => Math.min(6, t + 1))}
                    className="w-11 h-11 rounded-xl bg-[#F5F7F1] border border-slate-200 text-base font-bold text-[#193B25] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 02. Hotel Stay in Destination Country */}
          <section className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-[#193B25]">
                02. Hotel Stay in {selectedCountry.name}
              </h2>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Building2 className="w-4 h-4 text-[#397A35]" />
                <span>{selectedCountry.city}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {selectedCountry.hotels.map((hotel) => {
                const active = hotel.id === selectedHotel.id;
                return (
                  <button
                    key={hotel.id}
                    type="button"
                    onClick={() => setSelectedHotelId(hotel.id)}
                    aria-pressed={active}
                    className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      active
                        ? 'border-[#397A35] bg-[#397A35]/[0.04] ring-1 ring-[#397A35]'
                        : 'border-slate-200 bg-[#F5F7F1] hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-sm font-bold text-[#193B25]">
                        {hotel.name}
                      </p>
                      <span className="text-xs font-semibold text-[#397A35] tabular-nums shrink-0">
                        ${hotel.nightlyRateUsd}/nt
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {hotel.neighborhood} · {hotel.rating} ★
                    </p>
                    <p className="text-xs text-slate-600 mt-2">{hotel.perks}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between bg-[#F5F7F1] rounded-2xl px-4 py-3">
              <span className="text-xs font-semibold text-[#193B25]">Length of Stay</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Decrease nights"
                  onClick={() => setNights((n) => Math.max(1, n - 1))}
                  className="w-9 h-9 rounded-lg bg-white border border-slate-200 text-sm font-bold cursor-pointer"
                >
                  -
                </button>
                <span className="text-sm font-semibold tabular-nums min-w-[60px] text-center">
                  {nights} {nights === 1 ? 'night' : 'nights'}
                </span>
                <button
                  type="button"
                  aria-label="Increase nights"
                  onClick={() => setNights((n) => Math.min(14, n + 1))}
                  className="w-9 h-9 rounded-lg bg-white border border-slate-200 text-sm font-bold cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          </section>

          {/* 03. Passport & Entry Clearance Processing */}
          <section className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#193B25]">
                  03. Passport &amp; Visa Processing
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  {selectedCountry.visaSummary}
                </p>
              </div>
              <span
                className={`text-xs font-semibold flex items-center gap-1.5 ${
                  passportCheck.valid ? 'text-[#10B981]' : 'text-amber-600'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{passportCheck.clearanceStatus}</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="passport-full-name"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Full Legal Name
                </label>
                <input
                  id="passport-full-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F5F7F1] px-3 text-sm text-[#193B25] focus:outline-none focus:ring-2 focus:ring-[#397A35]"
                />
                {(submittedAttempt || fullName.length > 0) && passportCheck.errors.fullName && (
                  <p className="text-xs text-red-600 mt-1">{passportCheck.errors.fullName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="passport-number"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Passport Number
                </label>
                <input
                  id="passport-number"
                  type="text"
                  value={passportNumber}
                  onChange={(e) => setPassportNumber(e.target.value.toUpperCase())}
                  placeholder="e.g. A49281812"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F5F7F1] px-3 text-sm font-mono text-[#193B25] focus:outline-none focus:ring-2 focus:ring-[#397A35]"
                />
                {(submittedAttempt || passportNumber.length > 0) &&
                  passportCheck.errors.passportNumber && (
                    <p className="text-xs text-red-600 mt-1">
                      {passportCheck.errors.passportNumber}
                    </p>
                  )}
              </div>

              <div>
                <label
                  htmlFor="passport-nationality"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Passport Nationality
                </label>
                <input
                  id="passport-nationality"
                  type="text"
                  value={nationality}
                  onChange={(e) => setNationality(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F5F7F1] px-3 text-sm text-[#193B25] focus:outline-none focus:ring-2 focus:ring-[#397A35]"
                />
                {submittedAttempt && passportCheck.errors.nationality && (
                  <p className="text-xs text-red-600 mt-1">{passportCheck.errors.nationality}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="passport-expiry"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Passport Expiry Date
                </label>
                <input
                  id="passport-expiry"
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F5F7F1] px-3 text-sm text-[#193B25] focus:outline-none focus:ring-2 focus:ring-[#397A35]"
                />
                {passportCheck.errors.expiryDate ? (
                  <p className="text-xs text-red-600 mt-1">{passportCheck.errors.expiryDate}</p>
                ) : (
                  <p className="text-xs text-slate-500 mt-1 tabular-nums">
                    Valid {passportCheck.daysBeyondTravel} days past departure
                  </p>
                )}
              </div>
            </div>

            <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F5F7F1] cursor-pointer">
              <input
                type="checkbox"
                checked={includeVisaConcierge}
                onChange={(e) => setIncludeVisaConcierge(e.target.checked)}
                className="mt-1 w-4 h-4 accent-[#397A35]"
              />
              <div className="text-xs">
                <p className="font-semibold text-[#193B25]">
                  Include Orbits Passport &amp; e-Visa Concierge ($45 / traveler)
                </p>
                <p className="text-slate-600 mt-0.5">
                  We submit your entry authorization, arrival card, and airport fast-track pass ahead of flight check-in.
                </p>
              </div>
            </label>
          </section>
        </div>

        {/* Right 4 Cols: Sticky Trip Summary & Ticket Mint CTA */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-3xl border border-slate-200/80 p-5 space-y-5 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 bg-slate-100">
              <MediaFallbackImage
                src={selectedEvent.image}
                alt={selectedEvent.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#397A35] font-semibold">
                {selectedEvent.dateLabel}
              </p>
              <h3 className="font-display text-base font-bold text-[#193B25] line-clamp-2">
                {selectedEvent.title}
              </h3>
              <p className="text-xs text-slate-500 truncate">{selectedHotel.name}</p>
            </div>
          </div>

          <div className="space-y-2.5 text-sm border-y border-slate-100 py-4">
            <div className="flex justify-between text-slate-600">
              <span>
                Flights ({originCode} → {selectedEvent.airportCode} · {cabinClass})
              </span>
              <span className="font-semibold text-[#193B25] tabular-nums">
                ${pricing.flightSubtotal}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Event Pass × {travelers}</span>
              <span className="font-semibold text-[#193B25] tabular-nums">
                ${pricing.eventSubtotal}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Hotel ({nights} nights)</span>
              <span className="font-semibold text-[#193B25] tabular-nums">
                ${pricing.hotelSubtotal}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Passport &amp; e-Visa Desk</span>
              <span className="font-semibold text-[#193B25] tabular-nums">
                ${pricing.visaConciergeFee}
              </span>
            </div>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-sm font-semibold text-[#193B25]">Total Package</span>
            <span className="font-display text-2xl font-extrabold text-[#193B25] tabular-nums">
              ${pricing.totalUsd.toLocaleString()}
            </span>
          </div>

          {passportCheck.valid ? (
            <div className="flex items-center gap-2 text-xs font-medium text-[#10B981]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Passport &amp; entry timeline verified for departure</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs font-medium text-amber-600">
              <FileCheck2 className="w-4 h-4 shrink-0" />
              <span>Complete valid passport details to mint your ticket</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-2xl bg-[#397A35] hover:bg-[#2F662B] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
          >
            <Plane className="w-4 h-4" />
            <span>Confirm &amp; Mint Digital Ticket</span>
          </button>
        </aside>
      </form>
    </div>
  );
};
