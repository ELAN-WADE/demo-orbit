import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Download,
  Luggage,
  Mic,
  Plane,
  QrCode,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { IMAGES, type BookedTicket } from '../data/orbitsData';
import { MediaFallbackImage } from './MediaFallbackImage';

interface TicketsViewProps {
  tickets: BookedTicket[];
  selectedTicketId: string;
  onSelectTicket: (id: string) => void;
  onBackHome: () => void;
  onSaveReview: (ticketId: string, reviewText: string) => void;
  onBookAnother: () => void;
}

const BarcodeGraphic: React.FC<{ serial: string }> = ({ serial }) => {
  const widths = [3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 2, 4, 1, 2, 1, 3, 2, 2, 1, 3];
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="h-14 w-full flex items-stretch justify-between gap-[2px] px-2" aria-label={`Barcode ${serial}`}>
        {widths.map((w, i) => (
          <div
            key={i}
            className="bg-[#193B25] rounded-[1px]"
            style={{ flexGrow: w, minWidth: `${w}px` }}
          />
        ))}
      </div>
      <span className="font-mono text-[11px] tracking-widest text-slate-500">{serial}</span>
    </div>
  );
};

const QrCodeGraphic: React.FC<{ serial: string }> = ({ serial }) => {
  // Deterministic 9x9 matrix for crisp scannable look
  const pattern = [
    1, 1, 1, 0, 1, 0, 1, 1, 1,
    1, 0, 1, 1, 0, 1, 1, 0, 1,
    1, 1, 1, 0, 1, 1, 1, 1, 1,
    0, 1, 0, 1, 0, 1, 0, 1, 0,
    1, 0, 1, 1, 1, 0, 1, 0, 1,
    0, 1, 1, 0, 1, 1, 0, 1, 0,
    1, 1, 1, 0, 1, 0, 1, 0, 1,
    1, 0, 1, 1, 0, 1, 0, 1, 1,
    1, 1, 1, 0, 1, 0, 1, 1, 0,
  ];

  return (
    <div className="flex flex-col items-center gap-2 py-1">
      <div className="p-2.5 bg-white border border-slate-200 rounded-xl">
        <div className="grid grid-cols-9 gap-1 w-24 h-24" aria-label={`QR Code ${serial}`}>
          {pattern.map((cell, idx) => (
            <div
              key={idx}
              className={cell ? 'bg-[#193B25] rounded-[1px]' : 'bg-transparent'}
            />
          ))}
        </div>
      </div>
      <span className="font-mono text-[11px] text-slate-500">{serial}</span>
    </div>
  );
};

export const TicketsView: React.FC<TicketsViewProps> = ({
  tickets,
  selectedTicketId,
  onSelectTicket,
  onBackHome,
  onSaveReview,
  onBookAnother,
}) => {
  const activeTicket = tickets.find((t) => t.id === selectedTicketId) ?? tickets[0];
  const [showQr, setShowQr] = useState(false);
  const [cardTheme, setCardTheme] = useState<'dark' | 'light'>('dark');
  const [downloadedNotice, setDownloadedNotice] = useState(false);
  const [sharedNotice, setSharedNotice] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewText, setReviewText] = useState('');

  if (!activeTicket) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#193B25]">No Tickets Issued Yet</h1>
        <p className="text-sm text-slate-600">
          Book an event trip and complete passport clearance to generate your boarding pass.
        </p>
        <button
          type="button"
          onClick={onBookAnother}
          className="px-5 py-3 rounded-full bg-[#397A35] text-white text-sm font-semibold cursor-pointer"
        >
          Book Your First Trip
        </button>
      </div>
    );
  }

  const handleDownloadPass = () => {
    const payload = JSON.stringify(activeTicket, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTicket.bookingRef}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setDownloadedNotice(true);
    window.setTimeout(() => setDownloadedNotice(false), 2500);
  };

  const handleSharePass = () => {
    const msg = `Orbits Africa Pass ${activeTicket.bookingRef}: ${activeTicket.originCode} → ${activeTicket.destinationCode} for ${activeTicket.eventTitle}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(msg).catch(() => {});
    }
    setSharedNotice(true);
    window.setTimeout(() => setSharedNotice(false), 2000);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    onSaveReview(activeTicket.id, reviewText.trim());
    setReviewText('');
    setReviewOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-28 md:pb-16 space-y-6">
      {/* Header + Ticket Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="self-start min-h-[40px] px-3.5 rounded-full bg-white border border-slate-200 hover:border-slate-300 text-[#193B25] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#193B25]">
              Digital Tickets &amp; Flight Status
            </h1>
            <p className="text-xs text-slate-600">
              Boarding passes, hotel voucher &amp; passport verification
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {tickets.map((tkt) => (
            <button
              key={tkt.id}
              type="button"
              onClick={() => onSelectTicket(tkt.id)}
              className={`min-h-[40px] px-3.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                tkt.id === activeTicket.id
                  ? 'bg-[#193B25] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              {tkt.originCode} → {tkt.destinationCode} · {tkt.departureDate}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Column Reference Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Column 1 (5 Cols): Reference 1 — Sky-Blue Perforated Digital Boarding Pass */}
        <section
          aria-label="Digital Boarding Pass"
          className="lg:col-span-5 rounded-[34px] p-4 sm:p-5 text-white shadow-lg"
          style={{
            background: 'linear-gradient(180deg, #1971C2 0%, #228BE6 52%, #4DABF7 100%)',
          }}
        >
          {/* Sky Header */}
          <div className="flex items-center justify-between mb-4">
            <span className="font-mono text-xs bg-white/15 px-3 py-1 rounded-full">
              {activeTicket.bookingRef}
            </span>
            <h2 className="font-display text-base font-bold">Boarding Pass</h2>
            <button
              type="button"
              onClick={handleSharePass}
              aria-label="Share boarding pass"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
            >
              {sharedNotice ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
            </button>
          </div>

          {/* Perforated White Ticket Card (Ref 1) */}
          <div className="bg-white text-[#193B25] rounded-[28px] p-4 relative shadow-md">
            <div className="h-36 rounded-2xl overflow-hidden bg-slate-100 mb-4">
              <MediaFallbackImage
                src={activeTicket.heroImage}
                alt={activeTicket.destinationCity}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Curved City Route (Ref 1) */}
            <div className="px-1 space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                  {activeTicket.originCity}
                </span>
                <svg viewBox="0 0 110 34" className="w-24 h-8 shrink-0" aria-hidden="true">
                  <path
                    d="M4 16 Q56 2 104 28"
                    fill="none"
                    stroke="#193B25"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                  <circle cx="54" cy="10" r="2" fill="#193B25" />
                </svg>
                <Plane className="w-4 h-4 text-[#193B25] -ml-10 -mt-3 shrink-0" />
              </div>
              <p className="font-display text-2xl sm:text-3xl font-bold tracking-tight pl-14">
                {activeTicket.destinationCity}
              </p>
            </div>

            {/* Notch Divider 1 */}
            <div className="relative my-5 flex items-center">
              <div className="w-5 h-5 rounded-full bg-[#228BE6] -ml-[26px] shrink-0" />
              <div className="flex-1 border-t-2 border-dashed border-slate-200 mx-2" />
              <div className="w-5 h-5 rounded-full bg-[#228BE6] -mr-[26px] shrink-0" />
            </div>

            {/* Times & Terminals */}
            <div className="space-y-3 px-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-lg font-bold tabular-nums">
                  {activeTicket.departureTime}
                </span>
                <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap">
                  --- {activeTicket.flightDuration} ---
                </span>
                <span className="font-display text-lg font-bold tabular-nums">
                  {activeTicket.arrivalTime}
                </span>
              </div>

              <div className="flex justify-between text-xs text-slate-600 gap-4">
                <div>
                  <p className="font-semibold text-[#193B25]">{activeTicket.departureDate}</p>
                  <p>{activeTicket.originCity}</p>
                  <p className="text-[11px] text-slate-400">{activeTicket.originTerminal}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-[#193B25]">{activeTicket.arrivalDate}</p>
                  <p>{activeTicket.destinationCity}</p>
                  <p className="text-[11px] text-slate-400">{activeTicket.destinationTerminal}</p>
                </div>
              </div>

              <div className="bg-[#F5F7F1] rounded-xl px-3 py-2 flex items-center justify-between text-xs">
                <span className="text-slate-600 truncate pr-2">
                  Stay: {activeTicket.hotelName} ({activeTicket.hotelNights}n)
                </span>
                <span className="font-semibold text-[#397A35] whitespace-nowrap flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {activeTicket.passportStatus}
                </span>
              </div>
            </div>

            {/* Notch Divider 2 */}
            <div className="relative my-5 flex items-center">
              <div className="w-5 h-5 rounded-full bg-[#339AF0] -ml-[26px] shrink-0" />
              <div className="flex-1 border-t-2 border-dashed border-slate-200 mx-2" />
              <div className="w-5 h-5 rounded-full bg-[#339AF0] -mr-[26px] shrink-0" />
            </div>

            {/* Barcode / QR Toggle Area */}
            {showQr ? (
              <QrCodeGraphic serial={activeTicket.barcodeSerial} />
            ) : (
              <BarcodeGraphic serial={activeTicket.barcodeSerial} />
            )}
          </div>

          {/* Dark Bottom Action Capsule (Ref 1) */}
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPass}
              aria-label="Download digital boarding pass"
              className="w-12 h-12 rounded-2xl bg-[#193B25] hover:bg-black text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              {downloadedNotice ? <Check className="w-4 h-4 text-[#397A35]" /> : <Download className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setShowQr((q) => !q)}
              className="flex-1 h-12 rounded-2xl bg-[#193B25] hover:bg-black text-white text-xs font-semibold flex items-center justify-between px-3 cursor-pointer"
            >
              <span className="w-8 h-8 rounded-xl bg-[#A5D8FF] text-[#193B25] flex items-center justify-center shrink-0">
                <QrCode className="w-4 h-4" />
              </span>
              <span>{showQr ? 'Show Barcode >>>' : 'Show QR Code >>>'}</span>
              <span className="w-4" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* Column 2 & 3 (7 Cols): Reference 2 Split Flight Card + Reference 4 Flight Status */}
        <div className="lg:col-span-7 space-y-6">
          {/* Reference 2: Light & Dark Split Flight Information Card */}
          <section aria-label="Flight Information Card" className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#193B25]">
                Flight Information
              </h2>
              <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-full p-1">
                <button
                  type="button"
                  onClick={() => setCardTheme('light')}
                  className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                    cardTheme === 'light'
                      ? 'bg-[#193B25] text-white'
                      : 'text-slate-600 hover:text-[#193B25]'
                  }`}
                >
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => setCardTheme('dark')}
                  className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                    cardTheme === 'dark'
                      ? 'bg-[#193B25] text-white'
                      : 'text-slate-600 hover:text-[#193B25]'
                  }`}
                >
                  Dark
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {/* Top Half */}
              <div
                className={`rounded-3xl p-5 sm:p-6 transition-colors ${
                  cardTheme === 'dark'
                    ? 'bg-[#193B25] text-white'
                    : 'bg-white text-[#193B25] border border-slate-200/80 shadow-sm'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-3xl sm:text-4xl font-bold tracking-tight font-mono">
                    {activeTicket.originCode}
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      cardTheme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    Arrive in {activeTicket.flightDuration}
                  </span>
                  <span className="font-display text-3xl sm:text-4xl font-bold tracking-tight font-mono">
                    {activeTicket.destinationCode}
                  </span>
                </div>

                {/* Lavender/Violet Route Progress Bar (Ref 2) */}
                <div className="my-5 flex items-center gap-2">
                  <div
                    className={`flex-1 h-4 rounded-full p-1 flex items-center ${
                      cardTheme === 'dark' ? 'bg-white/10' : 'bg-[#78B943]/15'
                    }`}
                  >
                    <div
                      className="h-full rounded-full bg-[#78B943] flex items-center justify-between px-1.5"
                      style={{ width: `${Math.max(45, activeTicket.progressPercent)}%` }}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-white" />
                      <Plane className="w-3 h-3 text-white" />
                    </div>
                  </div>
                  <span
                    className={`text-xs font-mono font-semibold px-2 ${
                      cardTheme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                    }`}
                  >
                    {activeTicket.layoverCode}
                  </span>
                  <div
                    className={`w-16 h-4 rounded-full p-1 flex items-center justify-end ${
                      cardTheme === 'dark' ? 'bg-white/10' : 'bg-[#78B943]/15'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full border-2 border-[#78B943]" />
                  </div>
                </div>

                {/* 4-Column Detail Strip */}
                <div className="grid grid-cols-4 gap-3 pt-1">
                  <div>
                    <p
                      className={`text-xs ${
                        cardTheme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      Terminal
                    </p>
                    <p className="font-display text-sm sm:text-base font-bold mt-0.5 truncate">
                      {activeTicket.originTerminal}
                    </p>
                  </div>
                  <div>
                    <p
                      className={`text-xs ${
                        cardTheme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      Gate
                    </p>
                    <p className="font-display text-sm sm:text-base font-bold mt-0.5">
                      {activeTicket.gate}
                    </p>
                  </div>
                  <div>
                    <p
                      className={`text-xs ${
                        cardTheme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      Seat
                    </p>
                    <p className="font-display text-sm sm:text-base font-bold mt-0.5">
                      {activeTicket.seat}
                    </p>
                  </div>
                  <div>
                    <p
                      className={`text-xs ${
                        cardTheme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      Class
                    </p>
                    <p className="font-display text-sm sm:text-base font-bold mt-0.5 truncate">
                      {activeTicket.cabinClass}
                    </p>
                  </div>
                </div>
              </div>

              {/* Detached Lower Sub-Card (Ref 2) */}
              <div
                className={`rounded-3xl p-4 sm:px-6 flex items-center justify-between gap-4 transition-colors ${
                  cardTheme === 'dark'
                    ? 'bg-[#193B25] text-white'
                    : 'bg-white text-[#193B25] border border-slate-200/80 shadow-sm'
                }`}
              >
                <div>
                  <p
                    className={`text-xs ${
                      cardTheme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    {activeTicket.departureDate}
                  </p>
                  <p className="font-display text-lg sm:text-xl font-bold tabular-nums">
                    {activeTicket.departureTime}
                  </p>
                </div>

                <div className="text-center space-y-1">
                  <p
                    className={`text-[11px] ${
                      cardTheme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    Transfer
                  </p>
                  <span className="inline-block px-3 py-1 rounded-full bg-[#397A35] text-white text-xs font-semibold tabular-nums">
                    {activeTicket.layoverDuration}
                  </span>
                </div>

                <div className="text-right">
                  <p
                    className={`text-xs ${
                      cardTheme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    {activeTicket.arrivalDate}
                  </p>
                  <p className="font-display text-lg sm:text-xl font-bold tabular-nums">
                    {activeTicket.arrivalTime}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Reference 4: Flight Status, Airplane Visual, Bento Tiles & Review CTA */}
          <section
            aria-label="Flight Status"
            className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 space-y-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#193B25]">
                Flight Status
              </h2>
              <span className="text-xs text-slate-500">
                Passport {activeTicket.passportNumberMasked} · {activeTicket.passportStatus}
              </span>
            </div>

            {/* Hero Airplane Visual (Ref 4) */}
            <div className="h-36 sm:h-44 rounded-2xl overflow-hidden bg-[#F4F6F8]">
              <MediaFallbackImage
                src={IMAGES.airplane}
                alt="Orbits Africa commercial aircraft in flight"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Dark Obsidian Flight Progress Card (Ref 4) */}
            <div className="bg-[#193B25] text-white rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400 tabular-nums">
                <span>{activeTicket.departureTime}</span>
                <span>{activeTicket.arrivalTime}</span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="shrink-0">
                  <p className="font-display text-xl font-bold font-mono">
                    {activeTicket.originCode}
                  </p>
                  <p className="text-xs text-slate-400">{activeTicket.originCity}</p>
                </div>

                <div className="flex-1 flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${activeTicket.progressPercent}%`,
                        background: 'linear-gradient(90deg, #94B833 0%, #D9F93D 100%)',
                      }}
                    />
                  </div>
                  <Plane className="w-4 h-4 text-white shrink-0" />
                  <div className="w-10 border-t border-dashed border-white/40" />
                </div>

                <div className="text-right shrink-0">
                  <p className="font-display text-xl font-bold font-mono">
                    {activeTicket.destinationCode}
                  </p>
                  <p className="text-xs text-slate-400">{activeTicket.destinationCity}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="px-3 py-1 rounded-full border border-white/20 text-xs font-mono text-white/90">
                  {activeTicket.flightNumber}
                </span>
                <span className="text-xs text-slate-400">{activeTicket.statusLabel}</span>
              </div>
            </div>

            {/* 2-Col + Full-Width Bento Tiles (Ref 4) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-[#F5F7F1] rounded-2xl p-4 flex items-start justify-between">
                <div>
                  <p className="text-xs text-slate-500">Left</p>
                  <p className="font-display text-base font-bold text-[#193B25] mt-1 tabular-nums">
                    {activeTicket.timeLeftLabel}
                  </p>
                </div>
                <span className="w-8 h-8 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-600">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              <div className="bg-[#F5F7F1] rounded-2xl p-4 flex items-start justify-between">
                <div>
                  <p className="text-xs text-slate-500">Class &amp; Seat</p>
                  <p className="font-display text-base font-bold text-[#193B25] mt-1">
                    {activeTicket.cabinClass} / {activeTicket.seat}
                  </p>
                </div>
                <span className="w-8 h-8 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-600">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              <div className="sm:col-span-2 bg-[#F5F7F1] rounded-2xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#193B25] text-white flex items-center justify-center shrink-0">
                    <Luggage className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">Included on board</p>
                    <p className="text-sm font-semibold text-[#193B25] truncate">
                      {activeTicket.includedItems}
                    </p>
                  </div>
                </div>
                <span className="w-8 h-8 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 shrink-0">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </div>

            {/* Saved Review Banner if present */}
            {activeTicket.reviewNote && (
              <div className="rounded-2xl bg-[#397A35]/8 border border-[#397A35]/20 p-3.5 text-xs text-[#193B25]">
                <span className="font-semibold text-[#397A35]">Your Flight Review: </span>
                <span>&ldquo;{activeTicket.reviewNote}&rdquo;</span>
              </div>
            )}

            {/* Bottom Lime Mic + Violet CTA Row (Ref 4) */}
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                aria-label="Toggle voice trip note"
                aria-pressed={voiceActive}
                onClick={() => setVoiceActive((v) => !v)}
                className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer ${
                  voiceActive
                    ? 'bg-[#193B25] text-[#D9F93D]'
                    : 'bg-[#D9F93D] text-[#193B25]'
                }`}
              >
                <Mic className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => setReviewOpen((o) => !o)}
                className="flex-1 h-12 rounded-2xl bg-[#397A35] hover:bg-[#2F662B] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {activeTicket.reviewNote ? 'Update review' : 'Leave a review'}
              </button>
            </div>

            {voiceActive && (
              <p className="text-xs text-slate-600">
                Voice memo ready — speak or type your arrival highlight below.
              </p>
            )}

            {reviewOpen && (
              <form onSubmit={handleReviewSubmit} className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  aria-label="Flight and trip review"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="How was your boarding and arrival experience?"
                  className="flex-1 min-h-[42px] rounded-xl border border-slate-200 bg-[#F5F7F1] px-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#397A35]"
                />
                <button
                  type="submit"
                  className="min-h-[42px] px-4 rounded-xl bg-[#193B25] text-white text-xs font-semibold cursor-pointer"
                >
                  Save
                </button>
              </form>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
