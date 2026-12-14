import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  Heart,
  MapPin,
  MessageCircle,
  Pause,
  Plane,
  Play,
  Share2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { COUNTRY_HUBS, type EventMemory } from '../data/orbitsData';
import { MediaFallbackImage } from './MediaFallbackImage';

interface MemoryDetailModalProps {
  memory: EventMemory | null;
  isPinned: boolean;
  isLiked: boolean;
  onClose: () => void;
  onTogglePin: (memoryId: string) => void;
  onToggleLike: (memoryId: string) => void;
  onAddComment: (memoryId: string, text: string) => void;
  onBookCountry: (countryId: string) => void;
  onOpenFeed: (memoryId: string) => void;
}

export const MemoryDetailModal: React.FC<MemoryDetailModalProps> = ({
  memory,
  isPinned,
  isLiked,
  onClose,
  onTogglePin,
  onToggleLike,
  onAddComment,
  onBookCountry,
  onOpenFeed,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(14);
  const [commentText, setCommentText] = useState('');
  const [shared, setShared] = useState(false);

  useEffect(() => {
    if (!memory) return;
    setIsPlaying(true);
    setProgress(14);
    setCommentText('');
  }, [memory?.id]);

  useEffect(() => {
    if (!memory || !isPlaying || memory.mediaType !== 'video') return;
    const timer = window.setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 2));
    }, 320);
    return () => window.clearInterval(timer);
  }, [memory, isPlaying]);

  if (!memory) return null;

  const country =
    COUNTRY_HUBS.find((c) => c.id === memory.countryId) ?? COUNTRY_HUBS[0];
  const likesCount = memory.likesCount + (isLiked ? 1 : 0);

  const handleShare = () => {
    const text = `${memory.title} — ${memory.locationLabel} on Orbit Africa`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setShared(true);
    window.setTimeout(() => setShared(false), 2000);
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = commentText.trim();
    if (!clean) return;
    onAddComment(memory.id, clean);
    setCommentText('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="memory-modal-title"
      className="fixed inset-0 z-50 bg-[#193B25]/55 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white rounded-2xl overflow-y-auto lg:overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12 max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left 7 Cols: Larger Video / Reel Player */}
        <div className="lg:col-span-7 relative bg-[#193B25] min-h-[260px] sm:min-h-[320px] lg:min-h-[500px] overflow-hidden">
          <MediaFallbackImage
            src={memory.image}
            alt={memory.title}
            fallbackTitle={memory.eventTitle}
            className={`w-full h-full object-cover ${
              isPlaying && memory.mediaType === 'video' ? 'animate-reel-pan' : ''
            }`}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/25"
          />

          {/* Top Bar */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-white">
            <div className="text-xs">
              <p className="font-semibold">{memory.creatorName}</p>
              <p className="text-white/80">
                {memory.creatorHandle} · {memory.dateLabel}
              </p>
            </div>
            <span className="text-xs font-medium bg-black/45 backdrop-blur-sm px-3 py-1 rounded-full">
              {memory.durationLabel}
            </span>
          </div>

          {/* Center Play / Pause Trigger */}
          {memory.mediaType === 'video' && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <button
                type="button"
                aria-label={isPlaying ? 'Pause memory video' : 'Play memory video'}
                onClick={() => setIsPlaying((p) => !p)}
                className="pointer-events-auto w-14 h-14 rounded-full bg-white/95 hover:bg-white text-[#193B25] flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6" />
                ) : (
                  <Play className="w-6 h-6 ml-0.5 fill-[#193B25]" />
                )}
              </button>
            </div>
          )}

          {/* Bottom Progress & Controls */}
          <div className="absolute bottom-4 left-4 right-4 space-y-2.5 text-white">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-[#F2A83A] truncate">
                {memory.eventTitle} · {memory.attendeesLabel}
              </p>
              {memory.mediaType === 'video' && (
                <button
                  type="button"
                  aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                  onClick={() => setIsMuted((m) => !m)}
                  className="w-8 h-8 rounded-full bg-black/50 flex items-center justify-center cursor-pointer"
                >
                  {isMuted ? (
                    <VolumeX className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>

            {memory.mediaType === 'video' && (
              <div className="h-1 w-full rounded-full bg-white/25 overflow-hidden">
                <div
                  className="h-full bg-[#78B943] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Right 5 Cols: Details, Destination Info, Likes & Comments */}
        <div className="lg:col-span-5 flex flex-col max-h-[90vh] overflow-y-auto">
          <div className="p-5 border-b border-[#193B25]/10 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#397A35] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>{memory.locationLabel}</span>
              </p>
              <h2
                id="memory-modal-title"
                className="font-display text-xl font-bold text-[#193B25]"
              >
                {memory.title}
              </h2>
            </div>
            <button
              type="button"
              aria-label="Close memory modal"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-[#F5F7F1] hover:bg-[#E7ECE0] flex items-center justify-center text-[#193B25] shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-5 flex-1">
            <p className="text-sm text-[#193B25]/85 leading-relaxed">{memory.caption}</p>

            <p className="text-xs text-[#193B25]/60">
              {memory.highlights.join(' · ')}
            </p>

            {/* Like, Comment Count, Share, Pin Controls */}
            <div className="flex items-center justify-between gap-2 py-3 border-y border-[#193B25]/10">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onToggleLike(memory.id)}
                  aria-pressed={isLiked}
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#193B25] cursor-pointer tabular-nums"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isLiked ? 'fill-[#F2A83A] text-[#F2A83A]' : 'text-[#193B25]/65'
                    }`}
                  />
                  <span>{likesCount.toLocaleString()}</span>
                </button>

                <span className="flex items-center gap-1.5 text-xs font-semibold text-[#193B25]/70 tabular-nums">
                  <MessageCircle className="w-4 h-4" />
                  <span>{memory.comments.length}</span>
                </span>

                <button
                  type="button"
                  onClick={handleShare}
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#193B25]/80 hover:text-[#397A35] cursor-pointer"
                >
                  {shared ? <Check className="w-4 h-4 text-[#397A35]" /> : <Share2 className="w-4 h-4" />}
                  <span>{shared ? 'Copied' : 'Share'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onTogglePin(memory.id)}
                aria-pressed={isPinned}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  isPinned
                    ? 'bg-[#397A35] text-white'
                    : 'bg-[#F5F7F1] text-[#193B25] hover:bg-[#E7ECE0]'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isPinned ? 'fill-white' : ''}`} />
                <span>{isPinned ? 'Pinned' : 'Pin'}</span>
              </button>
            </div>

            {/* Destination Context */}
            <div className="rounded-xl bg-[#F5F7F1] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#193B25]">
                  {country.city}, {country.name}
                </span>
                <span className="font-mono text-[#397A35] font-semibold">
                  {country.airportCode} · ~{country.processingDays}d entry
                </span>
              </div>
              <p className="text-xs text-[#193B25]/75">{country.tagline}</p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onBookCountry(memory.countryId);
                  }}
                  className="flex-1 min-h-[38px] rounded-lg bg-[#397A35] hover:bg-[#2F662B] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plane className="w-3.5 h-3.5" />
                  <span>Book {country.city}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenFeed(memory.id);
                  }}
                  className="min-h-[38px] px-3 rounded-lg bg-white border border-[#193B25]/15 text-xs font-semibold text-[#193B25] hover:bg-slate-50 cursor-pointer"
                >
                  Open Feed
                </button>
              </div>
            </div>

            {/* Comments */}
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[#193B25]">
                Traveler Notes ({memory.comments.length})
              </p>
              {memory.comments.length === 0 ? (
                <p className="text-xs text-[#193B25]/60">
                  Be the first to share a note on this memory.
                </p>
              ) : (
                <ul className="space-y-2">
                  {memory.comments.map((c) => (
                    <li key={c.id} className="text-xs text-[#193B25]/85">
                      <span className="font-semibold text-[#193B25]">{c.author}: </span>
                      <span>{c.text}</span>
                    </li>
                  ))}
                </ul>
              )}

              <form onSubmit={handleSubmitComment} className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  aria-label={`Add comment on ${memory.title}`}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 min-h-[40px] rounded-full bg-[#F5F7F1] px-3.5 text-xs text-[#193B25] placeholder:text-[#193B25]/45 focus:outline-none focus:ring-2 focus:ring-[#397A35]"
                />
                <button
                  type="submit"
                  className="min-h-[40px] px-4 rounded-full bg-[#397A35] hover:bg-[#2F662B] text-white text-xs font-semibold cursor-pointer"
                >
                  Post
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
