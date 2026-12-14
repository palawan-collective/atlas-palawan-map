import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Bookmark,
  Camera,
  Check,
  ChevronDown,
  Compass,
  Copy,
  ArrowUpRight,
  Lightbulb,
  Sparkles,
  Navigation,
  Pencil,
  Star,
  X,
} from 'lucide-react';
import { useDialog } from '../hooks/useDialog';
import { useMediaSrc } from '../hooks/useMediaSrc';
import { Currency, PalawanSpot } from '../types/palawan';
import { formatCount, formatNightlyRate } from '../utils/currency';
import {
  collectBookingLinks,
  collectContactLinks,
  collectSpotLinks,
  describeHours,
  getCuratedBadge,
  getKnowledgeList,
  getOpenStatus,
  getPrimaryAction,
  getPriceTier,
} from '../utils/spotDisplay';
import {
  BADGE_GOLD,
  BADGE_GLASS,
  CTA_CRIMSON,
  CTA_GLASS,
  CTA_WHITE,
  GOLD,
  GOLD_FILL,
  ICON_ACTION,
  ICON_META,
  ICON_STROKE,
  PANEL,
  PANEL_STRONG,
  SECTION_LABEL,
  SQUIRCLE,
  SURFACE_MOBILE_SHEET,
  TEXT_MUTED,
  TEXT_PRIMARY,
  TILE,
} from './ui/glass';
import { LinkIcon, LINK_KIND_LABEL } from './LinkIcon';
import { PalawanImage } from './PalawanImage';

interface SpotDetailDrawerProps {
  spot: PalawanSpot | null;
  currency: Currency;
  inTrip: boolean;
  onClose: () => void;
  onToggleItinerary: (spot: PalawanSpot) => void;
  onFocusOnMap: (spot: PalawanSpot) => void;
  onEditSpot: (spot: PalawanSpot) => void;
}

const Section: React.FC<{ title: string; children: React.ReactNode; icon?: React.ReactNode }> = ({
  title,
  children,
  icon,
}) => (
  <section className="space-y-2.5">
    <h3 className={`flex items-center gap-1.5 ${SECTION_LABEL}`}>
      {icon}
      {title}
    </h3>
    {children}
  </section>
);

/** One gallery tile; resolves IndexedDB media keys to object URLs. */
const GalleryImage: React.FC<{
  url: string;
  mediaKey?: string;
  alt: string;
  onOpen: (src: string) => void;
}> = ({ url, mediaKey, alt, onOpen }) => {
  const src = useMediaSrc(mediaKey, url);
  return (
    <button
      type="button"
      onClick={() => src && onOpen(src)}
      className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-white/[0.04]"
      aria-label={`View photo: ${alt}`}
    >
      <PalawanImage src={src} alt={alt} className="h-full w-full" theme="beach" />
    </button>
  );
};

/**
 * Full detail slide-over.
 *
 * Desktop: 460px panel sliding from the right.
 * Mobile: full-height sheet rising from the bottom, so the map stays the
 * primary surface until the visitor explicitly drills in.
 */
export const SpotDetailDrawer: React.FC<SpotDetailDrawerProps> = ({
  spot,
  currency,
  inTrip,
  onClose,
  onToggleItinerary,
  onFocusOnMap,
  onEditSpot,
}) => {
  const dialogRef = useDialog<HTMLDivElement>({ open: Boolean(spot), onClose });
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [hoursOpen, setHoursOpen] = useState(false);

  const heroSrc = useMediaSrc(spot?.imageMediaKey, spot?.imageUrl ?? '');
  const videoSrc = useMediaSrc(spot?.videoMediaKey, spot?.videoUrl ?? '');

  useEffect(() => {
    setLightbox(null);
    setCopied(false);
    setOpenFaq(null);
    setHoursOpen(false);
  }, [spot?.id]);

  const derived = useMemo(() => {
    if (!spot) return null;
    const contactLinks = collectContactLinks(spot);
    return {
      links: collectSpotLinks(spot),
      contactLinks,
      bookingLinks: collectBookingLinks(spot),
      primary: getPrimaryAction(spot, collectSpotLinks(spot)),
      status: getOpenStatus(spot),
      tier: getPriceTier(spot),
      knowledge: getKnowledgeList(spot),
      badge: getCuratedBadge(spot),
      hours: describeHours(spot.hours),
    };
  }, [spot]);

  if (!spot || !derived) return null;

  const nightly = formatNightlyRate(spot.priceUsd, currency, 'long');
  const gallery = spot.gallery ?? [];
  const photoCount = 1 + gallery.length + (videoSrc ? 1 : 0);

  const handleCopyGps = async () => {
    try {
      await navigator.clipboard.writeText(`${spot.lat.toFixed(5)}, ${spot.lng.toFixed(5)}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard may be blocked */
    }
  };

  return (
    <AnimatePresence>
      <div className="no-print fixed inset-0 z-50 flex items-end justify-end sm:items-stretch">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="absolute inset-0 bg-[#02070F]/70 backdrop-blur-sm"
        />

        <motion.div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={`${spot.name} details`}
          initial={{ y: '100%', opacity: 0.9 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0.9 }}
          transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          className={`relative z-10 flex h-[94dvh] w-full flex-col overflow-hidden rounded-t-[22px] sm:h-full sm:max-w-[460px] sm:rounded-none sm:rounded-l-[22px] sm:border-y-0 sm:border-r-0 ${SURFACE_MOBILE_SHEET}`}
        >
          {/* Drag handle (mobile) */}
          <div className="flex shrink-0 justify-center pt-2 sm:hidden" aria-hidden="true">
            <span className="h-1 w-10 rounded-full bg-white/25" />
          </div>

          {/* Header bar */}
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
            <div className="min-w-0">
              <p className={SECTION_LABEL}>
                Details
              </p>
              <h2 className="truncate font-display text-sm font-bold text-white">{spot.name}</h2>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditSpot(spot);
                }}
                aria-label="Edit this location in the back office"
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-[#CBD5E1] transition-colors hover:bg-white/[0.12] hover:text-white"
              >
                <Pencil size={ICON_META} strokeWidth={ICON_STROKE} />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close details"
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-[#CBD5E1] transition-colors hover:bg-white/[0.12] hover:text-white"
              >
                <X size={ICON_ACTION} strokeWidth={ICON_STROKE} />
              </button>
            </div>
          </header>

          <div className="scroll-pane flex-1 overflow-y-auto overscroll-contain">
            {/* Hero */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#061224]">
              <PalawanImage
                src={heroSrc}
                alt={spot.name}
                theme={spot.category}
                className="h-full w-full"
                eager
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1A2E] via-transparent to-[#02070F]/40" />
              <span className={`absolute left-3 top-3 ${BADGE_GLASS}`}>
                {spot.categoryLabel}
              </span>
              <span className={`absolute left-3 top-11 ${BADGE_GOLD}`}>
                <Sparkles size={12} strokeWidth={2} className="shrink-0" />
                {derived.badge}
              </span>
              {photoCount > 1 && (
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-md border border-white/15 bg-black/45 px-2 py-0.5 text-[10.5px] font-semibold text-white backdrop-blur-md">
                  <Camera size={ICON_META - 2} strokeWidth={ICON_STROKE} />
                  +{photoCount - 1} photos
                </span>
              )}
            </div>

            <div className="space-y-5 p-4 pb-6">
              {/* Title + rating + price tier */}
              <div>
                <h2 className={`font-display text-lg font-bold leading-tight ${TEXT_PRIMARY}`}>
                  {spot.name}
                </h2>
                <div className={`mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] ${TEXT_MUTED}`}>
                  <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
                    <Star size={13} strokeWidth={1.75} className={GOLD_FILL} />
                    <span className={GOLD}>{spot.rating > 0 ? spot.rating.toFixed(1) : '—'}</span>
                    {spot.verification.ratingsVerified && spot.reviewCount > 0 && (
                      <span className="font-normal text-[#64748B]">
                        ({formatCount(spot.reviewCount)})
                      </span>
                    )}
                  </span>
                  {derived.tier && (
                    <>
                      <span className="text-[#334155]">·</span>
                      <span className="font-semibold text-[#CBD5E1]">{derived.tier}</span>
                    </>
                  )}
                  <span className="text-[#334155]">·</span>
                  <span>{spot.locationLabel}</span>
                </div>
              </div>

              {/* Gallery film strip: photos in authored order, tap to enlarge */}
              {gallery.length > 0 && (
                <div className="no-scrollbar -mx-4 flex snap-x gap-1.5 overflow-x-auto px-4">
                  {gallery.slice(0, 8).map((image, index) => (
                    <div key={image.id} className="w-[104px] shrink-0 snap-start">
                      <GalleryImage
                        url={image.url}
                        mediaKey={image.mediaKey}
                        alt={image.alt || `${spot.name} photo ${index + 2}`}
                        onOpen={setLightbox}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Quick facts */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { icon: <Compass size={ICON_META} strokeWidth={ICON_STROKE} />, label: 'Best Time', value: spot.bestTime },
                  { icon: <Lightbulb size={ICON_META} strokeWidth={ICON_STROKE} />, label: 'Weather', value: spot.avgTemp || 'Tropical' },
                  { icon: <Navigation size={ICON_META} strokeWidth={ICON_STROKE} />, label: 'Visit / Access', value: spot.duration || spot.accessMode || 'Half-day' },
                  { icon: <Bookmark size={ICON_META} strokeWidth={ICON_STROKE} />, label: 'Rate / Fee', value: nightly ?? spot.feeNote },
                ].map((fact) => (
                  <div key={fact.label} className={`flex items-start gap-2 p-2.5 ${PANEL}`}>
                    <span className="mt-0.5 shrink-0 text-[#7DD3FC]">{fact.icon}</span>
                    <div className="min-w-0">
                      <div className="text-[10px] text-[#64748B]">{fact.label}</div>
                      <div className="truncate text-[11.5px] font-semibold text-[#F8FAFC]">
                        {fact.value}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Status + hours */}
              <div className={`px-3 py-2.5 text-[11.5px] ${PANEL}`}>
                <button
                  type="button"
                  onClick={() => setHoursOpen((v) => !v)}
                  aria-expanded={hoursOpen}
                  disabled={derived.hours.length === 0}
                  className="flex w-full items-center justify-between gap-2 text-left disabled:cursor-default"
                >
                  <span className="flex min-w-0 items-center gap-1.5 text-[#CBD5E1]">
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        derived.status.state === 'open'
                          ? 'bg-emerald-400'
                          : derived.status.state === 'closed'
                            ? 'bg-amber-400'
                            : 'bg-slate-400'
                      }`}
                    />
                    <span className="truncate font-medium">{derived.status.label}</span>
                  </span>
                  {derived.hours.length > 0 && (
                    <ChevronDown
                      size={16}
                      strokeWidth={1.75}
                      className={`shrink-0 text-slate-400 transition-transform ${hoursOpen ? 'rotate-180' : ''}`}
                    />
                  )}
                </button>
                <AnimatePresence initial={false}>
                  {hoursOpen && derived.hours.length > 0 && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="mt-2 space-y-1 overflow-hidden border-t border-white/[0.06] pt-2 text-[11px] text-[#94A3B8]"
                    >
                      {derived.hours.map((row) => (
                        <li key={row.day} className="flex justify-between gap-3">
                          <span>{row.day}</span>
                          <span className="tabular-nums text-white">{row.value}</span>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>

              {/* Curator note */}
              <Section title="Curator's note">
                <p
                  className={`border-l-2 border-[#F59E0B]/60 px-3 py-2.5 text-[12.5px] italic leading-relaxed text-[#CBD5E1] ${PANEL}`}
                >
                  {spot.description}
                </p>
              </Section>

              {/* Insider tips: icon-led rows with dividers, never pills */}
              {spot.insiderTips && spot.insiderTips.length > 0 && (
                <Section title="Insider tips">
                  <ul className={`divide-y divide-white/[0.06] ${PANEL}`}>
                    {Array.from(new Set(spot.insiderTips)).map((tip) => (
                      <li key={tip} className="flex items-start gap-2 px-3 py-2">
                        <Check
                          size={14}
                          strokeWidth={1.75}
                          className="mt-0.5 shrink-0 text-[#7DD3FC]"
                        />
                        <span className="text-[11.5px] leading-relaxed text-[#CBD5E1]">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </Section>
              )}

              {/* Good to know: deduplicated two-column editorial checklist */}
              {derived.knowledge.length > 0 && (
                <Section title="Good to know">
                  <ul
                    className={`grid grid-cols-2 gap-x-3 divide-white/[0.06] [&>li]:border-t [&>li]:border-white/[0.06] ${PANEL} p-1`}
                  >
                    {derived.knowledge.map((item) => (
                      <li key={item} className="flex items-start gap-1.5 px-2 py-1.5">
                        <Check
                          size={12}
                          strokeWidth={2}
                          className="mt-0.5 shrink-0 text-[#7DD3FC]"
                        />
                        <span className="text-[11px] leading-snug text-[#CBD5E1]">{item}</span>
                      </li>
                    ))}
                  </ul>
                </Section>
              )}

              {/* Reviews */}
              {spot.reviews && spot.reviews.length > 0 && (
                <Section title={`Traveler reviews (${spot.reviews.length})`}>
                  <div className="space-y-2">
                    {spot.reviews.map((review) => (
                      <div key={review.id} className={`p-3 ${PANEL}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11.5px] font-semibold text-white">
                            {review.author}
                            {review.role && (
                              <span className="ml-1 font-normal text-slate-400">· {review.role}</span>
                            )}
                          </span>
                          <span className={`inline-flex items-center gap-0.5 text-[11px] tabular-nums ${GOLD}`}>
                            <Star size={11} strokeWidth={1.75} className={GOLD_FILL} />
                            {review.rating}
                          </span>
                        </div>
                        <p className="mt-1 text-[11.5px] leading-relaxed text-slate-300">{review.note}</p>
                      </div>
                    ))}
                  </div>
                </Section>
              )}

              {/* FAQs */}
              {spot.faqs && spot.faqs.length > 0 && (
                <Section title="Good questions">
                  <div className={`divide-y divide-white/[0.06] overflow-hidden ${PANEL}`}>
                    {spot.faqs.map((faq) => (
                      <div key={faq.id}>
                        <button
                          type="button"
                          onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                          aria-expanded={openFaq === faq.id}
                          className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-[11.5px] font-semibold text-white hover:bg-white/[0.04]"
                        >
                          <span className="min-w-0">{faq.question}</span>
                          <ChevronDown
                            size={14}
                            strokeWidth={1.75}
                            className={`shrink-0 text-slate-400 transition-transform ${openFaq === faq.id ? 'rotate-180' : ''}`}
                          />
                        </button>
                        {openFaq === faq.id && (
                          <p className="px-3 pb-2.5 text-[11.5px] leading-relaxed text-slate-300">
                            {faq.answer}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </Section>
              )}

              {/* Booking: tactile platform tiles */}
              {derived.bookingLinks.length > 0 && (
                <Section title="Direct booking & passes">
                  <div className="grid grid-cols-2 gap-2.5">
                    {derived.bookingLinks.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={TILE}
                      >
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/[0.08] text-white">
                          <LinkIcon kind={link.kind} size={16} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-semibold text-white">
                            {link.label}
                          </span>
                          <span className="block text-[10px] text-[#64748B]">
                            {LINK_KIND_LABEL[link.kind]}
                          </span>
                        </span>
                        <ArrowUpRight
                          size={14}
                          strokeWidth={1.75}
                          className="shrink-0 text-[#64748B] transition-colors group-hover/tile:text-white"
                        />
                      </a>
                    ))}
                  </div>
                </Section>
              )}

              {/* Contact & socials: uniform squircle icon buttons */}
              {derived.contactLinks.length > 0 && (
                <Section title="Contact & socials">
                  <div className="flex flex-wrap items-center gap-2">
                    {derived.contactLinks.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={link.label}
                        title={link.label}
                        className={SQUIRCLE}
                      >
                        <LinkIcon kind={link.kind} size={16} />
                        <span className="sr-only">{link.label}</span>
                      </a>
                    ))}
                  </div>
                </Section>
              )}

              {/* Provenance */}
              <Section title="Provenance & local info">
                <div className={`p-3.5 ${PANEL_STRONG}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11.5px] font-semibold text-white">
                      {spot.verification.registryKind}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyGps}
                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-xs tabular-nums text-[#94A3B8] transition-colors hover:bg-white/[0.06] hover:text-white"
                      title="Copy coordinates"
                    >
                      {spot.lat.toFixed(4)}°N, {spot.lng.toFixed(4)}°E
                      {copied ? (
                        <Check size={12} strokeWidth={1.75} className="text-[#7DD3FC]" />
                      ) : (
                        <Copy size={12} strokeWidth={1.75} />
                      )}
                    </button>
                  </div>

                  <dl className="mt-2 space-y-1 text-[11px] leading-relaxed text-[#CBD5E1]">
                    <div>
                      <dt className="inline text-[#64748B]">Authority: </dt>
                      <dd className="inline">{spot.verification.authority}</dd>
                    </div>
                    <div>
                      <dt className="inline text-[#64748B]">Coordinates: </dt>
                      <dd className="inline">{spot.verification.coordinateSource}</dd>
                    </div>
                    {spot.verification.fieldNote && (
                      <div className="pt-0.5 text-[#94A3B8]">{spot.verification.fieldNote}</div>
                    )}
                  </dl>

                  <a
                    href={`https://www.openstreetmap.org/?mlat=${spot.lat}&mlon=${spot.lng}#map=15/${spot.lat}/${spot.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#94A3B8] underline-offset-4 transition-colors hover:text-white hover:underline"
                  >
                    Inspect on OpenStreetMap
                    <ArrowUpRight size={12} strokeWidth={1.75} />
                  </a>
                </div>
              </Section>
            </div>
          </div>

          {/* Sticky footer CTA */}
          <footer className="flex shrink-0 items-center gap-2 border-t border-white/[0.08] bg-[#090F1D]/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl">
            <a
              href={derived.primary.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold ${CTA_CRIMSON}`}
            >
              <Compass size={18} strokeWidth={1.75} />
              <span className="truncate">{derived.primary.label}</span>
            </a>
            <a
              href={`https://www.openstreetmap.org/?mlat=${spot.lat}&mlon=${spot.lng}#map=15/${spot.lat}/${spot.lng}`}
              target="_blank"
              rel="noreferrer"
              onClick={(event) => {
                event.preventDefault();
                onFocusOnMap(spot);
              }}
              className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold ${CTA_WHITE}`}
            >
              <Navigation size={18} strokeWidth={1.75} />
              Directions
            </a>
            <button
              type="button"
              onClick={() => onToggleItinerary(spot)}
              aria-pressed={inTrip}
              aria-label={inTrip ? 'Remove from trip' : 'Save to trip'}
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border transition-colors ${
                inTrip
                  ? 'border-white/30 bg-white/25 text-white'
                  : 'border-white/10 bg-white/[0.05] text-white hover:bg-white/[0.12]'
              } ${CTA_GLASS.replace('border border-white/10', '')}`}
            >
              <Bookmark size={18} strokeWidth={1.75} className={inTrip ? 'fill-current' : ''} />
            </button>
          </footer>
        </motion.div>

        {/* Lightbox */}
        <AnimatePresence>
          {lightbox && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 grid place-items-center bg-[#02070F]/92 p-4"
              onClick={() => setLightbox(null)}
              role="dialog"
              aria-modal="true"
              aria-label="Photo viewer"
            >
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close photo viewer"
                className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white"
              >
                <ArrowLeft size={18} strokeWidth={1.75} className="rotate-180" />
              </button>
              <img
                src={lightbox}
                alt=""
                className="max-h-full max-w-full rounded-xl object-contain"
                referrerPolicy="no-referrer"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AnimatePresence>
  );
};
