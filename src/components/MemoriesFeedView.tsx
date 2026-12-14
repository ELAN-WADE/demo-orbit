import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Plus,
  Search,
} from 'lucide-react';
import { COUNTRY_HUBS, type EventMemory } from '../data/orbitsData';
import { filterMemories } from '../utils/travelLogic';
import { MemoryOverlayCard } from './MemoryOverlayCard';

interface MemoriesFeedViewProps {
  memories: EventMemory[];
  pinnedMemoryIds: string[];
  likedMemoryIds: string[];
  focusMemoryId: string | null;
  onBackHome: () => void;
  onTogglePinMemory: (memoryId: string) => void;
  onToggleLikeMemory: (memoryId: string) => void;
  onSelectMemoryForModal: (memoryId: string) => void;
  onOpenCreateMemory: () => void;
}

export const MemoriesFeedView: React.FC<MemoriesFeedViewProps> = ({
  memories,
  pinnedMemoryIds,
  likedMemoryIds,
  focusMemoryId,
  onBackHome,
  onTogglePinMemory,
  onToggleLikeMemory,
  onSelectMemoryForModal,
  onOpenCreateMemory,
}) => {
  const [countryFilter, setCountryFilter] = useState<string>('all');
  const [onlyPinned, setOnlyPinned] = useState(false);
  const [query, setQuery] = useState('');
  const [extraLoopCount, setExtraLoopCount] = useState(0);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const filtered = filterMemories(memories, {
    countryId: countryFilter,
    query,
    onlyPinned,
    pinnedIds: pinnedMemoryIds,
  });

  // Scroll to focused card when navigated from a specific memory
  useEffect(() => {
    if (focusMemoryId) {
      const el = document.getElementById(`memory-card-${focusMemoryId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [focusMemoryId]);

  // Continuous scrollable feed behavior
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || filtered.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && extraLoopCount < 3) {
          setExtraLoopCount((c) => c + 1);
        }
      },
      { rootMargin: '220px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [filtered.length, extraLoopCount]);

  const feedItems: { key: string; memory: EventMemory; editionNote?: string }[] = [];
  filtered.forEach((m) => feedItems.push({ key: m.id, memory: m }));
  for (let i = 0; i < extraLoopCount; i++) {
    filtered.forEach((m) =>
      feedItems.push({
        key: `${m.id}-encore-${i}`,
        memory: m,
        editionNote: i === 0 ? 'Community Encore' : 'Archive Highlight',
      })
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-28 md:pb-16 space-y-6">
      {/* Top Bar returning directly to Homepage */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="min-h-[42px] px-3.5 rounded-full bg-white border border-[#193B25]/15 hover:border-[#397A35] text-[#193B25] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#193B25]">
              Memories Feed
            </h1>
            <p className="text-xs text-[#193B25]/65">
              Tap any memory card to play the full vlog, read notes, and explore the destination
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenCreateMemory}
          className="min-h-[42px] px-4 rounded-full bg-[#397A35] hover:bg-[#2F662B] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Memory</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-[#193B25]/[0.08] p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setCountryFilter('all')}
            className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              countryFilter === 'all'
                ? 'bg-[#193B25] text-white'
                : 'bg-[#F5F7F1] text-[#193B25]/75 hover:bg-[#EAEFE4]'
            }`}
          >
            All Hubs
          </button>
          {COUNTRY_HUBS.map((hub) => (
            <button
              key={hub.id}
              type="button"
              onClick={() => setCountryFilter(hub.id)}
              className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                countryFilter === hub.id
                  ? 'bg-[#193B25] text-white'
                  : 'bg-[#F5F7F1] text-[#193B25]/75 hover:bg-[#EAEFE4]'
              }`}
            >
              {hub.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setOnlyPinned((p) => !p)}
            aria-pressed={onlyPinned}
            className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              onlyPinned
                ? 'bg-[#397A35] text-white'
                : 'bg-[#397A35]/10 text-[#397A35] hover:bg-[#397A35]/20'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Pinned ({pinnedMemoryIds.length})</span>
          </button>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[#193B25]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Filter memories"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search vlogs, artists, places..."
            className="w-full bg-[#F5F7F1] rounded-full pl-9 pr-4 py-2 text-xs sm:text-sm text-[#193B25] placeholder:text-[#193B25]/45 focus:outline-none focus:ring-2 focus:ring-[#397A35]"
          />
        </div>
      </div>

      {/* Unified Full-Bleed Overlay Cards Grid (Opens Modal on Click) */}
      {feedItems.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center space-y-3">
          <p className="font-display text-lg font-bold text-[#193B25]">
            No memories in this view yet
          </p>
          <p className="text-sm text-[#193B25]/65">
            Clear your filters or pin your first festival vlog to start your board.
          </p>
          <button
            type="button"
            onClick={() => {
              setCountryFilter('all');
              setOnlyPinned(false);
              setQuery('');
            }}
            className="px-4 py-2 rounded-full bg-[#397A35] text-white text-xs font-semibold cursor-pointer"
          >
            Reset Feed Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {feedItems.map(({ key, memory, editionNote }) => (
            <div
              key={key}
              id={key === memory.id ? `memory-card-${memory.id}` : undefined}
            >
              <MemoryOverlayCard
                memory={memory}
                isPinned={pinnedMemoryIds.includes(memory.id)}
                isLiked={likedMemoryIds.includes(memory.id)}
                editionNote={editionNote}
                onOpenModal={onSelectMemoryForModal}
                onTogglePin={onTogglePinMemory}
                onToggleLike={onToggleLikeMemory}
              />
            </div>
          ))}
        </div>
      )}

      {/* Continuous Scroll Sentinel + Manual Load More */}
      {filtered.length > 0 && (
        <div ref={sentinelRef} className="pt-4 flex flex-col items-center gap-2 text-center">
          <p className="text-xs text-[#193B25]/60">
            Showing {feedItems.length} community memories across Africa
          </p>
          <button
            type="button"
            onClick={() => setExtraLoopCount((c) => c + 1)}
            className="px-4 py-2 rounded-full bg-white border border-[#193B25]/15 hover:border-[#397A35] text-xs font-semibold text-[#193B25] cursor-pointer"
          >
            Load More Community Highlights
          </button>
        </div>
      )}
    </div>
  );
};
