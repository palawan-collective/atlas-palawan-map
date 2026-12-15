import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BadgeCheck,
  BedDouble,
  Calendar,
  Palmtree,
  Sparkles,
  Sun,
  Trees,
  Users,
  Waves,
} from 'lucide-react';
import { HERO_IMAGES, PALAWAN_HUBS } from '../data/palawanData';
import { EditorialConfig, FilterTab, HubId, PalawanSpot, TripSettings } from '../types/palawan';
import { PalawanImage } from './PalawanImage';
import { ICON_ACTION, ICON_META, ICON_STROKE, SECTION_LABEL_ON_PHOTO } from './ui/glass';

interface HeroBannerProps {
  spots: PalawanSpot[];
  selectedHub: HubId;
  onSelectHub: (hub: HubId) => void;
  activeCategory: FilterTab;
  onSelectCategory: (cat: FilterTab) => void;
  tripSettings: TripSettings;
  onUpdateTripSettings: (patch: Partial<TripSettings>) => void;
  onSearchSubmit: () => void;
  editorialConfig?: EditorialConfig;
}

type CategoryTab = { id: Exclude<FilterTab, 'all'>; label: string; icon: typeof Waves };

const CATEGORY_TABS: CategoryTab[] = [
  { id: 'lagoon', label: 'Lagoons', icon: Waves },
  { id: 'beach', label: 'Beaches', icon: Palmtree },
  { id: 'resort', label: 'Resorts', icon: BedDouble },
  { id: 'eco-lodge', label: 'Eco-Lodges', icon: Trees },
];

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: '2-digit',
  day: '2-digit',
  year: 'numeric',
});

const formatDate = (value: string): string => {
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? value : dateFormatter.format(parsed);
};

/**
 * Editorial hero: kicker row, two-line headline, island-hub quick-jump strip and
 * the unified search/filter console. The scenic plate is full-bleed behind it.
 */
export const HeroBanner: React.FC<HeroBannerProps> = ({
  spots,
  selectedHub,
  onSelectHub,
  activeCategory,
  onSelectCategory,
  tripSettings,
  onUpdateTripSettings,
  onSearchSubmit,
  editorialConfig,
}) => {
  /**
   * The hero is chosen by the hub you are browsing — never at random and never
   * inside a carousel. Coron gets its own photograph; every other hub falls
   * back to the El Nido plate. Two pre-cropped files are served so a phone
   * never gets a landscape sliver of sky.
   */
  const hero = HERO_IMAGES[selectedHub] ?? HERO_IMAGES.default;

  return (
    <section id="top" className="no-print relative isolate pb-6 pt-1 sm:pb-8">
      {/* Full-bleed scenic plate. Kept inside the hero's own stacking context
          (isolate + z-0) so it can never fall behind the page canvas. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[100svh] max-h-[760px] overflow-hidden sm:h-[660px] lg:h-[720px]">
        {/* Phone gets the 4:5 crop, tablet/desktop the 16:9 crop. Both are <img>
            elements with explicit dimensions-free object-cover, so there is no
            layout shift when they decode. */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${selectedHub}-tall`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="absolute inset-0 sm:hidden"
          >
            <PalawanImage
              src={hero.tall}
              alt={hero.alt}
              theme="lagoon"
              className="h-full w-full motion-safe:animate-hero-drift"
              eager
              focalPoint="50% 50%"
            />
          </motion.div>
        </AnimatePresence>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${selectedHub}-wide`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="absolute inset-0 hidden sm:block"
          >
            <PalawanImage
              src={hero.wide}
              alt={hero.alt}
              theme="lagoon"
              className="h-full w-full motion-safe:animate-hero-drift"
              eager
              focalPoint={hero.focal}
            />
          </motion.div>
        </AnimatePresence>

        {/*
          No full-bleed scrim. A wash dark enough to carry body text also erases
          the photograph, so the two jobs are split: the image stays untouched
          here, and the copy sits in its own glass panel below. Only two light
          fades remain — one so the sticky header reads, one to join the page.
        */}
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#070C18]/85 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#070C18] to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        {/*
          The copy sits in its own light glass panel — no full-bleed wash — so
          the photograph stays visible around and (at 32% ink) through it. Two
          things keep it from reading as a black box: the alpha stays low, and
          the panel starts below the sticky-header fade so the two never stack.
          Legibility over bright water comes from text shadows, not from
          darkening the picture.
        */}
        <div className="mt-12 max-w-2xl rounded-2xl border border-white/12 bg-[#080E1C]/32 p-4 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.10)] sm:mt-20 sm:p-6">
        {/* Kicker */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11.5px] font-medium text-[#CBD5E1] [text-shadow:0_1px_8px_rgba(3,7,18,0.9)]"
        >
          <span className="inline-flex items-center gap-1.5">
            <Sparkles
              size={ICON_META}
              strokeWidth={ICON_STROKE}
              className="shrink-0 text-[#7DD3FC]"
            />
            Palawan Archipelago
          </span>
          <span aria-hidden="true" className="text-[#334155]">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheck
              size={ICON_META}
              strokeWidth={ICON_STROKE}
              className="shrink-0 text-[#7DD3FC]"
            />
            <span className="tabular-nums">{spots.length} Verified Sites</span>
          </span>
          <span aria-hidden="true" className="text-[#334155]">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sun
              size={ICON_META}
              strokeWidth={ICON_STROKE}
              className="shrink-0 text-[#F59E0B]"
            />
            <span className="tabular-nums">29°C</span>
            <span className="text-[#64748B]">·</span>
            {editorialConfig?.seasonNote || 'Dec–May Peak Season'}
          </span>
        </motion.div>

        {/* Headline + subcopy */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="mt-3"
        >
          <h1 className="font-display text-[clamp(1.85rem,8.4vw,3.6rem)] font-extrabold leading-[1.04] tracking-tight text-[#F8FAFC] [text-wrap:balance] [text-shadow:0_2px_14px_rgba(3,7,18,0.85),0_1px_3px_rgba(3,7,18,0.9)] sm:leading-[1.02]">
            Escape to Palawan&rsquo;s{' '}
            <span className="font-editorial font-medium italic text-[#E8EEF7]">
              hidden coasts.
            </span>
          </h1>
          <p className="mt-3.5 max-w-xl text-[13px] leading-relaxed text-[#CBD5E1] [text-shadow:0_1px_10px_rgba(3,7,18,0.9)] sm:text-[13.5px]">
            Explore curated beaches, limestone lagoons, and verified island stays across Puerto
            Princesa, Port Barton, El Nido, and Coron—complete with open-source GPS maps, direct
            booking links, and offline itinerary exports.
          </p>

          {editorialConfig?.heroDispatchLabel && (
            <a
              href="#stories"
              className="mt-4 inline-flex max-w-full items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-[11.5px] font-medium text-[#E2E8F0] transition-colors hover:bg-white/[0.12] hover:text-white"
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" aria-hidden="true" />
              <span className="min-w-0 truncate">{editorialConfig.heroDispatchLabel}</span>
              <ArrowRight size={13} strokeWidth={ICON_STROKE} className="shrink-0 text-[#7DD3FC]" />
            </a>
          )}
        </motion.div>
        </div>

        {/* Island hub quick-jump strip */}
        <div className="mt-8 sm:mt-11">
          <div className="mb-2.5 flex items-center justify-between gap-3">
            <h2 className={SECTION_LABEL_ON_PHOTO}>Select Island Hub</h2>
            {selectedHub !== 'all' && (
              <button
                type="button"
                onClick={() => onSelectHub('all')}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#CBD5E1] underline-offset-4 [text-shadow:0_1px_8px_rgba(3,7,18,0.9)] transition-colors hover:text-white hover:underline"
              >
                Show all hubs
                <ArrowRight size={14} strokeWidth={ICON_STROKE} />
              </button>
            )}
          </div>

          {/* Mobile: swipeable track with a peek of the next card */}
          <div className="no-scrollbar snap-hubs -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-2.5 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {PALAWAN_HUBS.map((hub) => {
              const isActive = selectedHub === hub.id;
              const count = spots.filter((s) => s.hub === hub.id).length;
              return (
                <motion.button
                  key={hub.id}
                  type="button"
                  whileTap={{ scale: 0.99 }}
                  onClick={() => {
                    onSelectHub(hub.id);
                    onSearchSubmit();
                  }}
                  aria-pressed={isActive}
                  className={`min-h-[62px] min-w-[155px] shrink-0 rounded-xl border p-3 text-left backdrop-blur-md transition-colors sm:min-h-0 sm:min-w-0 ${
                    isActive
                      ? 'border-white/30 bg-[#080E1C]/75'
                      : 'border-white/15 bg-[#080E1C]/60 hover:border-white/25 hover:bg-[#080E1C]/70'
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate font-display text-[12.5px] font-bold text-[#F8FAFC] [text-shadow:0_1px_8px_rgba(3,7,18,0.85)]">
                      {hub.name}
                    </span>
                    <ArrowRight
                      size={ICON_META}
                      strokeWidth={ICON_STROKE}
                      className="shrink-0 text-[#CBD5E1]"
                    />
                  </span>
                  <span className="mt-1 block truncate text-[11px] tabular-nums text-[#CBD5E1] [text-shadow:0_1px_8px_rgba(3,7,18,0.85)]">
                    {count} stops · {hub.center[0].toFixed(1)}° N
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Unified search & filter console */}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSearchSubmit();
          }}
          className="mt-4 rounded-2xl border border-white/10 bg-[#080E1C]/55 p-2 shadow-[0_20px_50px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl sm:mt-5"
        >
          <div className="flex flex-col gap-2 xl:flex-row xl:items-center xl:justify-between">
            {/* Category chips */}
            <div className="no-scrollbar -mx-1 flex items-center gap-1 overflow-x-auto px-1 sm:flex-wrap sm:overflow-visible">
              {CATEGORY_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectCategory(active ? 'all' : tab.id)}
                    className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-[11.5px] font-semibold transition-colors sm:min-h-0 ${
                      active
                        ? 'bg-white/[0.16] text-[#F8FAFC]'
                        : 'text-[#94A3B8] hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <Icon size={ICON_META} strokeWidth={ICON_STROKE} className="shrink-0" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              {/* Dates */}
              <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-2 max-sm:justify-between">
                <Calendar
                  size={ICON_META}
                  strokeWidth={ICON_STROKE}
                  className="shrink-0 text-[#94A3B8]"
                />
                <input
                  type="date"
                  value={tripSettings.startDate}
                  onChange={(event) =>
                    onUpdateTripSettings({ startDate: event.target.value })
                  }
                  aria-label="Trip start date"
                  className="w-full cursor-pointer bg-transparent text-[11.5px] font-semibold tabular-nums text-[#F8FAFC] [color-scheme:dark] focus:outline-none sm:w-[104px]"
                />
                <span aria-hidden="true" className="text-[#475569]">
                  –
                </span>
                <input
                  type="date"
                  value={tripSettings.endDate}
                  min={tripSettings.startDate}
                  onChange={(event) => onUpdateTripSettings({ endDate: event.target.value })}
                  aria-label="Trip end date"
                  className="w-full cursor-pointer bg-transparent text-[11.5px] font-semibold tabular-nums text-[#F8FAFC] [color-scheme:dark] focus:outline-none sm:w-[104px]"
                />
              </div>

              {/* Travelers */}
              <button
                type="button"
                onClick={() =>
                  onUpdateTripSettings({
                    adults: tripSettings.adults >= 6 ? 1 : tripSettings.adults + 1,
                  })
                }
                title="Cycle party size"
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-[11.5px] font-semibold tabular-nums text-[#F8FAFC] transition-colors hover:bg-white/[0.1] sm:min-h-0"
              >
                <Users
                  size={ICON_META}
                  strokeWidth={ICON_STROKE}
                  className="shrink-0 text-[#94A3B8]"
                />
                {tripSettings.adults} Travelers
              </button>

              {/* Primary CTA */}
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-white px-4 py-2 text-[12px] font-bold text-[#070C18] transition-colors hover:bg-[#F1F5F9] sm:min-h-0"
              >
                Explore Atlas
                <ArrowRight size={ICON_ACTION} strokeWidth={ICON_STROKE} className="shrink-0" />
              </button>
            </div>
          </div>
        </form>

        <p className="sr-only">
          Trip window {formatDate(tripSettings.startDate)} to {formatDate(tripSettings.endDate)} for{' '}
          {tripSettings.adults} travelers.
        </p>
      </div>
    </section>
  );
};
