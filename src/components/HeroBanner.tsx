import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Compass,
  MapPin,
  Palmtree,
  ShieldCheck,
  Star,
  Sun,
  Users,
  Waves,
} from 'lucide-react';
import { HERO_IMAGE_URL, PALAWAN_HUBS } from '../data/palawanData';
import { FilterTab, HubId, PalawanSpot, TripSettings } from '../types/palawan';
import { PalawanImage } from './PalawanImage';

interface HeroBannerProps {
  spots: PalawanSpot[];
  selectedHub: HubId;
  onSelectHub: (hub: HubId) => void;
  activeCategory: FilterTab;
  onSelectCategory: (cat: FilterTab) => void;
  tripSettings: TripSettings;
  onUpdateTripSettings: (patch: Partial<TripSettings>) => void;
  onSearchSubmit: () => void;
  onOpenDetail: (spot: PalawanSpot) => void;
}

const CATEGORY_QUICK_TABS: { id: FilterTab; label: string; icon: typeof Waves }[] = [
  { id: 'lagoon', label: 'Lagoons', icon: Waves },
  { id: 'beach', label: 'Beaches', icon: Palmtree },
  { id: 'resort', label: 'Resorts', icon: Compass },
  { id: 'eco-lodge', label: 'Eco-Lodges', icon: Sun },
];

export const HeroBanner: React.FC<HeroBannerProps> = ({
  spots,
  selectedHub,
  onSelectHub,
  activeCategory,
  onSelectCategory,
  tripSettings,
  onUpdateTripSettings,
  onSearchSubmit,
  onOpenDetail,
}) => {
  const topExperiences = [...spots]
    .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    .slice(0, 3);

  return (
    <section id="top" className="no-print pt-4 pb-8">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-[28px] sm:rounded-[32px] overflow-hidden min-h-[540px] lg:min-h-[600px] flex flex-col justify-between p-4 sm:p-8 lg:p-10 border border-white/15 spatial-hero-depth"
        >
          {/* Full-Bleed Lagoon Scenic Backdrop */}
          <div className="absolute inset-0">
            <PalawanImage
              src={HERO_IMAGE_URL}
              alt="Big Lagoon limestone cliffs and emerald waters in El Nido, Palawan"
              theme="lagoon"
              className="w-full h-full"
              eager
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#051020]/96 via-[#07162B]/84 to-[#07162B]/68" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#061224]/95 via-[#071426]/35 to-[#061224]/45" />
          </div>

          {/* Top Bar Inside Vista */}
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 min-w-0">
            <div className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-white/90 font-medium min-w-0">
              <MapPin className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>Palawan Archipelago · Philippines</span>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>{spots.length} Verified Sites</span>
              </span>
            </div>

            <div className="spatial-glass-dark rounded-2xl px-3.5 py-2 border border-white/15 inline-flex items-center gap-2.5 text-white self-start sm:self-auto">
              <Sun className="w-4 h-4 text-amber-300 shrink-0" />
              <div className="text-xs leading-tight">
                <span className="font-semibold tabular-nums">29°C</span>
                <span className="text-white/75 ml-1.5">Peak Season · Dec – May</span>
              </div>
            </div>
          </div>

          {/* Middle Stage: Editorial Copy + Hub Matrix (Left) + Glass Preview Cards (Right) */}
          <div className="relative z-10 my-6 sm:my-7 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-center min-w-0">
            <div className="lg:col-span-7 text-white min-w-0">
              <h1 className="font-display text-[clamp(2rem,4.4vw,3.85rem)] font-extrabold tracking-tight leading-[1.05] [text-wrap:balance] max-w-2xl">
                Escape to{' '}
                <span className="font-editorial italic font-medium text-emerald-300">
                  Palawan’s
                </span>{' '}
                hidden coasts.
              </h1>

              <p className="mt-3.5 text-sm sm:text-[15px] text-white/85 leading-relaxed max-w-xl">
                Explore curated beaches, limestone lagoons, and verified island stays across Puerto
                Princesa, Port Barton, El Nido, and Coron—complete with open-source GPS maps,
                direct booking links, and offline itinerary exports.
              </p>

              {/* Interactive 4-Hub Selector Row */}
              <div className="mt-5">
                <div className="text-xs font-medium text-white/75 mb-2.5 flex items-center gap-3">
                  <span>Select Island Hub</span>
                  {selectedHub !== 'all' && (
                    <button
                      type="button"
                      onClick={() => onSelectHub('all')}
                      className="text-emerald-300 hover:underline font-semibold cursor-pointer"
                    >
                      Show All 4 Hubs
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PALAWAN_HUBS.map((hub) => {
                    const isActive = selectedHub === hub.id;
                    const count = spots.filter((s) => s.hub === hub.id).length;
                    return (
                      <motion.button
                        key={hub.id}
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          onSelectHub(hub.id);
                          onSearchSubmit();
                        }}
                        className={`text-left p-3 rounded-2xl border transition-all cursor-pointer min-w-0 ${
                          isActive
                            ? 'bg-[#0D9488] text-white border-[#2DD4BF]/60 shadow-lg'
                            : 'spatial-glass-dark text-white border-white/15 hover:bg-white/15'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 min-w-0">
                          <span className="font-display text-xs font-bold truncate">
                            {hub.name}
                          </span>
                          <ArrowRight
                            className={`w-3 h-3 shrink-0 ${
                              isActive ? 'text-white' : 'text-[#2DD4BF]'
                            }`}
                          />
                        </div>
                        <div
                          className={`mt-1 text-[11px] font-mono-tech tabular-nums truncate ${
                            isActive ? 'text-teal-50' : 'text-slate-300'
                          }`}
                        >
                          {count} stops · {hub.center[0].toFixed(1)}°N
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Floating Frosted Glass "Top Experiences" & "Explore Map" Previews */}
            <div className="lg:col-span-5 space-y-3 min-w-0">
              <div className="spatial-glass-dark rounded-[22px] p-4 border border-white/18 text-white min-w-0">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-display text-xs font-bold tracking-tight">
                    Top Rated Experiences
                  </span>
                  <button
                    type="button"
                    onClick={onSearchSubmit}
                    className="text-[11px] font-semibold text-emerald-300 hover:underline cursor-pointer"
                  >
                    View all
                  </button>
                </div>

                <div className="space-y-2">
                  {topExperiences.map((spot) => (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => onOpenDetail(spot)}
                      className="w-full text-left flex items-center gap-3 p-2 rounded-2xl bg-white/8 hover:bg-white/16 border border-white/10 transition-colors cursor-pointer group min-w-0"
                    >
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                        <PalawanImage
                          src={spot.imageUrl}
                          alt={spot.name}
                          theme={spot.category}
                          className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-xs font-bold text-white truncate">
                          {spot.name}
                        </div>
                        <div className="text-[11px] text-white/70 truncate mt-0.5">
                          {spot.hubName} · {spot.categoryLabel}
                        </div>
                      </div>
                      <div className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-amber-300 tabular-nums pr-1">
                        <Star className="w-3 h-3 fill-amber-300" />
                        <span>{spot.rating.toFixed(1)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('palawan-map-container');
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
                className="w-full text-left spatial-glass-dark rounded-[20px] px-4 py-3 border border-white/18 text-white flex items-center justify-between gap-3 hover:bg-white/15 transition-colors cursor-pointer group min-w-0"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
                    <Compass className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-xs font-bold truncate">
                      Interactive Open-Source Map
                    </div>
                    <div className="text-[11px] text-white/70 truncate">
                      MapLibre · Street, Satellite &amp; Dark · {spots.length} pins
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-emerald-300 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>

          {/* Bottom Frosted Glass Command Dock (Table-Stacked on Mobile, Single Row on XL) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit();
            }}
            className="relative z-10 spatial-glass rounded-[22px] p-3 border border-white/18 min-w-0"
          >
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 min-w-0">
              {/* Quick Category Buttons: 2x2 Grid on Mobile, Inline Row on SM+ */}
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 min-w-0">
                {CATEGORY_QUICK_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() =>
                        onSelectCategory(activeCategory === tab.id ? 'all' : tab.id)
                      }
                      className={`inline-flex items-center justify-center sm:justify-start gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#0D9488] text-white shadow-xs'
                          : 'bg-[#132B4D] hover:bg-[#193863] text-slate-200 border border-white/12'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Dates + Travelers + Primary Teal CTA */}
              <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 min-w-0">
                <div className="grid grid-cols-2 sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-[#132B4D] border border-white/12 text-xs min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Calendar className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" />
                    <input
                      type="date"
                      value={tripSettings.startDate}
                      onChange={(e) => onUpdateTripSettings({ startDate: e.target.value })}
                      className="w-full sm:w-[104px] bg-transparent text-[11px] font-semibold text-white [color-scheme:dark] focus:outline-none tabular-nums cursor-pointer min-w-0"
                      aria-label="Trip start date"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="hidden sm:inline text-slate-400">–</span>
                    <input
                      type="date"
                      value={tripSettings.endDate}
                      min={tripSettings.startDate}
                      onChange={(e) => onUpdateTripSettings({ endDate: e.target.value })}
                      className="w-full sm:w-[104px] bg-transparent text-[11px] font-semibold text-white [color-scheme:dark] focus:outline-none tabular-nums cursor-pointer min-w-0"
                      aria-label="Trip end date"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateTripSettings({
                        adults: tripSettings.adults >= 6 ? 1 : tripSettings.adults + 1,
                      })
                    }
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#132B4D] hover:bg-[#193863] border border-white/12 text-xs font-semibold text-white whitespace-nowrap cursor-pointer tabular-nums"
                  >
                    <Users className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" />
                    <span>{tripSettings.adults} Travelers</span>
                  </button>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Explore Atlas</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  );
};
