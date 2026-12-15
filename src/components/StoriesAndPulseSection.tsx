import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  CalendarClock,
  Compass,
  MapPin,
  Newspaper,
  Radio,
  ShieldAlert,
  Sparkles,
  Store,
  Waves,
  X,
} from 'lucide-react';
import { useDialog } from '../hooks/useDialog';
import {
  HubId,
  IslandPulseItem,
  IslandStory,
  PalawanSpot,
  PulseKind,
  PulseStatus,
  StoryCategory,
} from '../types/palawan';
import { PalawanImage } from './PalawanImage';
import {
  ICON_ACTION,
  ICON_STROKE,
  SECTION_LABEL,
  SURFACE,
  TEXT_MUTED,
  TEXT_PRIMARY,
} from './ui/glass';

interface StoriesAndPulseSectionProps {
  stories: IslandStory[];
  pulseItems: IslandPulseItem[];
  spots: PalawanSpot[];
  selectedHub: HubId;
  onFocusSpot: (spot: PalawanSpot) => void;
  onOpenDetail: (spot: PalawanSpot) => void;
}

const STORY_CATEGORY_META: Record<
  StoryCategory,
  { label: string; Icon: typeof BookOpen }
> = {
  'route-guide': { label: 'Route Guide', Icon: Compass },
  'business-spotlight': { label: 'Business Spotlight', Icon: Store },
  conservation: { label: 'Conservation & Reefs', Icon: Waves },
  'field-dispatch': { label: 'Field Dispatch', Icon: Newspaper },
};

const PULSE_KIND_META: Record<PulseKind, { label: string; Icon: typeof Radio }> = {
  advisory: { label: 'Official Advisory', Icon: ShieldAlert },
  event: { label: 'Island Event', Icon: CalendarClock },
  opening: { label: 'New Listing', Icon: Sparkles },
  seasonal: { label: 'Seasonal Window', Icon: Waves },
};

const PULSE_STATUS_STYLE: Record<PulseStatus, { dot: string; text: string; label: string }> = {
  live: { dot: 'bg-emerald-400', text: 'text-emerald-300', label: 'Live' },
  upcoming: { dot: 'bg-[#7DD3FC]', text: 'text-[#7DD3FC]', label: 'Upcoming' },
  advisory: { dot: 'bg-amber-400', text: 'text-amber-300', label: 'Notice' },
};

const HUB_NAME: Record<HubId, string> = {
  all: 'All Palawan',
  'puerto-princesa': 'Puerto Princesa',
  'port-barton': 'Port Barton',
  'el-nido': 'El Nido',
  coron: 'Coron',
};

export const StoriesAndPulseSection: React.FC<StoriesAndPulseSectionProps> = ({
  stories,
  pulseItems,
  spots,
  selectedHub,
  onFocusSpot,
  onOpenDetail,
}) => {
  const [activeStory, setActiveStory] = useState<IslandStory | null>(null);
  const [showAllStories, setShowAllStories] = useState(false);

  const spotById = useMemo(() => new Map(spots.map((s) => [s.id, s])), [spots]);

  const filteredPulse = useMemo(() => {
    if (selectedHub === 'all') return pulseItems;
    const matching = pulseItems.filter((p) => p.hub === selectedHub || p.hub === 'all');
    return matching.length > 0 ? matching : pulseItems;
  }, [pulseItems, selectedHub]);

  const orderedStories = useMemo(() => {
    const hubFirst =
      selectedHub === 'all'
        ? stories
        : [
            ...stories.filter((s) => s.hub === selectedHub || s.hub === 'all'),
            ...stories.filter((s) => s.hub !== selectedHub && s.hub !== 'all'),
          ];
    return [...hubFirst].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [stories, selectedHub]);

  const visibleStories = showAllStories ? orderedStories : orderedStories.slice(0, 4);

  const dialogRef = useDialog<HTMLDivElement>({
    open: Boolean(activeStory),
    onClose: () => setActiveStory(null),
  });

  if (stories.length === 0 && pulseItems.length === 0) return null;

  return (
    <section id="stories" className="no-print py-8 sm:py-11">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className={`${SECTION_LABEL} inline-flex items-center gap-1.5`}>
              <Radio size={14} strokeWidth={ICON_STROKE} className="shrink-0 text-[#7DD3FC]" />
              <span>Island Dispatches &amp; Live Directory Feed</span>
            </div>
            <h2 className="mt-1.5 font-display text-[clamp(1.5rem,3vw,2.15rem)] font-extrabold leading-[1.08] tracking-tight text-[#F8FAFC] [text-wrap:balance]">
              Stories from the coast &amp;{' '}
              <span className="font-editorial font-medium italic text-[#E8EEF7]">
                happening right now.
              </span>
            </h2>
          </div>
          <p className="max-w-md text-[12px] leading-relaxed text-[#94A3B8]">
            Verified advisories, seasonal openings, and field stories linked straight to accredited
            stops and stays on the map.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left 5 Cols: What's Happening on the Island Right Now */}
          <aside className="min-w-0 space-y-3 lg:col-span-5">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-[#F8FAFC]">
                <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                <span>Happening Right Now</span>
              </div>
              <span className="text-[11px] tabular-nums text-[#64748B]">
                {filteredPulse.length} {filteredPulse.length === 1 ? 'bulletin' : 'bulletins'}
              </span>
            </div>

            {filteredPulse.length === 0 ? (
              <div className={`rounded-2xl p-6 text-center text-xs ${TEXT_MUTED} ${SURFACE}`}>
                No live island bulletins published yet. Add happenings in the Back Office Admin.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredPulse.map((item) => {
                  const kindMeta = PULSE_KIND_META[item.kind];
                  const KindIcon = kindMeta.Icon;
                  const statusStyle = PULSE_STATUS_STYLE[item.status];
                  const linkedSpot = item.linkedSpotId ? spotById.get(item.linkedSpotId) : undefined;

                  return (
                    <article
                      key={item.id}
                      className={`rounded-2xl p-4 transition-colors hover:border-white/20 ${SURFACE}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
                        <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.06em] text-[#7DD3FC]">
                          <KindIcon size={13} strokeWidth={ICON_STROKE} className="shrink-0" />
                          <span>{kindMeta.label}</span>
                        </span>
                        <span className={`inline-flex items-center gap-1.5 font-semibold ${statusStyle.text}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} aria-hidden="true" />
                          <span>{statusStyle.label}</span>
                        </span>
                      </div>

                      <h3 className={`mt-2 font-display text-[14.5px] font-bold leading-snug ${TEXT_PRIMARY}`}>
                        {item.title}
                      </h3>

                      <div className={`mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] ${TEXT_MUTED}`}>
                        <span className="font-semibold text-[#CBD5E1]">{HUB_NAME[item.hub]}</span>
                        <span aria-hidden="true" className="text-[#334155]">·</span>
                        <span>{item.timeframe}</span>
                      </div>

                      <p className="mt-2 text-[12px] leading-relaxed text-[#CBD5E1]">
                        {item.summary}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-2.5">
                        <span className="inline-flex min-w-0 items-center gap-1 text-[10.5px] text-[#94A3B8]">
                          <BadgeCheck size={13} strokeWidth={ICON_STROKE} className="shrink-0 text-[#7DD3FC]" />
                          <span className="truncate">{item.verifiedBy}</span>
                        </span>

                        {linkedSpot ? (
                          <button
                            type="button"
                            onClick={() => onOpenDetail(linkedSpot)}
                            className="inline-flex items-center gap-1 rounded-lg bg-white/[0.08] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-white/[0.16]"
                          >
                            <span>{item.actionLabel || linkedSpot.name}</span>
                            <ArrowUpRight size={13} strokeWidth={ICON_STROKE} />
                          </button>
                        ) : item.actionUrl ? (
                          <a
                            href={item.actionUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-white/[0.08] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-white/[0.16]"
                          >
                            <span>{item.actionLabel || 'Open link'}</span>
                            <ArrowUpRight size={13} strokeWidth={ICON_STROKE} />
                          </a>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </aside>

          {/* Right 7 Cols: Curated Stories & Business Spotlights */}
          <div className="min-w-0 space-y-3 lg:col-span-7">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-[#F8FAFC]">
                <BookOpen size={14} strokeWidth={ICON_STROKE} className="text-[#7DD3FC]" />
                <span>Curated Stories &amp; Business Spotlights</span>
              </div>
              {orderedStories.length > 4 && (
                <button
                  type="button"
                  onClick={() => setShowAllStories((prev) => !prev)}
                  className="text-[11px] font-semibold text-[#7DD3FC] hover:text-white"
                >
                  {showAllStories ? 'Show fewer' : `View all (${orderedStories.length})`}
                </button>
              )}
            </div>

            {visibleStories.length === 0 ? (
              <div className={`rounded-2xl p-6 text-center text-xs ${TEXT_MUTED} ${SURFACE}`}>
                No stories published yet. Open the Back Office Admin to publish your first island
                story.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {visibleStories.map((story) => {
                  const cat = STORY_CATEGORY_META[story.category];
                  const CatIcon = cat.Icon;
                  const linkedSpots = story.linkedSpotIds
                    .map((id) => spotById.get(id))
                    .filter((s): s is PalawanSpot => Boolean(s));

                  return (
                    <article
                      key={story.id}
                      onClick={() => setActiveStory(story)}
                      className={`group/story flex cursor-pointer flex-col overflow-hidden rounded-[22px] transition-colors hover:border-white/25 ${SURFACE}`}
                    >
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0B1626]">
                        <PalawanImage
                          src={story.coverImageUrl}
                          mediaKey={story.coverMediaKey}
                          alt={story.title}
                          theme="lagoon"
                          className="h-full w-full transition-transform duration-500 ease-out group-hover/story:scale-[1.03]"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090F1D] via-[#090F1D]/20 to-transparent" />
                        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-2.5 py-1 text-[10.5px] font-semibold text-white backdrop-blur-md">
                            <CatIcon size={12} strokeWidth={ICON_STROKE} className="text-[#7DD3FC]" />
                            <span>{cat.label}</span>
                          </span>
                          <span className="rounded-full border border-white/15 bg-black/50 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-[#CBD5E1] backdrop-blur-md">
                            {story.readTimeMinutes} min read
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col p-4">
                        <div className={`text-[10.5px] font-semibold uppercase tracking-[0.06em] ${TEXT_MUTED}`}>
                          {HUB_NAME[story.hub]} · {story.publishedAt}
                        </div>
                        <h3 className={`mt-1 line-clamp-2 font-display text-[15px] font-bold leading-snug ${TEXT_PRIMARY}`}>
                          {story.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-[#CBD5E1]">
                          {story.subtitle}
                        </p>

                        {linkedSpots.length > 0 && (
                          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/[0.08] pt-3">
                            {linkedSpots.slice(0, 2).map((spot) => (
                              <button
                                key={spot.id}
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  onFocusSpot(spot);
                                }}
                                className="inline-flex max-w-full items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-2 py-1 text-[10.5px] font-semibold text-[#E2E8F0] transition-colors hover:bg-white/[0.12] hover:text-white"
                              >
                                <MapPin size={11} strokeWidth={ICON_STROKE} className="shrink-0 text-[#7DD3FC]" />
                                <span className="truncate">{spot.name}</span>
                              </button>
                            ))}
                            {linkedSpots.length > 2 && (
                              <span className="text-[10.5px] text-[#64748B]">
                                +{linkedSpots.length - 2} stops
                              </span>
                            )}
                          </div>
                        )}

                        <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-[11px]">
                          <span className="truncate text-[#94A3B8]">
                            By {story.authorName}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-white group-hover/story:text-[#7DD3FC]">
                            <span>Read story</span>
                            <ArrowUpRight size={13} strokeWidth={ICON_STROKE} />
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Story Reader Dialog */}
      {activeStory && (
        <div
          className="no-print fixed inset-0 z-50 flex items-end justify-center bg-[#02070F]/80 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeStory.title}
          onClick={() => setActiveStory(null)}
        >
          <div
            ref={dialogRef}
            tabIndex={-1}
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[24px] border border-white/15 bg-[#080E1C] text-[#F8FAFC] shadow-[0_30px_80px_rgba(0,0,0,0.85)] sm:rounded-[24px]"
          >
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
              <div className="min-w-0">
                <div className="truncate text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#7DD3FC]">
                  {STORY_CATEGORY_META[activeStory.category].label} · {HUB_NAME[activeStory.hub]}
                </div>
                <div className="truncate text-xs text-[#94A3B8]">
                  {activeStory.authorName} · {activeStory.authorRole}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                aria-label="Close story"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.06] text-[#CBD5E1] hover:bg-white/[0.14] hover:text-white"
              >
                <X size={ICON_ACTION} strokeWidth={ICON_STROKE} />
              </button>
            </header>

            <div className="scroll-pane flex-1 overflow-y-auto overflow-x-hidden">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#061224]">
                <PalawanImage
                  src={activeStory.coverImageUrl}
                  mediaKey={activeStory.coverMediaKey}
                  alt={activeStory.title}
                  theme="lagoon"
                  className="h-full w-full"
                  eager
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080E1C] via-transparent to-transparent" />
              </div>

              <div className="space-y-5 p-5 sm:p-7">
                <div>
                  <div className="text-[11px] font-medium text-[#94A3B8]">
                    {activeStory.publishedAt} · {activeStory.readTimeMinutes} min read
                  </div>
                  <h2 className="mt-1.5 font-display text-xl font-extrabold leading-tight text-white sm:text-2xl">
                    {activeStory.title}
                  </h2>
                  {activeStory.subtitle && (
                    <p className="mt-2 font-editorial text-base italic leading-relaxed text-[#CBD5E1]">
                      {activeStory.subtitle}
                    </p>
                  )}
                </div>

                <div className="space-y-4 border-t border-white/10 pt-5 text-[14px] leading-[1.7] text-[#E2E8F0]">
                  {activeStory.body
                    .split(/\n{2,}/)
                    .filter((p) => p.trim() !== '')
                    .map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                </div>

                {activeStory.linkedSpotIds.length > 0 && (
                  <div className="space-y-3 border-t border-white/10 pt-5">
                    <div className={SECTION_LABEL}>
                      Verified Directory Stops Featured in This Story
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {activeStory.linkedSpotIds
                        .map((id) => spotById.get(id))
                        .filter((s): s is PalawanSpot => Boolean(s))
                        .map((spot) => (
                          <div
                            key={spot.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate font-display text-xs font-bold text-white">
                                  {spot.name}
                                </span>
                                {spot.verification.bookingVerified && (
                                  <BadgeCheck
                                    size={13}
                                    strokeWidth={ICON_STROKE}
                                    className="shrink-0 text-[#7DD3FC]"
                                  />
                                )}
                              </div>
                              <div className="mt-0.5 truncate text-[11px] text-[#94A3B8]">
                                {spot.hubName} · {spot.categoryLabel}
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveStory(null);
                                  onFocusSpot(spot);
                                }}
                                className="rounded-lg border border-white/10 bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-white/[0.12]"
                              >
                                Map
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveStory(null);
                                  onOpenDetail(spot);
                                }}
                                className="rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-[#F1F5F9]"
                              >
                                Details
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
