import React, { useState } from 'react';
import { X } from 'lucide-react';
import { COUNTRY_HUBS } from '../data/orbitsData';
import type { NewMemoryInput } from '../utils/travelLogic';

interface CreateMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateMemory: (input: NewMemoryInput) => void;
}

export const CreateMemoryModal: React.FC<CreateMemoryModalProps> = ({
  isOpen,
  onClose,
  onCreateMemory,
}) => {
  const [title, setTitle] = useState('');
  const [eventTitle, setEventTitle] = useState('');
  const [countryId, setCountryId] = useState(COUNTRY_HUBS[0].id);
  const [mediaType, setMediaType] = useState<'video' | 'photo'>('video');
  const [creatorName, setCreatorName] = useState('Kwame Mensah');
  const [highlightTag, setHighlightTag] = useState('Golden hour highlight');
  const [caption, setCaption] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const selectedCountry =
    COUNTRY_HUBS.find((c) => c.id === countryId) ?? COUNTRY_HUBS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3 || caption.trim().length < 5) {
      setError('Add a memory title and short recap story before pinning.');
      return;
    }

    onCreateMemory({
      title,
      eventTitle: eventTitle || `${selectedCountry.city} Trip`,
      countryId,
      locationLabel: `${selectedCountry.city}, ${selectedCountry.name}`,
      creatorName,
      caption,
      mediaType,
      highlightTag,
    });

    setTitle('');
    setEventTitle('');
    setCaption('');
    setError('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-memory-heading"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2
            id="create-memory-heading"
            className="font-display text-lg font-bold text-[#193B25]"
          >
            Pin &amp; Share a Memory
          </h2>
          <button
            type="button"
            aria-label="Close memory modal"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#F5F7F1] flex items-center justify-center text-slate-600 hover:text-[#193B25] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label
              htmlFor="memory-title"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Memory Title
            </label>
            <input
              id="memory-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Rooftop Sunset Over Stone Town"
              className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-[#F5F7F1] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#397A35]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="memory-country"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Country Hub
              </label>
              <select
                id="memory-country"
                value={countryId}
                onChange={(e) => setCountryId(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-[#F5F7F1] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#397A35]"
              >
                {COUNTRY_HUBS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.city}, {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1">
                Format
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMediaType('video')}
                  className={`min-h-[42px] rounded-xl text-xs font-semibold cursor-pointer ${
                    mediaType === 'video'
                      ? 'bg-[#193B25] text-white'
                      : 'bg-[#F5F7F1] text-slate-700'
                  }`}
                >
                  Video Vlog
                </button>
                <button
                  type="button"
                  onClick={() => setMediaType('photo')}
                  className={`min-h-[42px] rounded-xl text-xs font-semibold cursor-pointer ${
                    mediaType === 'photo'
                      ? 'bg-[#193B25] text-white'
                      : 'bg-[#F5F7F1] text-slate-700'
                  }`}
                >
                  Photo Story
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="memory-event"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Event or Festival
              </label>
              <input
                id="memory-event"
                type="text"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder="e.g. AfroFuture Accra"
                className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-[#F5F7F1] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#397A35]"
              />
            </div>

            <div>
              <label
                htmlFor="memory-creator"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Your Name
              </label>
              <input
                id="memory-creator"
                type="text"
                value={creatorName}
                onChange={(e) => setCreatorName(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-[#F5F7F1] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#397A35]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="memory-highlight"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Highlight Moment
            </label>
            <input
              id="memory-highlight"
              type="text"
              value={highlightTag}
              onChange={(e) => setHighlightTag(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-[#F5F7F1] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#397A35]"
            />
          </div>

          <div>
            <label
              htmlFor="memory-caption"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Recap Story
            </label>
            <textarea
              id="memory-caption"
              rows={3}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Share what made this moment unforgettable..."
              className="w-full rounded-xl border border-slate-200 bg-[#F5F7F1] p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#397A35]"
            />
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-xl bg-[#F5F7F1] text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-[#397A35] hover:bg-[#2F662B] text-white text-xs font-semibold cursor-pointer"
            >
              Publish &amp; Pin Memory
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
