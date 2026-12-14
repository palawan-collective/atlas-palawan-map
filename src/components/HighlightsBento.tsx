import React, { useEffect, useState } from 'react';
import { ChevronDown, LayoutGrid } from 'lucide-react';
import { Currency, FilterTab, PalawanSpot } from '../types/palawan';
import { SpotCard } from './SpotCard';
import { ICON_ACTION, ICON_STROKE, SECTION_LABEL } from './ui/glass';

interface HighlightsBentoProps {
  spots: PalawanSpot[];
  activeCategory: FilterTab;
  onSelectCategory: (tab: FilterTab) => void;
  currency: Currency;
  itineraryIds: Set<string>;
  onToggleItinerary: (spot: PalawanSpot) => void;
  onShowOnMap: (spot: PalawanSpot) => void;
  onOpenDetail: (spot: PalawanSpot) => void;
}

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All Highlights' },
  { id: 'lagoon', label: 'Hidden Lagoons' },
  { id: 'beach', label: 'Top Beaches' },
  { id: 'resort', label: 'Island Resorts' },
  { id: 'eco-lodge', label: 'Eco-Lodges' },
];

export const HighlightsBento: React.FC<HighlightsBentoProps> = ({
  spots,
  activeCategory,
  onSelectCategory,
  currency,
  itineraryIds,
  onToggleItinerary,
  onShowOnMap,
  onOpenDetail,
}) => {
  const prioritized = spots.filter((s) => s.featuredInOffers);
  const pool = prioritized.length >= 3 ? prioritized : spots;

  /**
   * Three at a time — one clean row on desktop, two on tablet, one per page on
   * a phone. The page resets whenever the filter changes so the strip never
   * becomes an endless scroll.
   */
  const PAGE_SIZE = 3;
  const [visible, setVisible] = useState(PAGE_SIZE);
  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [activeCategory, spots]);

  const featuredCards = pool.slice(0, visible);
  const remaining = Math.max(0, pool.length - featuredCards.length);

  return (
    <section id="highlights" className="no-print py-7 sm:py-10">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-col gap-3.5 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
          <div className="min-w-0">
            <div className={`${SECTION_LABEL} flex items-center gap-1.5`}>
              <LayoutGrid size={14} strokeWidth={ICON_STROKE} className="shrink-0" />
              Curated Palawan Collection
            </div>
            <h2 className="mt-1.5 font-display text-[clamp(1.5rem,3vw,2.15rem)] font-extrabold leading-[1.08] tracking-tight text-[#F8FAFC] [text-wrap:balance]">
              Top-rated beaches, lagoons &amp;{' '}
              <span className="font-editorial font-medium italic text-[#E8EEF7]">
                verified stays.
              </span>
            </h2>
          </div>

          {/* Filter group: scrollable on phones, wrapped pill-track from sm up */}
          <div className="no-scrollbar -mx-4 flex items-center gap-1 overflow-x-auto px-4 py-0.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:rounded-xl sm:border sm:border-white/10 sm:bg-white/[0.04] sm:p-1">
            {FILTER_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectCategory(tab.id)}
                  className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-[11.5px] font-semibold transition-colors ${
                    active
                      ? 'bg-white/[0.16] text-[#F8FAFC]'
                      : 'text-[#94A3B8] hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {featuredCards.length > 0 ? (
          <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {featuredCards.map((spot, index) => (
              <SpotCard
                key={spot.id}
                spot={spot}
                currency={currency}
                inTrip={itineraryIds.has(spot.id)}
                onToggleItinerary={onToggleItinerary}
                onOpenDetail={onOpenDetail}
                onFocusSpot={() => onShowOnMap(spot)}
                variant="featured"
                index={index}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center text-sm text-[#94A3B8]">
            No highlights match this filter—try selecting All Highlights or another island hub.
          </div>
        )}

        {featuredCards.length > 0 && remaining > 0 && (
          <div className="mt-5 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => setVisible((count) => count + PAGE_SIZE)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] transition-colors hover:bg-white/[0.12]"
            >
              Show {Math.min(PAGE_SIZE, remaining)} more places
              <ChevronDown size={ICON_ACTION} strokeWidth={ICON_STROKE} />
            </button>
            <span className="text-[11px] tabular-nums text-[#64748B]">
              Showing {featuredCards.length} of {pool.length}
            </span>
          </div>
        )}
      </div>
    </section>
  );
};
