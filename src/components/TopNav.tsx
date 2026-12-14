import React, { useState } from 'react';
import { Bell, X } from 'lucide-react';

export type AppScreen = 'home' | 'memories' | 'book' | 'tickets' | 'fun-facts';

interface TopNavProps {
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  onOpenCreateMemory: () => void;
  onOpenTickets: () => void;
  onOpenMemoriesFeed: () => void;
}

const ORBIT_AFRICA_LOGO_SRC =
  '/assets/aistudio/WhatsApp_Image_2026-12-13_at_2.38.18_PM_d1b633d6.jpeg';

export const TopNav: React.FC<TopNavProps> = ({
  activeScreen,
  onNavigate,
  onOpenCreateMemory,
  onOpenTickets,
  onOpenMemoriesFeed,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);

  const navItems: { id: AppScreen; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'memories', label: 'Memories' },
    { id: 'fun-facts', label: 'Fun Facts' },
    { id: 'book', label: 'Book Trip' },
    { id: 'tickets', label: 'Tickets' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#F5F7F1] border-b border-[#193B25]/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 md:h-[76px] flex items-center justify-between gap-4 md:gap-8 relative">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          aria-label="Orbit Africa Horizon Home"
          className="h-14 md:h-16 w-[98px] md:w-[112px] overflow-hidden mix-blend-multiply flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397A35]"
        >
          <img
            src={ORBIT_AFRICA_LOGO_SRC}
            alt="OrbitAfrica Horizon"
            referrerPolicy="no-referrer"
            className="w-[138px] h-[138px] md:w-[158px] md:h-[158px] max-w-none shrink-0 object-contain translate-y-[4px] md:translate-y-[5px] select-none pointer-events-none"
          />
        </button>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const active = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397A35] rounded-md px-1 ${
                  active
                    ? 'text-[#397A35] font-semibold'
                    : 'text-[#193B25]/70 hover:text-[#193B25]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-1 right-1 -bottom-0.5 h-0.5 rounded-full bg-[#397A35]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            aria-label="Toggle travel notifications"
            aria-expanded={showNotifications}
            onClick={() => setShowNotifications((prev) => !prev)}
            className="w-10 h-10 rounded-full bg-white border border-[#193B25]/10 flex items-center justify-center text-[#193B25] hover:border-[#397A35]/40 transition-colors cursor-pointer relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397A35]"
          >
            <Bell className="w-4 h-4" />
            <span className="sr-only">2 travel alerts</span>
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full bg-[#F2A83A] absolute top-2 right-2.5"
            />
          </button>

          <button
            type="button"
            onClick={onOpenCreateMemory}
            className="min-h-[40px] px-3.5 sm:px-4 py-2 rounded-full bg-[#397A35] hover:bg-[#2F662B] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#397A35]"
          >
            Pin Memory
          </button>
        </div>

        {showNotifications && (
          <div
            role="dialog"
            aria-label="Travel notifications"
            className="absolute right-4 sm:right-6 top-[66px] md:top-[70px] z-50 w-[calc(100vw-2rem)] sm:w-80 bg-white rounded-2xl border border-[#193B25]/10 shadow-lg p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#193B25]">Trip Alerts</p>
              <button
                type="button"
                aria-label="Close notifications"
                onClick={() => setShowNotifications(false)}
                className="p-1 text-[#193B25]/55 hover:text-[#193B25] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  setShowNotifications(false);
                  onOpenTickets();
                }}
                className="w-full text-left p-2.5 rounded-xl bg-[#F5F7F1] hover:bg-[#EAEFE4] transition-colors cursor-pointer"
              >
                <p className="font-semibold text-[#193B25]">OA 402 · Lagos to Accra</p>
                <p className="text-[#193B25]/70 mt-0.5">
                  Passport fast-track verified. Boarding pass ready.
                </p>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowNotifications(false);
                  onOpenMemoriesFeed();
                }}
                className="w-full text-left p-2.5 rounded-xl bg-[#F5F7F1] hover:bg-[#EAEFE4] transition-colors cursor-pointer"
              >
                <p className="font-semibold text-[#193B25]">New Zanzibar Dhow Vlog</p>
                <p className="text-[#193B25]/70 mt-0.5">
                  Idris posted a 1:12 sunset reel from Stone Town.
                </p>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
