import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BadgeCheck,
  Bookmark,
  CalendarCheck,
  ChevronRight,
  Clock,
  MapPin,
  Navigation,
  Sparkles,
  Star,
} from 'lucide-react';
import { Currency, PalawanSpot } from '../types/palawan';
import { formatCount, formatNightlyRate } from '../utils/currency';
import {
  collectContactLinks,
  collectSpotLinks,
  getAmenities,
  getCuratedBadge,
  getOpenStatus,
  getPrimaryAction,
  getPriceTier,
} from '../utils/spotDisplay';
import {
  BADGE_GOLD,
  BADGE_GLASS,
  ICON_ACTION,
  ICON_META,
  ICON_STROKE,
  CTA_CRIMSON,
  CTA_GLASS,
  CTA_WHITE,
  GOLD,
  GOLD_FILL,
  PANEL,
  SQUIRCLE,
  SURFACE,
  TEXT_MUTED,
  TEXT_PRIMARY,
} from './ui/glass';
import { CATEGORY_ICON, FeatureIcon } from './CategoryIcon';
import { LinkIcon, LINK_KIND_LABEL } from './LinkIcon';
import { PalawanImage } from './PalawanImage';

export type SpotCardVariant = 'default' | 'featured' | 'compact' | 'registry';

interface SpotCardProps {
  spot: PalawanSpot;
  currency: Currency;
  inTrip: boolean;
  onToggleItinerary: (spot: PalawanSpot) => void;
  onOpenDetail: (spot: PalawanSpot) => void;
  onFocusSpot?: (spotId: string) => void;
  variant?: SpotCardVariant;
  index?: number;
}

const STATUS_DOT: Record<'open' | 'closed' | 'unknown', string> = {
  open: 'bg-emerald-400',
  closed: 'bg-amber-400',
  unknown: 'bg-slate-400',
};

/**
 * The scannable map card — one implementation, four variants, all on the shared
 * glass token system. Non-interactive content never wears an action's shape.
 */
export const SpotCard: React.FC<SpotCardProps> = ({
  spot,
  currency,
  inTrip,
  onToggleItinerary,
  onOpenDetail,
  onFocusSpot,
  variant = 'default',
  index = 0,
}) => {
  const links = collectContactLinks(spot);
  const primary = getPrimaryAction(spot, collectSpotLinks(spot));
  const status = getOpenStatus(spot);
  const tier = getPriceTier(spot);
  const amenities = getAmenities(spot).slice(0, 3);
  const badge = getCuratedBadge(spot);
  const nightly = formatNightlyRate(spot.priceUsd, currency);
  const CategoryIcon = CATEGORY_ICON[spot.category];
  const verified = spot.verification.registryKind !== 'Community-Curated Entry';

  /* ---------------------------------------------------------------- compact */
  if (variant === 'compact') {
    return (
      <div className={`group/card flex items-center gap-3 rounded-2xl p-2.5 ${SURFACE}`}>
        <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-[#0B1626]">
          <PalawanImage
            src={spot.imageUrl}
            mediaKey={spot.imageMediaKey}
            alt={spot.name}
            theme={spot.category}
            className="h-full w-full"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <span className={`truncate font-display text-xs font-bold ${TEXT_PRIMARY}`}>
              {spot.name}
            </span>
            {verified && <BadgeCheck size={12} strokeWidth={2} className="shrink-0 text-[#7DD3FC]" />}
          </div>
          <div className={`mt-0.5 truncate text-[10.5px] ${TEXT_MUTED}`}>
            {spot.hubName} · {spot.categoryLabel}
          </div>
          <div className={`mt-1 flex items-center gap-2 text-[10.5px] ${TEXT_MUTED}`}>
            <span className="inline-flex items-center gap-0.5 tabular-nums">
              <Star size={11} strokeWidth={1.75} className={GOLD_FILL} />
              <span className={GOLD}>{spot.rating > 0 ? spot.rating.toFixed(1) : '—'}</span>
            </span>
            <span className="truncate">{nightly ?? spot.feeNote}</span>
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-1">
          <button
            type="button"
            onClick={() => onToggleItinerary(spot)}
            aria-label={inTrip ? `Remove ${spot.name}` : `Save ${spot.name}`}
            aria-pressed={inTrip}
            className={`grid h-7 w-7 place-items-center rounded-lg border transition-colors ${
              inTrip
                ? 'border-white/25 bg-white/20 text-white'
                : 'border-white/10 bg-white/[0.05] text-[#CBD5E1] hover:bg-white/[0.12]'
            }`}
          >
            <Bookmark size={13} strokeWidth={1.75} className={inTrip ? 'fill-current' : ''} />
          </button>
          <button
            type="button"
            onClick={() => onOpenDetail(spot)}
            aria-label={`Details for ${spot.name}`}
            className="grid h-7 w-7 place-items-center rounded-lg border border-white/10 bg-white/[0.05] text-white transition-colors hover:bg-white/[0.12]"
          >
            <ArrowRight size={13} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    );
  }

  /* --------------------------------------------------------------- registry */
  if (variant === 'registry') {
    return (
      <div className={`flex flex-col gap-3 rounded-2xl p-4 ${SURFACE}`}>
        <div className="min-w-0">
          <div className={`flex items-center justify-between gap-2 text-[10.5px] ${TEXT_MUTED}`}>
            <span className="truncate">{spot.hubName}</span>
            <span className="shrink-0 rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold text-slate-200">
              {spot.verification.registryKind}
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5">
            <span className={`truncate font-display text-sm font-bold ${TEXT_PRIMARY}`}>
              {spot.name}
            </span>
            {spot.verification.bookingVerified && (
              <BadgeCheck
                size={14}
                strokeWidth={2}
                className="shrink-0 text-emerald-400"
                aria-label="Booking channels verified"
              />
            )}
          </div>
          <div className={`mt-0.5 truncate text-[11px] ${TEXT_MUTED}`}>
            {spot.verification.authority}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px]">
            <span
              className={`font-semibold ${
                spot.verification.bookingVerified ? 'text-emerald-300' : 'text-amber-300'
              }`}
            >
              {spot.verification.bookingVerified ? 'Booking Verified' : 'Pending Audit'}
            </span>
            {spot.verification.permitOrAccreditationId && (
              <span className="font-mono text-[#7DD3FC]">
                ID: {spot.verification.permitOrAccreditationId}
              </span>
            )}
            {spot.verification.lastChecked && (
              <span className="text-[#64748B]">· {spot.verification.lastChecked}</span>
            )}
          </div>
        </div>

        <div className={`${PANEL} space-y-2 p-2.5`}>
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Star size={11} strokeWidth={1.75} className={GOLD_FILL} />
              <span className={GOLD}>{spot.rating > 0 ? spot.rating.toFixed(1) : '—'}</span>
            </span>
            <span className="tabular-nums text-slate-300">{nightly ?? spot.feeNote}</span>
          </div>
          {links.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {links.slice(0, 6).map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${spot.name} — ${link.label}`}
                  title={link.label}
                  className={SQUIRCLE}
                >
                  <LinkIcon kind={link.kind} label={link.label} size={16} />
                  <span className="sr-only">{LINK_KIND_LABEL[link.kind]}</span>
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {onFocusSpot && (
            <button
              type="button"
              onClick={() => onFocusSpot(spot.id)}
              className={`flex-1 rounded-xl px-3 py-2 text-[11px] font-semibold ${CTA_GLASS}`}
            >
              Locate
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenDetail(spot)}
            className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-white px-3 text-[11px] font-bold text-slate-950 hover:bg-[#F1F5F9]"
          >
            Details
            <ArrowRight size={16} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------- default/featured */
  const directionsUrl = `https://www.openstreetmap.org/?mlat=${spot.lat}&mlon=${spot.lng}#map=15/${spot.lat}/${spot.lng}`;

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => onOpenDetail(spot)}
      className={`group/card flex cursor-pointer flex-col overflow-hidden rounded-[22px] ${SURFACE} ${
        variant === 'featured' ? 'h-full' : ''
      }`}
    >
      {/* Hero: category pill / curated badge / save */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0B1626]">
        <PalawanImage
          src={spot.imageUrl}
          mediaKey={spot.imageMediaKey}
          alt={spot.name}
          theme={spot.category}
          className="h-full w-full transition-transform duration-500 ease-out group-hover/card:scale-[1.04]"
          eager={variant === 'featured' || index < 2}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090F1D] via-[#090F1D]/20 to-transparent" />

        <div className="absolute inset-x-2.5 top-2.5 flex items-start gap-2">
          <span className={BADGE_GLASS}>
            <CategoryIcon
              size={ICON_META}
              strokeWidth={ICON_STROKE}
              className="shrink-0 text-[#7DD3FC]"
            />
            <span className="hidden max-w-[7rem] truncate sm:inline">{spot.categoryLabel}</span>
          </span>
          <span className="ml-auto flex items-center gap-1.5">
            <span className={BADGE_GOLD}>
              <Sparkles size={12} strokeWidth={2} className="shrink-0" />
              <span className="hidden max-w-[7.5rem] truncate sm:inline">{badge}</span>
            </span>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onToggleItinerary(spot);
              }}
              aria-label={inTrip ? `Remove ${spot.name} from trip` : `Save ${spot.name} to trip`}
              aria-pressed={inTrip}
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border backdrop-blur-md transition-colors ${
                inTrip
                  ? 'border-white/30 bg-white/25 text-white'
                  : 'border-white/15 bg-black/35 text-white hover:bg-white/20'
              }`}
            >
              <Bookmark
                size={ICON_ACTION}
                strokeWidth={ICON_STROKE}
                className={inTrip ? 'fill-current' : ''}
              />
            </button>
          </span>
        </div>

        {(spot.videoUrl || spot.videoMediaKey) && (
          <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/45 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
            Video
          </span>
        )}
      </div>

      {/* Header, rating line, curator note */}
      <div className="min-w-0 px-3.5 pt-3">
        <h3 className={`font-display text-[15px] font-bold leading-snug ${TEXT_PRIMARY}`}>
          <span className="flex items-center gap-1.5">
            <span className="line-clamp-1">{spot.name}</span>
            {verified && (
              <BadgeCheck
                size={ICON_META}
                strokeWidth={ICON_STROKE}
                className="shrink-0 text-[#7DD3FC]"
                aria-label="Verified location"
              />
            )}
          </span>
        </h3>

        <div className={`mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] ${TEXT_MUTED}`}>
          <span
            className="inline-flex items-center gap-1 font-semibold tabular-nums"
            title={
              spot.verification.ratingsVerified
                ? `Verified rating source: ${spot.verification.ratingSource}`
                : 'Editorial score — not sourced from a review platform'
            }
          >
            <Star
              size={ICON_META - 2}
              strokeWidth={ICON_STROKE}
              className={`shrink-0 ${GOLD_FILL} text-[#F59E0B]`}
            />
            <span className={GOLD}>{spot.rating > 0 ? spot.rating.toFixed(1) : '—'}</span>
            {spot.verification.ratingsVerified && spot.reviewCount > 0 && (
              <span className="font-normal text-[#64748B]">({formatCount(spot.reviewCount)})</span>
            )}
          </span>
          {tier && (
            <>
              <span aria-hidden="true" className="text-[#334155]">·</span>
              <span className="font-semibold text-[#CBD5E1]">{tier}</span>
            </>
          )}
          <span aria-hidden="true" className="text-[#334155]">·</span>
          <span className="truncate">{spot.hubName}</span>
        </div>

        <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-[#CBD5E1]">
          {spot.description}
        </p>
      </div>

      {/* Metadata rows + contextual Lucide feature chips (zero checkmarks) */}
      <div className="space-y-1.5 px-3.5 pt-2.5 text-[11px]">
        <div className={`flex items-start gap-1.5 ${TEXT_MUTED}`}>
          <MapPin
            size={ICON_META}
            strokeWidth={ICON_STROKE}
            className="mt-px shrink-0 text-[#7DD3FC]"
          />
          <span className="truncate">{spot.locationLabel}</span>
        </div>
        <div className={`flex items-start gap-1.5 ${TEXT_MUTED}`}>
          <Clock
            size={ICON_META}
            strokeWidth={ICON_STROKE}
            className="mt-px shrink-0 text-[#7DD3FC]"
          />
          <span className="flex min-w-0 items-center gap-1.5">
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${STATUS_DOT[status.state]}`}
            />
            <span className="truncate">{status.label}</span>
          </span>
        </div>
        {amenities.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5">
            {amenities.map((amenity) => (
              <span
                key={amenity}
                className="inline-flex min-w-0 items-center gap-1 text-[10.5px] text-[#94A3B8]"
              >
                <FeatureIcon
                  label={amenity}
                  size={12}
                  strokeWidth={ICON_STROKE}
                  className="shrink-0 text-[#7DD3FC]"
                />
                <span className="truncate">{amenity}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Contact squircles */}
      {links.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 px-3.5">
          {links.slice(0, 6).map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
              aria-label={`${spot.name} — ${link.label}`}
              title={link.label}
              className={SQUIRCLE}
            >
              <LinkIcon kind={link.kind} label={link.label} size={16} />
              <span className="sr-only">{LINK_KIND_LABEL[link.kind]}</span>
            </a>
          ))}
        </div>
      )}

      {/* Action footer: crimson conversion, white directions, glass details */}
      <div className="mt-3 flex items-center gap-1.5 px-3.5 pb-3.5">
        {primary.kind === 'book' && (
          <a
            href={primary.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => event.stopPropagation()}
            className={`inline-flex min-h-[42px] min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 text-[12px] font-bold sm:min-h-[36px] sm:text-[11.5px] ${CTA_CRIMSON}`}
          >
            <CalendarCheck size={ICON_ACTION} strokeWidth={ICON_STROKE} className="shrink-0" />
            <span className="truncate">{primary.label}</span>
          </a>
        )}

        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => event.stopPropagation()}
          className={`inline-flex min-h-[42px] min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 text-[12px] font-bold sm:min-h-[36px] sm:text-[11.5px] ${CTA_WHITE}`}
        >
          <Navigation size={ICON_ACTION} strokeWidth={ICON_STROKE} className="shrink-0" />
          <span>Directions</span>
        </a>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onOpenDetail(spot);
          }}
          className={`inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1 rounded-lg px-2.5 text-[12px] font-semibold sm:min-h-[36px] sm:text-[11.5px] ${CTA_GLASS}`}
        >
          <span>Details</span>
          <ChevronRight size={ICON_META} strokeWidth={ICON_STROKE} className="shrink-0" />
        </button>
      </div>
    </motion.article>
  );
};
