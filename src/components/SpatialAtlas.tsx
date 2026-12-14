import React from 'react';
import { Search, X } from 'lucide-react';
import { PALAWAN_HUBS } from '../data/palawanData';
import { Currency, FilterTab, HubId, PalawanSpot } from '../types/palawan';
import { PalawanMapLazy } from './PalawanMapLazy';
import { SpotCard } from './SpotCard';

interface SpatialAtlasProps {
  spots: PalawanSpot[];
  selectedHub: HubId;
  onSelectHub: (hub: HubId) => void;
  activeCategory: FilterTab;
  onSelectCategory: (cat: FilterTab) => void;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  focusedSpotId: string | null;
  onFocusSpot: (spotId: string) => void;
  currency: Currency;
  itineraryIds: Set<string>;
  onToggleItinerary: (spot: PalawanSpot) => void;
  onOpenDetail: (spot: PalawanSpot) => void;
}

const CATEGORY_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All Types' },
  { id: 'lagoon', label: 'Lagoons' },
  { id: 'beach', label: 'Beaches' },
  { id: 'resort', label: 'Resorts' },
  { id: 'eco-lodge', label: 'Eco-Lodges' },
];

const QUICK_INTENTS = [
  { label: 'El Nido Lagoons', query: 'El Nido lagoon' },
  { label: 'Coron Lakes', query: 'Coron lake' },
  { label: 'Port Barton Turtles', query: 'turtle' },
  { label: 'Under $170 Stays', query: 'under 170' },
];

export const SpatialAtlas: React.FC<SpatialAtlasProps> = ({
  spots,
  selectedHub,
  onSelectHub,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchQueryChange,
  focusedSpotId,
  onFocusSpot,
  currency,
  itineraryIds,
  onToggleItinerary,
  onOpenDetail,
}) => {
  const activeHubInfo = PALAWAN_HUBS.find((h) => h.id === selectedHub);

  return (
    <section id="atlas" className="no-print py-10 sm:py-14">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Atlas Command Header */}
        <div className="mb-7 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 min-w-0">
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#2DD4BF]">
                Interactive Spatial Atlas · OpenFreeMap Street, Satellite &amp; Dark
              </div>
              <h2 className="mt-1 font-display text-2xl sm:text-[34px] font-extrabold tracking-tight text-white leading-[1.1] [text-wrap:balance]">
                {activeHubInfo ? (
                  <>
                    Exploring{' '}
                    <span className="font-editorial italic font-medium text-[#2DD4BF]">
                      {activeHubInfo.name}
                    </span>
                  </>
                ) : (
                  <>
                    Palawan{' '}
                    <span className="font-editorial italic font-medium text-[#2DD4BF]">
                      island-hopping
                    </span>{' '}
                    atlas.
                  </>
                )}
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-300 max-w-2xl">
                {activeHubInfo
                  ? `${activeHubInfo.summary} (${activeHubInfo.accessTip})`
                  : 'Select any destination card for full media, GPS, direct booking, and social channels—or track pins live on the map.'}
              </p>
            </div>

            {/* Search Input + Wrapped Quick Intents (No Horizontal Scroll) */}
            <div className="w-full lg:w-[410px] shrink-0 min-w-0">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchQueryChange(e.target.value)}
                  placeholder="Search spot, lagoon, stay, or 'under 170'..."
                  aria-label="Filter Palawan atlas spots"
                  className="w-full pl-11 pr-10 py-3 rounded-full bg-[#0D1F38] border border-white/15 text-xs font-medium text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]/35 shadow-xs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchQueryChange('')}
                    aria-label="Clear search query"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] pl-1">
                <span className="text-slate-400 shrink-0">Quick:</span>
                {QUICK_INTENTS.map((intent) => (
                  <button
                    key={intent.label}
                    type="button"
                    onClick={() => onSearchQueryChange(intent.query)}
                    className="text-slate-300 hover:text-[#2DD4BF] font-medium underline underline-offset-2 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    {intent.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Hub & Category Control Strip: Clean Wrapped Grids on Mobile (Zero Horizontal Scroll) */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-4 border-t border-white/10 min-w-0">
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={() => onSelectHub('all')}
                className={`px-3.5 py-2 rounded-xl sm:rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center ${
                  selectedHub === 'all'
                    ? 'bg-[#0D9488] text-white'
                    : 'bg-[#0D1F38] text-slate-300 hover:text-white border border-white/12'
                }`}
              >
                All Hubs
              </button>
              {PALAWAN_HUBS.map((hub) => (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => onSelectHub(hub.id)}
                  className={`px-3.5 py-2 rounded-xl sm:rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center ${
                    selectedHub === hub.id
                      ? 'bg-[#0D9488] text-white'
                      : 'bg-[#0D1F38] text-slate-300 hover:text-white border border-white/12'
                  }`}
                >
                  {hub.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1 p-1.5 bg-[#0D1F38] rounded-2xl sm:rounded-full border border-white/12 min-w-0">
              {CATEGORY_TABS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl sm:rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center ${
                    activeCategory === cat.id
                      ? 'bg-[#0D9488] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
              <span className="col-span-2 sm:col-span-1 text-center text-xs text-slate-300 tabular-nums px-2.5 py-1 whitespace-nowrap">
                {spots.length} {spots.length === 1 ? 'place' : 'places'}
              </span>
            </div>
          </div>
        </div>

        {/* Split-Screen Spatial Atlas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start min-w-0">
          {/* Card column: 1-up on phones, 2-up on tablets, 6/12 beside the map on desktop */}
          <div className="grid grid-cols-1 gap-4 min-w-0 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-2">
            {spots.length === 0 ? (
              <div className="sm:col-span-2 bg-[#0D1F38] rounded-[26px] border border-white/12 p-10 text-center spatial-card-depth">
                <p className="font-display text-base font-bold text-white">
                  No verified stops match your filter
                </p>
                <p className="text-xs text-slate-300 mt-1">
                  Reset your hub, category, or search filter to explore all verified Palawan places.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onSelectHub('all');
                    onSelectCategory('all');
                    onSearchQueryChange('');
                  }}
                  className="mt-4 px-5 py-2.5 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              spots.map((spot, index) => (
                <div
                  key={spot.id}
                  className={`rounded-[22px] transition-shadow ${
                    focusedSpotId === spot.id ? 'ring-2 ring-[#2DD4BF]/40' : ''
                  }`}
                >
                  <SpotCard
                    spot={spot}
                    currency={currency}
                    inTrip={itineraryIds.has(spot.id)}
                    onToggleItinerary={onToggleItinerary}
                    onOpenDetail={onOpenDetail}
                    onFocusSpot={onFocusSpot}
                    index={index}
                  />
                </div>
              ))
            )}
          </div>

          {/* Right 6 Columns: Sticky Full-Height Open-Source Map */}
          <div className="lg:col-span-6 lg:sticky lg:top-20 min-w-0" id="palawan-map-container">
            <PalawanMapLazy
              spots={spots}
              selectedHub={selectedHub}
              focusedSpotId={focusedSpotId}
              itineraryIds={itineraryIds}
              onFocusSpot={onFocusSpot}
              onToggleItinerary={onToggleItinerary}
              onOpenDetail={onOpenDetail}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
