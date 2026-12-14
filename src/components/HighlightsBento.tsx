import React from 'react';
import { Currency, FilterTab, PalawanSpot } from '../types/palawan';
import { SpotCard } from './SpotCard';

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
  const featuredCards = pool.slice(0, 3);

  return (
    <section id="highlights" className="no-print py-8 sm:py-12">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
          <div className="min-w-0">
            <div className="text-xs font-medium text-[#2DD4BF]">
              Curated Palawan Collection
            </div>
            <h2 className="mt-1 font-display text-2xl sm:text-[34px] font-extrabold tracking-tight text-white leading-[1.1] [text-wrap:balance]">
              Top-rated beaches, lagoons &amp;{' '}
              <span className="font-editorial italic font-medium text-[#2DD4BF]">
                verified stays.
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1 p-1.5 bg-[#0D1F38] rounded-2xl sm:rounded-full border border-white/12">
            {FILTER_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectCategory(tab.id)}
                  className={`px-3.5 py-2 rounded-xl sm:rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center ${
                    active
                      ? 'bg-[#0D9488] text-white shadow-xs'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {featuredCards.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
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
          <div className="bg-[#0D1F38] rounded-[26px] border border-white/12 p-8 text-center text-sm text-slate-300 spatial-card-depth">
            No highlights match this filter—try selecting All Highlights or another island hub.
          </div>
        )}
      </div>
    </section>
  );
};
