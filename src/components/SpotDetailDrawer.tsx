import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Bookmark,
  Camera,
  ChevronDown,
  Clock,
  Compass,
  Copy,
  Navigation,
  Pencil,
  ShieldAlert,
  Sparkles,
  Star,
  Sun,
  Ticket,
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
  SECTION_LABEL,
  SQUIRCLE,
  SURFACE_MOBILE_SHEET,
  TEXT_MUTED,
  TEXT_PRIMARY,
  TILE,
} from './ui/glass';
import { CATEGORY_ICON, FeatureIcon } from './CategoryIcon';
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

const Section: React.FC<{
  title: string;
  children: React.ReactNode;
  divider?: boolean;
}> = ({ title, children, divider = true }) => (
  <section className={divider ? 'space-y-3 border-t border-white/[0.08] pt-5' : 'space-y-3'}>
    <h3 className={SECTION_LABEL}>{title}</h3>
    {children}
  </section>
);

const bookingPlatformSubtitle = (label: string, kind: string): string => {
  const lower = label.toLowerCase();
  if (lower.includes('airbnb')) return 'Homes & villas';
  if (lower.includes('agoda')) return 'Rates & availability';
  if (lower.includes('booking')) return 'Instant reservation';
  if (kind === 'website') return 'Official direct site';
  return LINK_KIND_LABEL[kind as keyof typeof LINK_KIND_LABEL] ?? 'Booking';
};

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
      className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/10 bg-white/[0.04]"
      aria-label={`View photo: ${alt}`}
    >
      <PalawanImage src={src} alt={alt} className="h-full w-full" theme="beach" />
    </button>
  );
};

/**
 * Curated Location Sheet:
 * - Zero checkmarks: uses contextual Lucide feature icons and editorial numbering.
 * - Unboxed editorial hierarchy with crisp hairline dividers rather than nested grey cards.
 * - Strictly constrained to viewport width (`max-w-full overflow-x-hidden`) so mobile controls never clip.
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

  const CategoryIcon = CATEGORY_ICON[spot.category];
  const nightly = formatNightlyRate(spot.priceUsd, currency, 'long');
  const gallery = spot.gallery ?? [];
  const photoCount = 1 + gallery.length + (videoSrc ? 1 : 0);
  const uniqueTips = Array.from(new Set(spot.insiderTips ?? []));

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
      <div className="no-print fixed inset-0 z-50 flex items-end justify-end overflow-hidden sm:items-stretch">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="absolute inset-0 bg-[#02070F]/72 backdrop-blur-sm"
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
          className={`relative z-10 flex h-[94dvh] w-full max-w-full flex-col overflow-hidden rounded-t-[22px] sm:h-full sm:max-w-[460px] sm:rounded-none sm:rounded-l-[22px] sm:border-y-0 sm:border-r-0 ${SURFACE_MOBILE_SHEET}`}
        >
          {/* Drag handle (mobile) */}
          <div className="flex shrink-0 justify-center pt-2 sm:hidden" aria-hidden="true">
            <span className="h-1 w-10 rounded-full bg-white/25" />
          </div>

          {/* Header bar — constrained to never clip buttons on narrow viewports */}
          <header className="flex w-full min-w-0 shrink-0 items-center justify-between gap-2.5 border-b border-white/10 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#94A3B8]">
                {spot.hubName} · {spot.categoryLabel}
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
                title="Edit location"
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-[#CBD5E1] transition-colors hover:bg-white/[0.12] hover:text-white"
              >
                <Pencil size={ICON_META} strokeWidth={ICON_STROKE} />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close details"
                title="Close"
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-[#CBD5E1] transition-colors hover:bg-white/[0.12] hover:text-white"
              >
                <X size={ICON_ACTION} strokeWidth={ICON_STROKE} />
              </button>
            </div>
          </header>

          <div className="scroll-pane min-w-0 w-full flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">
            {/* Hero visual plate */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#061224]">
              <PalawanImage
                src={heroSrc}
                alt={spot.name}
                theme={spot.category}
                className="h-full w-full"
                eager
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090F1D] via-transparent to-[#02070F]/30" />

              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                <span className={BADGE_GLASS}>
                  <CategoryIcon
                    size={ICON_META - 2}
                    strokeWidth={ICON_STROKE}
                    className="shrink-0 text-[#7DD3FC]"
                  />
                  <span>{spot.categoryLabel}</span>
                </span>
                {photoCount > 1 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[10.5px] font-semibold text-white backdrop-blur-md">
                    <Camera size={ICON_META - 3} strokeWidth={ICON_STROKE} />
                    {photoCount} media
                  </span>
                )}
              </div>
            </div>

            <div className="min-w-0 space-y-5 p-4 pb-6">
              {/* Editorial Title Header */}
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#FCD34D]">
                  <Sparkles size={12} strokeWidth={2} className="shrink-0" />
                  <span>{derived.badge}</span>
                </div>

                <h2 className={`mt-1 font-display text-xl font-extrabold leading-tight tracking-tight ${TEXT_PRIMARY}`}>
                  {spot.name}
                </h2>

                <div className={`mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] ${TEXT_MUTED}`}>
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
                  <span className="min-w-0 truncate">{spot.locationLabel}</span>
                </div>
              </div>

              {/* Gallery film strip */}
              {gallery.length > 0 && (
                <div className="no-scrollbar flex w-full snap-x gap-2 overflow-x-auto pb-0.5">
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

              {/* Unified 2×2 Telemetry Matrix */}
              <div className="grid grid-cols-2 divide-x divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                {[
                  { icon: Clock, label: 'Best Time', value: spot.bestTime },
                  { icon: Sun, label: 'Conditions', value: spot.avgTemp || 'Tropical' },
                  { icon: Compass, label: 'Visit / Access', value: spot.duration || spot.accessMode || 'Half-day' },
                  { icon: Ticket, label: 'Rate / Fee', value: nightly ?? spot.feeNote },
                ].map(({ icon: FactIcon, label, value }) => (
                  <div key={label} className="min-w-0 p-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                      <FactIcon size={12} strokeWidth={ICON_STROKE} className="shrink-0 text-[#7DD3FC]" />
                      <span className="truncate">{label}</span>
                    </div>
                    <div className="mt-1 truncate text-[12px] font-semibold tabular-nums text-[#F8FAFC]">
                      {value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Live Hours Disclosure Row */}
              <div className="border-t border-white/[0.08] pt-3.5 text-[12px]">
                <button
                  type="button"
                  onClick={() => setHoursOpen((v) => !v)}
                  aria-expanded={hoursOpen}
                  disabled={derived.hours.length === 0}
                  className="flex w-full items-center justify-between gap-2 text-left disabled:cursor-default"
                >
                  <span className="flex min-w-0 items-center gap-2 text-[#CBD5E1]">
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 shrink-0 rounded-full ${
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
                      size={15}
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
                      className="mt-2.5 space-y-1.5 overflow-hidden border-t border-white/[0.06] pt-2.5 text-[11.5px] text-[#94A3B8]"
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

              {/* Curator's Note — unboxed editorial lead prose */}
              <Section title="Curator's note">
                <p className="text-[13.5px] leading-[1.65] text-[#E2E8F0]">
                  {spot.description}
                </p>
              </Section>

              {/* Insider Tips — clean editorial numbered notes, zero checkmarks */}
              {uniqueTips.length > 0 && (
                <Section title="Insider tips">
                  <ol className="divide-y divide-white/[0.07]">
                    {uniqueTips.map((tip, idx) => (
                      <li key={tip} className="flex items-baseline gap-3 py-2.5 first:pt-0 last:pb-0">
                        <span className="shrink-0 font-mono-tech text-[11px] font-semibold tabular-nums text-[#7DD3FC]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="min-w-0 text-[12.5px] leading-relaxed text-[#CBD5E1]">
                          {tip}
                        </span>
                      </li>
                    ))}
                  </ol>
                </Section>
              )}

              {/* Good to Know — contextual Lucide feature icons, zero checkmarks */}
              {derived.knowledge.length > 0 && (
                <Section title="Good to know">
                  <ul className="grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2">
                    {derived.knowledge.map((item) => (
                      <li key={item} className="flex min-w-0 items-start gap-2">
                        <FeatureIcon
                          label={item}
                          size={14}
                          strokeWidth={1.75}
                          className="mt-0.5 shrink-0 text-[#7DD3FC]"
                        />
                        <span className="min-w-0 text-[12px] leading-snug text-[#CBD5E1]">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </Section>
              )}

              {/* Traveler Reviews */}
              {spot.reviews && spot.reviews.length > 0 && (
                <Section title={`Traveler notes (${spot.reviews.length})`}>
                  <div className="divide-y divide-white/[0.07]">
                    {spot.reviews.map((review) => (
                      <div key={review.id} className="py-2.5 first:pt-0 last:pb-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="min-w-0 truncate text-[12px] font-semibold text-white">
                            {review.author}
                            {review.role && (
                              <span className="ml-1.5 font-normal text-slate-400">· {review.role}</span>
                            )}
                          </span>
                          <span className={`inline-flex shrink-0 items-center gap-0.5 text-[11px] tabular-nums ${GOLD}`}>
                            <Star size={11} strokeWidth={1.75} className={GOLD_FILL} />
                            {review.rating}
                          </span>
                        </div>
                        <p className="mt-1 text-[12px] leading-relaxed text-slate-300">{review.note}</p>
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
                          className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-[12px] font-semibold text-white hover:bg-white/[0.04]"
                        >
                          <span className="min-w-0">{faq.question}</span>
                          <ChevronDown
                            size={14}
                            strokeWidth={1.75}
                            className={`shrink-0 text-slate-400 transition-transform ${openFaq === faq.id ? 'rotate-180' : ''}`}
                          />
                        </button>
                        {openFaq === faq.id && (
                          <p className="px-3 pb-2.5 text-[12px] leading-relaxed text-slate-300">
                            {faq.answer}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </Section>
              )}

              {/* Direct Booking & Passes */}
              {derived.bookingLinks.length > 0 && (
                <Section title="Direct booking & passes">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {derived.bookingLinks.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${TILE} min-w-0`}
                      >
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/[0.08] text-[#7DD3FC]">
                          <LinkIcon kind={link.kind} label={link.label} size={16} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-semibold text-white">
                            {link.label}
                          </span>
                          <span className="block truncate text-[10px] text-[#94A3B8]">
                            {bookingPlatformSubtitle(link.label, link.kind)}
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

              {/* Contact & Socials */}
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
                        <LinkIcon kind={link.kind} label={link.label} size={16} />
                        <span className="sr-only">{link.label}</span>
                      </a>
                    ))}
                  </div>
                </Section>
              )}

              {/* Provenance & Booking Legitimacy */}
              <Section title="Provenance & local info">
                <div className="space-y-2.5 text-[11.5px] leading-relaxed text-[#CBD5E1]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                      {spot.verification.bookingVerified ? (
                        <BadgeCheck size={14} strokeWidth={1.75} className="shrink-0 text-emerald-400" />
                      ) : (
                        <ShieldAlert size={14} strokeWidth={1.75} className="shrink-0 text-amber-400" />
                      )}
                      <span>{spot.verification.registryKind}</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyGps}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[11px] tabular-nums text-[#94A3B8] transition-colors hover:bg-white/[0.08] hover:text-white"
                      title="Copy coordinates"
                    >
                      <span>{copied ? 'Copied' : `${spot.lat.toFixed(4)}°N, ${spot.lng.toFixed(4)}°E`}</span>
                      <Copy size={12} strokeWidth={1.75} className={copied ? 'text-[#7DD3FC]' : ''} />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                    <span
                      className={`font-semibold ${
                        spot.verification.bookingVerified ? 'text-emerald-300' : 'text-amber-300'
                      }`}
                    >
                      {spot.verification.bookingVerified
                        ? 'Direct & OTA booking channels verified'
                        : 'Pending human booking verification'}
                    </span>
                    {spot.verification.lastChecked && (
                      <span className="text-[#64748B]">
                        Checked {spot.verification.lastChecked}
                      </span>
                    )}
                  </div>

                  <dl className="space-y-1 text-[11px]">
                    <div>
                      <dt className="inline text-[#64748B]">Authority: </dt>
                      <dd className="inline">{spot.verification.authority}</dd>
                    </div>
                    {spot.verification.permitOrAccreditationId && (
                      <div>
                        <dt className="inline text-[#64748B]">Permit / Registry ID: </dt>
                        <dd className="inline font-mono text-[#7DD3FC]">
                          {spot.verification.permitOrAccreditationId}
                        </dd>
                      </div>
                    )}
                    <div>
                      <dt className="inline text-[#64748B]">Coordinates: </dt>
                      <dd className="inline">{spot.verification.coordinateSource}</dd>
                    </div>
                    {spot.verification.verifiedBy && (
                      <div>
                        <dt className="inline text-[#64748B]">Audited by: </dt>
                        <dd className="inline">{spot.verification.verifiedBy}</dd>
                      </div>
                    )}
                    {spot.verification.fieldNote && (
                      <div className="pt-0.5 text-[#94A3B8]">{spot.verification.fieldNote}</div>
                    )}
                  </dl>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
                    <a
                      href={`https://www.openstreetmap.org/?mlat=${spot.lat}&mlon=${spot.lng}#map=15/${spot.lat}/${spot.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#7DD3FC] underline-offset-4 transition-colors hover:text-white hover:underline"
                    >
                      Inspect on OpenStreetMap
                      <ArrowUpRight size={12} strokeWidth={1.75} />
                    </a>
                    {spot.verification.verificationSourceUrl && (
                      <a
                        href={spot.verification.verificationSourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300 underline-offset-4 transition-colors hover:text-white hover:underline"
                      >
                        Verify Official Registry
                        <ArrowUpRight size={12} strokeWidth={1.75} />
                      </a>
                    )}
                  </div>
                </div>
              </Section>
            </div>
          </div>

          {/* Sticky footer CTA */}
          <footer className="flex w-full min-w-0 shrink-0 items-center gap-2 border-t border-white/[0.08] bg-[#090F1D]/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl">
            <a
              href={derived.primary.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-[44px] min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold ${CTA_CRIMSON}`}
            >
              <Compass size={17} strokeWidth={1.75} className="shrink-0" />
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
              className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold ${CTA_WHITE}`}
            >
              <Navigation size={17} strokeWidth={1.75} />
              <span>Directions</span>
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
