import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  ExternalLink,
  Film,
  MapPin,
  Maximize2,
  Navigation,
  Search,
  ShieldCheck,
  Star,
  Sun,
  Wallet,
  X,
} from 'lucide-react';
import { PALAWAN_HUBS } from '../data/palawanData';
import { Currency, FilterTab, HubId, PalawanSpot } from '../types/palawan';
import { formatCount, formatNightlyRate } from '../utils/currency';
import { PalawanImage } from './PalawanImage';
import { PalawanMapLazy } from './PalawanMapLazy';
import { SpotActionLinks } from './SpotActionLinks';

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
  const [expandedVerifyId, setExpandedVerifyId] = useState<string | null>(null);
  const activeHubInfo = PALAWAN_HUBS.find((h) => h.id === selectedHub);

  const formatPrice = (usd?: number) => formatNightlyRate(usd, currency);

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
          {/* Left 6 Columns: Uniform Table-Stacked Location Cards */}
          <div className="lg:col-span-6 space-y-4 min-w-0">
            {spots.length === 0 ? (
              <div className="bg-[#0D1F38] rounded-[26px] border border-white/12 p-10 text-center spatial-card-depth">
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
              spots.map((spot) => {
                const isFocused = focusedSpotId === spot.id;
                const inTrip = itineraryIds.has(spot.id);
                const nightlyRate = formatPrice(spot.priceUsd);
                const isExpanded = expandedVerifyId === spot.id;

                return (
                  <motion.article
                    key={spot.id}
                    layout="position"
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => onOpenDetail(spot)}
                    className={`bg-[#0D1F38] rounded-[26px] p-4 border transition-shadow duration-200 group spatial-card-depth cursor-pointer min-w-0 overflow-hidden ${
                      isFocused
                        ? 'border-[#2DD4BF] ring-2 ring-[#2DD4BF]/25'
                        : 'border-white/12'
                    }`}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-[185px_1fr] gap-4 items-stretch min-w-0">
                      {/* Photo Thumbnail + Top-Right Bookmark */}
                      <div className="rounded-[18px] overflow-hidden aspect-[16/10] sm:aspect-auto sm:min-h-[168px] relative bg-[#132B4D]">
                        <PalawanImage
                          src={spot.imageUrl}
                          alt={spot.name}
                          theme={spot.category}
                          className="w-full h-full group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                        />

                        {spot.videoUrl && (
                          <span className="absolute top-2.5 left-2.5 spatial-glass-dark text-white px-2 py-1 rounded-full text-[10px] font-semibold inline-flex items-center gap-1 border border-white/15">
                            <Film className="w-3 h-3 text-[#2DD4BF]" />
                            <span>Video</span>
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleItinerary(spot);
                          }}
                          aria-label={inTrip ? `Remove ${spot.name}` : `Save ${spot.name}`}
                          className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer shadow-sm border ${
                            inTrip
                              ? 'bg-[#0D9488] border-[#2DD4BF] text-white'
                              : 'spatial-glass-dark hover:bg-[#132B4D] border-white/25 text-white'
                          }`}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${inTrip ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      {/* Main Content */}
                      <div className="flex flex-col justify-between min-w-0">
                        <div className="min-w-0">
                          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300 min-w-0">
                            <span className="truncate font-medium">
                              {spot.hubName} · {spot.categoryLabel}
                            </span>
                            <span
                              className="inline-flex items-center gap-1 tabular-nums font-semibold text-white shrink-0"
                              title={
                                spot.verification.ratingsVerified
                                  ? `Verified rating source: ${spot.verification.ratingSource}`
                                  : 'Editorial score — not sourced from a review platform'
                              }
                            >
                              <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                              {spot.rating > 0 ? spot.rating.toFixed(1) : '—'}
                              {spot.verification.ratingsVerified && spot.reviewCount > 0 && (
                                <span className="text-slate-400 font-normal">
                                  ({formatCount(spot.reviewCount)})
                                </span>
                              )}
                            </span>
                          </div>

                          <h3 className="font-display text-base sm:text-[17px] font-bold text-white mt-1 leading-snug truncate">
                            {spot.name}
                          </h3>

                          <div className="text-[11px] text-slate-300 flex items-center gap-1 mt-0.5 min-w-0">
                            <MapPin className="w-3 h-3 text-[#2DD4BF] shrink-0" />
                            <span className="truncate">{spot.locationLabel}</span>
                          </div>

                          <p className="text-xs text-slate-300 mt-2 leading-relaxed line-clamp-2">
                            {spot.description}
                          </p>
                        </div>

                        {/* Uniform 2x2 Table-Stacked Coastal Telemetry Grid */}
                        <div className="mt-3 grid grid-cols-2 gap-1.5 min-w-0">
                          <div className="rounded-xl bg-[#132B4D] border border-white/10 px-2.5 py-1.5 flex items-center gap-1.5 min-w-0">
                            <Clock className="w-3 h-3 text-[#2DD4BF] shrink-0" />
                            <div className="min-w-0">
                              <div className="text-[9px] text-slate-400">Best Time</div>
                              <div className="text-[11px] font-semibold text-white truncate">
                                {spot.bestTime}
                              </div>
                            </div>
                          </div>

                          <div className="rounded-xl bg-[#132B4D] border border-white/10 px-2.5 py-1.5 flex items-center gap-1.5 min-w-0">
                            <Sun className="w-3 h-3 text-amber-300 shrink-0" />
                            <div className="min-w-0">
                              <div className="text-[9px] text-slate-400">Conditions</div>
                              <div className="text-[11px] font-semibold text-white truncate">
                                {spot.avgTemp || '29°C · Clear'}
                              </div>
                            </div>
                          </div>

                          <div className="rounded-xl bg-[#132B4D] border border-white/10 px-2.5 py-1.5 flex items-center gap-1.5 min-w-0">
                            <Compass className="w-3 h-3 text-sky-300 shrink-0" />
                            <div className="min-w-0">
                              <div className="text-[9px] text-slate-400">Duration</div>
                              <div className="text-[11px] font-semibold text-white truncate">
                                {spot.duration || spot.accessMode || 'Half-day'}
                              </div>
                            </div>
                          </div>

                          <div className="rounded-xl bg-[#132B4D] border border-white/10 px-2.5 py-1.5 flex items-center gap-1.5 min-w-0">
                            <Wallet className="w-3 h-3 text-emerald-300 shrink-0" />
                            <div className="min-w-0">
                              <div className="text-[9px] text-slate-400">Rate / Fee</div>
                              <div className="text-[11px] font-semibold text-white tabular-nums truncate">
                                {nightlyRate || spot.feeNote}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Uniform Table-Stacked Website, Booking.com, Agoda, Airbnb + Facebook, Instagram, TikTok Strip */}
                    <div className="mt-3.5 pt-3 border-t border-white/10 space-y-3 min-w-0">
                      <SpotActionLinks
                        bookingLinks={spot.bookingLinks}
                        socialLinks={spot.socialLinks}
                        variant="compact"
                      />

                      <div
                        className="flex flex-wrap items-center justify-between gap-2 pt-0.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <button
                            type="button"
                            onClick={() => onFocusSpot(spot.id)}
                            className="inline-flex items-center gap-1 font-semibold text-slate-300 hover:text-[#2DD4BF] cursor-pointer whitespace-nowrap"
                          >
                            <Navigation className="w-3.5 h-3.5" />
                            <span>View on map</span>
                          </button>

                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>

                          <button
                            type="button"
                            onClick={() => setExpandedVerifyId(isExpanded ? null : spot.id)}
                            className="inline-flex items-center gap-1 font-semibold text-emerald-300 hover:text-emerald-200 cursor-pointer whitespace-nowrap"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Provenance</span>
                            {isExpanded ? (
                              <ChevronUp className="w-3 h-3" />
                            ) : (
                              <ChevronDown className="w-3 h-3" />
                            )}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenDetail(spot)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Maximize2 className="w-3 h-3" />
                          <span>Open Card</span>
                        </button>
                      </div>
                    </div>

                    {/* Expandable Verification Record */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                          onClick={(e) => e.stopPropagation()}
                          className="mt-3.5 pt-3.5 border border-white/12 bg-[#132B4D] rounded-2xl p-3.5 text-xs text-slate-200 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-white">
                              {spot.verification.registryKind}
                            </span>
                            <span className="font-mono-tech text-[11px] text-slate-300">
                              Audited {spot.verification.lastChecked} · {spot.lat.toFixed(4)}°N,{' '}
                              {spot.lng.toFixed(4)}°E
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                            <div>
                              <span className="text-slate-400">Authority: </span>
                              <span className="font-medium text-white">
                                {spot.verification.authority}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400">Access: </span>
                              <span className="font-medium text-white">
                                {spot.accessMode || spot.verification.coordinateSource}
                              </span>
                            </div>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-relaxed">
                            {spot.verification.fieldNote}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-semibold">
                            <a
                              href={`https://www.openstreetmap.org/?mlat=${spot.lat}&mlon=${spot.lng}#map=15/${spot.lat}/${spot.lng}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[#2DD4BF] hover:underline"
                            >
                              <span>Inspect on OpenStreetMap</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.article>
                );
              })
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
