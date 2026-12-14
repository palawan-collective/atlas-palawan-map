import React from 'react';
import { Briefcase, Compass, SlidersHorizontal } from 'lucide-react';
import { Currency } from '../types/palawan';

interface NavbarProps {
  currency: Currency;
  onCurrencyChange: (currency: Currency) => void;
  itineraryCount: number;
  onOpenItinerary: () => void;
  onOpenAdmin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currency,
  onCurrencyChange,
  itineraryCount,
  onOpenItinerary,
  onOpenAdmin,
}) => {
  return (
    <header className="no-print sticky top-0 z-40">
      <div className="max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-8 pt-2.5 pb-1.5">
        <div className="spatial-glass rounded-full border border-white/15 px-3.5 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-6 min-w-0">
          {/* Zone 1: Single-Line Wordmark */}
          <a
            href="#top"
            className="font-display text-[15px] sm:text-lg font-extrabold tracking-tight whitespace-nowrap shrink-0 flex items-baseline gap-1"
          >
            <span className="text-white">PALAWAN</span>
            <span className="font-editorial italic font-medium text-[#2DD4BF]">Escape</span>
          </a>

          {/* Zone 2: Clean Typographic Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-slate-300">
            <a
              href="#highlights"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Curated Places
            </a>
            <a
              href="#atlas"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Spatial Atlas
            </a>
            <a
              href="#agent-specs"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Verified Registry
            </a>
          </nav>

          {/* Zone 3: Currency + Back Office + Trip Planner CTA */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onCurrencyChange(currency === 'USD' ? 'PHP' : 'USD')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Toggle USD / PHP display rates"
            >
              <Compass className="w-3.5 h-3.5 text-[#2DD4BF]" />
              <span className="tabular-nums">{currency}</span>
            </button>

            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/18 text-white border border-white/15 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Open Back Office Catalog Manager"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-200" />
              <span>Admin</span>
            </button>

            <button
              type="button"
              onClick={onOpenItinerary}
              className="inline-flex items-center gap-1.5 px-3 sm:px-5 py-2 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs sm:text-[13px] font-semibold shadow-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Trip</span>
              <span className="tabular-nums bg-white/20 px-1.5 py-0.5 rounded-full text-[11px] leading-none">
                {itineraryCount}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
