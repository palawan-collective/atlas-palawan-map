import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Bookmark,
  Clock,
  Compass,
  Film,
  MapPin,
  ShieldCheck,
  Star,
  Sun,
  Wallet,
} from 'lucide-react';
import { Currency, FilterTab, PalawanSpot } from '../types/palawan';
import { formatCount, formatNightlyRate } from '../utils/currency';
import { PalawanImage } from './PalawanImage';
import { SpotActionLinks } from './SpotActionLinks';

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

  const formatRate = (usd?: number) => formatNightlyRate(usd, currency);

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
            {featuredCards.map((spot) => {
              const inTrip = itineraryIds.has(spot.id);
              const nightlyRate = formatRate(spot.priceUsd);

              return (
                <motion.article
                  key={spot.id}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => onOpenDetail(spot)}
                  className="bg-[#0D1F38] rounded-[26px] p-3.5 border border-white/12 spatial-card-depth flex flex-col justify-between cursor-pointer group min-w-0 overflow-hidden"
                >
                  <div className="min-w-0">
                    {/* Photo Frame + Top-Right Bookmark Affordance */}
                    <div className="relative aspect-[16/10] rounded-[18px] overflow-hidden bg-[#132B4D]">
                      <PalawanImage
                        src={spot.imageUrl}
                        alt={spot.name}
                        theme={spot.category}
                        className="w-full h-full group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061224]/75 via-transparent to-[#061224]/25" />

                      {spot.videoUrl && (
                        <span className="absolute top-3 left-3 spatial-glass-dark text-white px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 border border-white/15">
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
                        aria-label={
                          inTrip ? `Remove ${spot.name} from trip` : `Save ${spot.name} to trip`
                        }
                        title={inTrip ? 'Saved in Trip' : 'Save to Trip'}
                        className={`absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer shadow-sm border ${
                          inTrip
                            ? 'bg-[#0D9488] border-[#2DD4BF] text-white'
                            : 'spatial-glass-dark hover:bg-[#132B4D] border-white/25 text-white'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${inTrip ? 'fill-current' : ''}`} />
                      </button>

                      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-[11px] text-white font-medium">
                        <span className="inline-flex items-center gap-1 truncate min-w-0">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" />
                          <span className="truncate">{spot.verification.registryKind}</span>
                        </span>
                      </div>
                    </div>

                    {/* Title & Rating */}
                    <div className="pt-3.5 px-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-300 min-w-0">
                        <span className="truncate font-medium">
                          {spot.hubName} · {spot.categoryLabel}
                        </span>
                        <span
                          className="inline-flex items-center gap-1 font-semibold text-white tabular-nums shrink-0"
                          title={
                            spot.verification.ratingsVerified
                              ? `Verified rating source: ${spot.verification.ratingSource}`
                              : 'Editorial score — not sourced from a review platform'
                          }
                        >
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          {spot.rating > 0 ? spot.rating.toFixed(1) : '—'}
                          {spot.verification.ratingsVerified && spot.reviewCount > 0 && (
                            <span className="text-slate-400 font-normal">
                              ({formatCount(spot.reviewCount)})
                            </span>
                          )}
                          {!spot.verification.ratingsVerified && (
                            <span className="text-[10px] font-normal uppercase tracking-wide text-slate-400">
                              editorial
                            </span>
                          )}
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-bold text-white mt-1 leading-snug truncate">
                        {spot.name}
                      </h3>

                      <p className="mt-1.5 text-xs text-slate-300 leading-relaxed line-clamp-2">
                        {spot.description}
                      </p>

                      {/* Uniform 2x2 Table-Stacked Coastal Telemetry Grid */}
                      <div className="mt-3.5 grid grid-cols-2 gap-2">
                        <div className="rounded-xl bg-[#132B4D] border border-white/10 px-2.5 py-2 flex items-center gap-2 min-w-0">
                          <Clock className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" />
                          <div className="min-w-0">
                            <div className="text-[10px] text-slate-400">Best Time</div>
                            <div className="text-[11px] font-semibold text-white truncate">
                              {spot.bestTime}
                            </div>
                          </div>
                        </div>

                        <div className="rounded-xl bg-[#132B4D] border border-white/10 px-2.5 py-2 flex items-center gap-2 min-w-0">
                          <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                          <div className="min-w-0">
                            <div className="text-[10px] text-slate-400">Conditions</div>
                            <div className="text-[11px] font-semibold text-white truncate">
                              {spot.avgTemp || '29°C · Clear'}
                            </div>
                          </div>
                        </div>

                        <div className="rounded-xl bg-[#132B4D] border border-white/10 px-2.5 py-2 flex items-center gap-2 min-w-0">
                          <Compass className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                          <div className="min-w-0">
                            <div className="text-[10px] text-slate-400">Duration</div>
                            <div className="text-[11px] font-semibold text-white truncate">
                              {spot.duration || spot.accessMode || 'Half-day'}
                            </div>
                          </div>
                        </div>

                        <div className="rounded-xl bg-[#132B4D] border border-white/10 px-2.5 py-2 flex items-center gap-2 min-w-0">
                          <Wallet className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                          <div className="min-w-0">
                            <div className="text-[10px] text-slate-400">Rate / Fee</div>
                            <div className="text-[11px] font-semibold text-white tabular-nums truncate">
                              {nightlyRate || spot.feeNote}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Uniform Table-Stacked Links + Bottom Actions */}
                  <div className="mt-4 pt-3.5 border-t border-white/10 px-1 space-y-3 min-w-0">
                    <SpotActionLinks
                      bookingLinks={spot.bookingLinks}
                      socialLinks={spot.socialLinks}
                      variant="compact"
                    />

                    <div
                      className="flex items-center justify-between gap-2 pt-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onShowOnMap(spot)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-[#2DD4BF] cursor-pointer whitespace-nowrap"
                      >
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>View on map</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenDetail(spot)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Open Card</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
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
