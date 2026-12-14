import { useEffect, useState } from 'react';
import {
  COUNTRY_HUBS,
  INITIAL_MEMORIES,
  INITIAL_TICKETS,
  UPCOMING_EVENTS,
  type BookedTicket,
  type EventMemory,
  type UpcomingEvent,
} from './data/orbitsData';
import {
  createMemoryEntry,
  toggleIdInList,
  type NewMemoryInput,
} from './utils/travelLogic';
import { TopNav, type AppScreen } from './components/TopNav';
import { MobileDock } from './components/MobileDock';
import { HomeView } from './components/HomeView';
import { MemoriesFeedView } from './components/MemoriesFeedView';
import { BookingFlowView } from './components/BookingFlowView';
import { TicketsView } from './components/TicketsView';
import { FunFactsPage } from './components/FunFactsPage';
import { CreateMemoryModal } from './components/CreateMemoryModal';
import { MemoryDetailModal } from './components/MemoryDetailModal';

const STORAGE_KEYS = {
  memories: 'orbits_africa_memories_v1',
  pinned: 'orbits_africa_pinned_v1',
  liked: 'orbits_africa_liked_v1',
  tickets: 'orbits_africa_tickets_v1',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeScreen, setActiveScreen] = useState<AppScreen>('home');
  const [selectedCountryId, setSelectedCountryId] = useState<string>(COUNTRY_HUBS[0].id);
  const [selectedBookingEventId, setSelectedBookingEventId] = useState<string>(
    UPCOMING_EVENTS[0].id
  );
  const [focusMemoryId, setFocusMemoryId] = useState<string | null>(null);
  const [modalMemoryId, setModalMemoryId] = useState<string | null>(null);
  const [funFactsInitialCountry, setFunFactsInitialCountry] = useState<string>('all');
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const [memories, setMemories] = useState<EventMemory[]>(() =>
    readStorage(STORAGE_KEYS.memories, INITIAL_MEMORIES)
  );
  const [pinnedMemoryIds, setPinnedMemoryIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.pinned, ['mem-1', 'mem-2'])
  );
  const [likedMemoryIds, setLikedMemoryIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.liked, [])
  );
  const [tickets, setTickets] = useState<BookedTicket[]>(() =>
    readStorage(STORAGE_KEYS.tickets, INITIAL_TICKETS)
  );
  const [selectedTicketId, setSelectedTicketId] = useState<string>(
    () => readStorage(STORAGE_KEYS.tickets, INITIAL_TICKETS)[0]?.id ?? ''
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.memories, JSON.stringify(memories));
    } catch {
      // Ignore storage quota issues
    }
  }, [memories]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.pinned, JSON.stringify(pinnedMemoryIds));
    } catch {
      // Ignore
    }
  }, [pinnedMemoryIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.liked, JSON.stringify(likedMemoryIds));
    } catch {
      // Ignore
    }
  }, [likedMemoryIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.tickets, JSON.stringify(tickets));
    } catch {
      // Ignore
    }
  }, [tickets]);

  const handleNavigate = (screen: AppScreen) => {
    setActiveScreen(screen);
    if (screen !== 'memories') {
      setFocusMemoryId(null);
    }
    if (screen === 'fun-facts') {
      setFunFactsInitialCountry('all');
    }
    window.scrollTo(0, 0);
  };

  const handleOpenMemoriesFeed = (memoryId?: string) => {
    setFocusMemoryId(memoryId ?? null);
    setActiveScreen('memories');
    if (!memoryId) {
      window.scrollTo(0, 0);
    }
  };

  const handleOpenFunFacts = (countryId: string) => {
    setFunFactsInitialCountry(countryId || 'all');
    setActiveScreen('fun-facts');
    window.scrollTo(0, 0);
  };

  const handleBookEvent = (event: UpcomingEvent) => {
    setSelectedCountryId(event.countryId);
    setSelectedBookingEventId(event.id);
    setActiveScreen('book');
    window.scrollTo(0, 0);
  };

  const handleBookCountry = (countryId: string) => {
    const match = UPCOMING_EVENTS.find((e) => e.countryId === countryId) ?? UPCOMING_EVENTS[0];
    handleBookEvent(match);
  };

  const handleTogglePin = (memoryId: string) => {
    setPinnedMemoryIds((prev) => toggleIdInList(prev, memoryId));
  };

  const handleToggleLike = (memoryId: string) => {
    setLikedMemoryIds((prev) => toggleIdInList(prev, memoryId));
  };

  const handleAddComment = (memoryId: string, text: string) => {
    setMemories((prev) =>
      prev.map((mem) =>
        mem.id === memoryId
          ? {
              ...mem,
              comments: [
                ...mem.comments,
                {
                  id: `c-${Date.now()}`,
                  author: 'Kwame M.',
                  text,
                  createdAt: 'Just now',
                },
              ],
            }
          : mem
      )
    );
  };

  const handleCreateMemory = (input: NewMemoryInput) => {
    const entry = createMemoryEntry(input);
    setMemories((prev) => [entry, ...prev]);
    setPinnedMemoryIds((prev) => [entry.id, ...prev]);
    setFocusMemoryId(entry.id);
    setActiveScreen('memories');
  };

  const handleTicketBooked = (newTicket: BookedTicket) => {
    setTickets((prev) => [newTicket, ...prev]);
    setSelectedTicketId(newTicket.id);
    setActiveScreen('tickets');
    window.scrollTo(0, 0);
  };

  const handleSaveReview = (ticketId: string, reviewText: string) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, reviewNote: reviewText } : t))
    );
  };

  const modalMemory = modalMemoryId
    ? memories.find((m) => m.id === modalMemoryId) ?? null
    : null;

  return (
    <div className="min-h-screen bg-[#F5F7F1] text-[#193B25] flex flex-col overflow-x-clip">
      <TopNav
        activeScreen={activeScreen}
        onNavigate={handleNavigate}
        onOpenCreateMemory={() => setCreateModalOpen(true)}
        onOpenTickets={() => handleNavigate('tickets')}
        onOpenMemoriesFeed={() => handleOpenMemoriesFeed()}
      />

      <main className="flex-1">
        {activeScreen === 'home' && (
          <HomeView
            selectedCountryId={selectedCountryId}
            onSelectCountry={setSelectedCountryId}
            memories={memories}
            pinnedMemoryIds={pinnedMemoryIds}
            likedMemoryIds={likedMemoryIds}
            onTogglePinMemory={handleTogglePin}
            onToggleLikeMemory={handleToggleLike}
            onOpenMemoriesFeed={handleOpenMemoriesFeed}
            onSelectMemoryForModal={(id) => setModalMemoryId(id)}
            onOpenFunFactsPage={handleOpenFunFacts}
            onBookEvent={handleBookEvent}
            onOpenCreateMemory={() => setCreateModalOpen(true)}
            onOpenTickets={() => handleNavigate('tickets')}
          />
        )}

        {activeScreen === 'memories' && (
          <MemoriesFeedView
            memories={memories}
            pinnedMemoryIds={pinnedMemoryIds}
            likedMemoryIds={likedMemoryIds}
            focusMemoryId={focusMemoryId}
            onBackHome={() => handleNavigate('home')}
            onTogglePinMemory={handleTogglePin}
            onToggleLikeMemory={handleToggleLike}
            onSelectMemoryForModal={(id) => setModalMemoryId(id)}
            onOpenCreateMemory={() => setCreateModalOpen(true)}
          />
        )}

        {activeScreen === 'fun-facts' && (
          <FunFactsPage
            initialCountryId={funFactsInitialCountry}
            onBackHome={() => handleNavigate('home')}
            onBookCountry={handleBookCountry}
          />
        )}

        {activeScreen === 'book' && (
          <BookingFlowView
            initialEventId={selectedBookingEventId}
            onBackHome={() => handleNavigate('home')}
            onTicketBooked={handleTicketBooked}
          />
        )}

        {activeScreen === 'tickets' && (
          <TicketsView
            tickets={tickets}
            selectedTicketId={selectedTicketId}
            onSelectTicket={setSelectedTicketId}
            onBackHome={() => handleNavigate('home')}
            onSaveReview={handleSaveReview}
            onBookAnother={() => handleNavigate('book')}
          />
        )}
      </main>

      <MobileDock activeScreen={activeScreen} onNavigate={handleNavigate} />

      <MemoryDetailModal
        memory={modalMemory}
        isPinned={modalMemory ? pinnedMemoryIds.includes(modalMemory.id) : false}
        isLiked={modalMemory ? likedMemoryIds.includes(modalMemory.id) : false}
        onClose={() => setModalMemoryId(null)}
        onTogglePin={handleTogglePin}
        onToggleLike={handleToggleLike}
        onAddComment={handleAddComment}
        onBookCountry={handleBookCountry}
        onOpenFeed={handleOpenMemoriesFeed}
      />

      <CreateMemoryModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreateMemory={handleCreateMemory}
      />
    </div>
  );
}
