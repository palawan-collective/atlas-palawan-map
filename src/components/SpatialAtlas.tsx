import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  LayoutGrid,
  MapIcon,
  Map as MapTabIcon,
  Search,
  X,
} from 'lucide-react';
import { PALAWAN_HUBS } from '../data/palawanData';
import { Currency, FilterTab, HubId, PalawanSpot } from '../types/palawan';
import { PalawanMapLazy } from './PalawanMapLazy';
import { SpotCard } from './SpotCard';
import { ICON_ACTION, ICON_META, ICON_STROKE, SECTION_LABEL } from './ui/glass';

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

/** Browse groups: a hub's stops split by what they are, so no list runs long. */
const GROUPS: { id: 'water' | 'stay' | 'food'; label: string; match: (s: PalawanSpot) => boolean }[] =
  [
    { id: 'water', label: 'Lagoons & beaches', match: (s) => s.category === 'lagoon' || s.category === 'beach' },
    { id: 'stay', label: 'Places to stay', match: (s) => s.category === 'resort' || s.category === 'eco-lodge' },
    { id: 'food', label: 'Food & guides', match: (s) => s.category === 'resort' && Boolean(s.priceUsd) },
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

  /**
   * Paginate instead of dumping 25 cards into one column. Three at a time keeps
   * the map in view on a phone; the window resets whenever the filters change.
   */
  const PAGE_SIZE = 3;
  const [visible, setVisible] = useState(PAGE_SIZE);
  /**
   * Phone console: Map (pins only), List (grouped, short) or Saved (the trip).
   * Desktop ignores this and shows cards beside the map.
   */
  const [mobileView, setMobileView] = useState<'map' | 'list' | 'saved'>('map');
  const [grouped, setGrouped] = useState(true);
  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [selectedHub, activeCategory, searchQuery]);

  // A spot focused from the map or another section must be visible even if it
  // sits beyond the current page — grow the window to include it.
  useEffect(() => {
    if (!focusedSpotId) return;
    const index = spots.findIndex((spot) => spot.id === focusedSpotId);
    if (index >= 0) {
      setVisible((count) => (index < count ? count : Math.ceil((index + 1) / PAGE_SIZE) * PAGE_SIZE));
    }
  }, [focusedSpotId, spots]);

  const savedSpots = spots.filter((spot) => itineraryIds.has(spot.id));
  const listSource =
    mobileView === 'saved' ? savedSpots : mobileView === 'list' ? spots : spots;

  const visibleSpots = listSource.slice(0, visible);
  const remaining = Math.max(0, listSource.length - visibleSpots.length);

  // Group the visible window so each list block stays 2–4 cards tall.
  const groupedSections = GROUPS.map((group) => ({
    ...group,
    spots: visibleSpots.filter((spot) => group.match(spot)),
  })).filter((group) => group.spots.length > 0);

  return (
    <section id="atlas" className="no-print py-8 sm:py-11">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Atlas Command Header */}
        <div className="mb-7 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 min-w-0">
            <div className="min-w-0">
              <div className={`${SECTION_LABEL} flex items-center gap-1.5`}>
                <MapIcon size={14} strokeWidth={ICON_STROKE} className="shrink-0 text-[#7DD3FC]" />
                Interactive Spatial Atlas
              </div>
              <h2 className="mt-1.5 font-display text-[clamp(1.5rem,3vw,2.15rem)] font-extrabold leading-[1.08] tracking-tight text-[#F8FAFC] [text-wrap:balance]">
                {activeHubInfo ? (
                  <>
                    Exploring{' '}
                    <span className="font-editorial font-medium italic text-[#E8EEF7]">
                      {activeHubInfo.name}
                    </span>
                  </>
                ) : (
                  <>
                    Palawan{' '}
                    <span className="font-editorial font-medium italic text-[#E8EEF7]">
                      island-hopping
                    </span>{' '}
                    atlas.
                  </>
                )}
              </h2>
              <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-[#94A3B8] sm:text-[13px]">
                {activeHubInfo
                  ? `${activeHubInfo.summary} (${activeHubInfo.accessTip})`
                  : 'Select any destination card for full media, GPS, direct booking, and social channels—or track pins live on the map.'}
              </p>
            </div>

            {/* Search Input + Wrapped Quick Intents (No Horizontal Scroll) */}
            <div className="w-full lg:w-[410px] shrink-0 min-w-0">
              <div className="relative">
                <Search size={ICON_META} strokeWidth={ICON_STROKE} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchQueryChange(e.target.value)}
                  placeholder="Search spot, lagoon, stay, or 'under 170'..."
                  aria-label="Filter Palawan atlas spots"
                  className="w-full rounded-xl border border-white/10 bg-[#080E1C]/85 py-2.5 pl-10 pr-10 text-xs font-medium text-[#F8FAFC] placeholder:text-[#64748B] backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-white/25"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchQueryChange('')}
                    aria-label="Clear search query"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] transition-colors hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 pl-1 text-[11px]">
                <span className="shrink-0 text-[#64748B]">Quick:</span>
                {QUICK_INTENTS.map((intent) => (
                  <button
                    key={intent.label}
                    type="button"
                    onClick={() => onSearchQueryChange(intent.query)}
                    className="whitespace-nowrap font-medium text-[#94A3B8] underline underline-offset-2 transition-colors hover:text-white"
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
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center ${
                  selectedHub === 'all'
                    ? 'bg-white/[0.16] text-[#F8FAFC]'
                    : 'border border-white/10 bg-white/[0.03] text-[#94A3B8] hover:border-white/20 hover:text-white'
                }`}
              >
                All Hubs
              </button>
              {PALAWAN_HUBS.map((hub) => (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => onSelectHub(hub.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center ${
                    selectedHub === hub.id
                      ? 'bg-white/[0.16] text-[#F8FAFC]'
                      : 'border border-white/10 bg-white/[0.03] text-[#94A3B8] hover:border-white/20 hover:text-white'
                  }`}
                >
                  {hub.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1 sm:flex sm:flex-wrap min-w-0">
              {CATEGORY_TABS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl sm:rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center ${
                    activeCategory === cat.id
                      ? 'bg-white/[0.16] text-[#F8FAFC]'
                      : 'text-[#94A3B8] hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
              <span className="col-span-2 whitespace-nowrap px-2.5 py-1 text-center text-[11px] font-semibold tabular-nums text-[#94A3B8] sm:col-span-1">
                {spots.length} {spots.length === 1 ? 'place' : 'places'}
              </span>
            </div>
          </div>
        </div>

        {/* Phone console: one decision at a time — map, grouped list, or saved */}
        <div className="sticky top-[4.6rem] z-30 mb-4 flex items-center gap-1 rounded-xl border border-white/10 bg-[#080E1C]/90 p-1 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.55)] lg:hidden">
          {[
            { id: 'map' as const, label: 'Map', Icon: MapTabIcon, count: spots.length },
            { id: 'list' as const, label: 'List', Icon: LayoutGrid, count: spots.length },
            { id: 'saved' as const, label: 'Saved', Icon: Bookmark, count: savedSpots.length },
          ].map(({ id, label, Icon, count }) => {
            const active = mobileView === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setMobileView(id);
                  setVisible(PAGE_SIZE);
                }}
                aria-pressed={active}
                className={`flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg text-[12px] font-semibold transition-colors ${
                  active
                    ? 'bg-white/[0.16] text-[#F8FAFC]'
                    : 'text-[#94A3B8] hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <Icon size={ICON_META} strokeWidth={ICON_STROKE} className="shrink-0" />
                {label}
                <span className="tabular-nums text-[10.5px] text-[#64748B]">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Split-Screen Spatial Atlas. On phones the map comes first so pins are
            tappable immediately; from lg the cards sit left of a sticky map. */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-7 min-w-0">
          {/* Card column: 1-up on phones, 2-up on tablets, 6/12 beside the map on desktop */}
          <div
            className={`order-2 min-w-0 lg:order-1 lg:col-span-6 ${
              mobileView === 'map' ? 'hidden lg:block' : 'block'
            }`}
          >
            {listSource.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
                <p className="font-display text-base font-bold text-[#F8FAFC]">
                  {mobileView === 'saved'
                    ? 'No saved stops yet'
                    : 'No verified stops match your filter'}
                </p>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  {mobileView === 'saved'
                    ? 'Bookmark a place from the map and it will appear here with your trip.'
                    : 'Reset your hub, category, or search filter to explore all verified Palawan places.'}
                </p>
                {mobileView !== 'saved' && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectHub('all');
                      onSelectCategory('all');
                      onSearchQueryChange('');
                    }}
                    className="mt-4 inline-flex min-h-[42px] items-center rounded-xl bg-white px-5 text-xs font-bold text-[#070C18] hover:bg-[#F1F5F9]"
                  >
                    Reset All Filters
                  </button>
                )}
              </div>
            ) : grouped ? (
              <div className="space-y-5">
                {groupedSections.map((section) => (
                  <div key={section.id}>
                    <div className="mb-2 flex items-baseline justify-between gap-2 px-0.5">
                      <h3 className={SECTION_LABEL}>{section.label}</h3>
                      <span className="text-[10.5px] tabular-nums text-[#64748B]">
                        {section.spots.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                      {section.spots.map((spot, index) => (
                        <div
                          key={spot.id}
                          className={`rounded-[22px] transition-shadow ${
                            focusedSpotId === spot.id ? 'ring-2 ring-white/25' : ''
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
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                {visibleSpots.map((spot, index) => (
                  <div
                    key={spot.id}
                    className={`rounded-[22px] transition-shadow ${
                      focusedSpotId === spot.id ? 'ring-2 ring-white/25' : ''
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
                ))}
              </div>
            )}

            {(listSource.length > PAGE_SIZE || grouped) && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-0.5">
                <span className="text-[11px] tabular-nums text-[#64748B]">
                  Showing {visibleSpots.length} of {listSource.length}
                </span>
                <button
                  type="button"
                  onClick={() => setGrouped((value) => !value)}
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 text-[11px] font-semibold text-[#94A3B8] transition-colors hover:bg-white/[0.1] hover:text-white"
                >
                  {grouped ? 'View as flat list' : 'Group by type'}
                </button>
              </div>
            )}

            {spots.length > 0 && remaining > 0 && (
              <div className="flex flex-col items-center gap-2 pt-1 sm:col-span-2 lg:col-span-2">
                <button
                  type="button"
                  onClick={() => setVisible((count) => count + PAGE_SIZE)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] transition-colors hover:bg-white/[0.12]"
                >
                  Show {Math.min(PAGE_SIZE, remaining)} more stops
                  <ChevronDown size={ICON_ACTION} strokeWidth={ICON_STROKE} />
                </button>
                <span className="text-[11px] tabular-nums text-[#64748B]">
                  Showing {visibleSpots.length} of {spots.length}
                </span>
              </div>
            )}
          </div>

          {/* Right 6 Columns: Sticky Full-Height Open-Source Map */}
          <div
            className={`order-1 min-w-0 lg:order-2 lg:col-span-6 lg:sticky lg:top-20 ${
              mobileView === 'map' ? 'block' : 'hidden lg:block'
            }`}
            id="palawan-map-container"
          >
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
