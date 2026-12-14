import React, { useState } from 'react';
import { Bookmark, Heart, MessageCircle, Play, Share2 } from 'lucide-react';
import type { EventMemory } from '../data/orbitsData';
import { MediaFallbackImage } from './MediaFallbackImage';

interface MemoryOverlayCardProps {
  memory: EventMemory;
  isPinned: boolean;
  isLiked: boolean;
  editionNote?: string;
  className?: string;
  onOpenModal: (memoryId: string) => void;
  onTogglePin: (memoryId: string) => void;
  onToggleLike: (memoryId: string) => void;
}

export const MemoryOverlayCard: React.FC<MemoryOverlayCardProps> = ({
  memory,
  isPinned,
  isLiked,
  editionNote,
  className = 'w-full',
  onOpenModal,
  onTogglePin,
  onToggleLike,
}) => {
  const [copied, setCopied] = useState(false);
  const likesCount = memory.likesCount + (isLiked ? 1 : 0);

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = `${memory.title} — ${memory.locationLabel} on Orbit Africa`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <article
      className={`rounded-2xl overflow-hidden relative aspect-[3/4] bg-[#193B25] group ${className}`}
    >
      {/* Full-bleed clickable image opening the Memory Detail Modal */}
      <button
        type="button"
        onClick={() => onOpenModal(memory.id)}
        aria-label={`Open ${memory.title} memory video`}
        className="absolute inset-0 w-full h-full block text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#78B943]"
      >
        <MediaFallbackImage
          src={memory.image}
          alt={memory.title}
          fallbackTitle={memory.eventTitle}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0D2114]/92 via-[#0D2114]/25 to-black/25"
        />
      </button>

      {/* Top Overlay: Media duration + Pin */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white bg-black/40 backdrop-blur-sm rounded-full px-2.5 py-1">
          {memory.mediaType === 'video' && (
            <Play className="w-3 h-3 fill-white shrink-0" />
          )}
          <span>{memory.durationLabel}</span>
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTogglePin(memory.id);
          }}
          aria-label={isPinned ? `Unpin ${memory.title}` : `Pin ${memory.title}`}
          aria-pressed={isPinned}
          className={`pointer-events-auto w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            isPinned
              ? 'bg-[#397A35] text-white'
              : 'bg-black/35 backdrop-blur-sm text-white hover:bg-black/55'
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${isPinned ? 'fill-white' : ''}`} />
        </button>
      </div>

      {/* Bottom Overlay: Location, Title, Caption & Social Controls directly on image */}
      <div className="absolute bottom-3 left-3 right-3 text-white space-y-2 pointer-events-none">
        <div className="space-y-0.5">
          <p className="text-[11px] text-[#F2A83A] font-medium truncate">
            {memory.locationLabel}
            {editionNote ? ` · ${editionNote}` : ''}
          </p>
          <h3 className="font-display text-sm font-bold leading-snug line-clamp-2">
            {memory.title}
          </h3>
          <p className="text-[11px] text-white/75 line-clamp-1">
            {memory.caption}
          </p>
        </div>

        <div className="flex items-center justify-between pt-1.5 border-t border-white/15 pointer-events-auto">
          <div className="flex items-center gap-3 text-[11px] font-medium text-white/95">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleLike(memory.id);
              }}
              aria-label={`Like ${memory.title}`}
              aria-pressed={isLiked}
              className="flex items-center gap-1 hover:text-[#F2A83A] transition-colors cursor-pointer tabular-nums"
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  isLiked ? 'fill-[#F2A83A] text-[#F2A83A]' : ''
                }`}
              />
              <span>{likesCount.toLocaleString()}</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenModal(memory.id);
              }}
              aria-label={`View comments on ${memory.title}`}
              className="flex items-center gap-1 hover:text-[#78B943] transition-colors cursor-pointer tabular-nums"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{memory.comments.length}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleShare}
            aria-label={`Share ${memory.title}`}
            className="flex items-center gap-1 text-[11px] font-medium text-white/90 hover:text-white cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            {copied && <span>Copied</span>}
          </button>
        </div>
      </div>
    </article>
  );
};
