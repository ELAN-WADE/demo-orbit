import React from 'react';
import { Home, Film, Compass, Ticket } from 'lucide-react';
import type { AppScreen } from './TopNav';

interface MobileDockProps {
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

export const MobileDock: React.FC<MobileDockProps> = ({ activeScreen, onNavigate }) => {
  const items: { id: AppScreen; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'memories', label: 'Memories', icon: Film },
    { id: 'book', label: 'Book', icon: Compass },
    { id: 'tickets', label: 'Tickets', icon: Ticket },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-4 left-4 right-4 z-40 flex justify-center pointer-events-none"
    >
      <div className="pointer-events-auto w-full max-w-[356px] bg-[#193B25]/95 backdrop-blur-md text-white rounded-full p-1.5 shadow-xl shadow-[#193B25]/30 flex items-center justify-between gap-1 border border-white/10">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[44px] flex items-center justify-center gap-1.5 rounded-full transition-all duration-300 ease-out cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#78B943] ${
                active
                  ? 'bg-[#397A35] text-white px-4 font-semibold shadow-sm'
                  : 'text-white/75 hover:text-white px-3.5 active:scale-95'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {active && <span className="text-xs">{item.label}</span>}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
