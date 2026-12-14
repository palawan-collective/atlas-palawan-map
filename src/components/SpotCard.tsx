import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Bookmark, CheckCircle2, Clock, Compass, MapPin, Star } from 'lucide-react';
import { Currency, PalawanSpot, SpotCategory } from '../types/palawan';
import { formatCount, formatNightlyRate } from '../utils/currency';
import {
  collectContactLinks,
  getAmenities,
  getCuratedBadge,
  getOpenStatus,
  getPrimaryAction,
  getPriceTier,
} from '../utils/spotDisplay';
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

const CATEGORY_ICON: Record<SpotCategory, React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>> = {
  beach: Compass,
  lagoon: Compass,
  resort: Bookmark,
  'eco-lodge': Compass,
};

/** Status dot colour: green when open, amber when closed, grey when unknown. */
const STATUS_DOT: Record<'open' | 'closed' | 'unknown', string> = {
  open: 'bg-emerald-400',
  closed: 'bg-amber-400',
  unknown: 'bg-slate-400',
};

/**
 * The scannable location card from the reference design.
 *
 * Kept deliberately light: one hero image, name + rating + price tier, a
 * two-line curator note, three practical rows, the contact icon bar, and a
 * primary CTA beside "Details". Everything deep lives in SpotDetailDrawer.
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
  const primary = getPrimaryAction(spot, links);
  const status = getOpenStatus(spot);
  const tier = getPriceTier(spot);
  const amenities = getAmenities(spot);
  const badge = getCuratedBadge(spot);
  const nightly = formatNightlyRate(spot.priceUsd, currency);
  const CategoryIcon = CATEGORY_ICON[spot.category];

  const hero = (
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#132B4D]">
      <PalawanImage
        src={spot.imageUrl}
        alt={spot.name}
        theme={spot.category}
        className="w-full h-full transition-transform duration-500 ease-out group-hover/card:scale-[1.04]"
        eager={variant === 'featured' || index < 2}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050D1A]/90 via-[#050D1A]/15 to-transparent" />

      {/* Top-left: category pill. Top-centre: curated badge. Top-right: save. */}
      <div className="absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-2">
        <span className="spatial-glass-dark inline-flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white">
          <CategoryIcon size={16} strokeWidth={1.75} className="text-[#2DD4BF]" />
          <span className="max-w-[7.5rem] truncate">{spot.categoryLabel}</span>
        </span>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onToggleItinerary(spot);
          }}
          aria-label={inTrip ? `Remove ${spot.name} from trip` : `Save ${spot.name} to trip`}
          aria-pressed={inTrip}
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors ${
            inTrip
              ? 'border-[#2DD4BF] bg-[#0D9488] text-white'
              : 'spatial-glass-dark border-white/25 text-white hover:bg-[#132B4D]'
          }`}
        >
          <Bookmark size={16} strokeWidth={1.75} className={inTrip ? 'fill-current' : ''} />
        </button>
      </div>

      <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#071426]/85 px-2.5 py-1 text-[11px] font-semibold text-amber-200 ring-1 ring-amber-300/30 backdrop-blur-sm">
        <Star size={13} strokeWidth={1.75} className="fill-amber-300 text-amber-300" />
        {badge}
      </span>

      {spot.videoUrl || spot.videoMediaKey ? (
        <span className="absolute bottom-2.5 right-2.5 rounded-full bg-[#071426]/85 px-2 py-1 text-[10px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-sm">
          Video
        </span>
      ) : null}
    </div>
  );

  const header = (
    <div className="min-w-0 px-3.5 pt-3">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-display text-[15px] font-bold leading-snug text-white">
          <span className="line-clamp-1">{spot.name}</span>
        </h3>
        {spot.verification.registryKind !== 'Community-Curated Entry' && (
          <span
            title={`Verified: ${spot.verification.authority}`}
            className="mt-0.5 shrink-0 text-[#2DD4BF]"
          >
            <CheckCircle2 size={16} strokeWidth={1.75} aria-label="Verified location" />
          </span>
        )}
      </div>

      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-300">
        <span
          className="inline-flex items-center gap-1 font-semibold tabular-nums text-white"
          title={
            spot.verification.ratingsVerified
              ? `Verified rating source: ${spot.verification.ratingSource}`
              : 'Editorial score — not sourced from a review platform'
          }
        >
          <Star size={13} strokeWidth={1.75} className="fill-amber-400 text-amber-400" />
          {spot.rating > 0 ? spot.rating.toFixed(1) : '—'}
          {spot.verification.ratingsVerified && spot.reviewCount > 0 && (
            <span className="font-normal text-slate-400">({formatCount(spot.reviewCount)})</span>
          )}
        </span>
        {tier && (
          <>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="font-semibold text-emerald-300" title="Price tier">
              {tier}
            </span>
          </>
        )}
        <span aria-hidden="true" className="text-slate-600">
          ·
        </span>
        <span className="truncate">{spot.hubName}</span>
      </div>

      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-300">{spot.description}</p>
    </div>
  );

  const meta = (
    <div className="space-y-1.5 px-3.5 pt-3 text-[11px] text-slate-300">
      <div className="flex items-start gap-1.5">
        <MapPin size={16} strokeWidth={1.75} className="mt-px shrink-0 text-[#2DD4BF]" />
        <span className="truncate">{spot.locationLabel}</span>
      </div>

      <div className="flex items-start gap-1.5">
        <Clock size={16} strokeWidth={1.75} className="mt-px shrink-0 text-[#2DD4BF]" />
        <span className="flex min-w-0 items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${STATUS_DOT[status.state]}`}
          />
          <span className="truncate">{status.label}</span>
        </span>
      </div>

      {amenities.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {amenities.slice(0, 3).map((amenity) => (
            <span
              key={amenity}
              className="inline-flex max-w-full items-center rounded-md bg-white/[0.07] px-2 py-0.5 text-[10.5px] font-medium text-slate-200 ring-1 ring-inset ring-white/10"
            >
              <span className="truncate">{amenity}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );

  const contactBar =
    links.length > 0 ? (
      <div className="mt-3 flex flex-wrap items-center gap-1.5 px-3.5">
        {links.slice(0, 7).map((link) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => event.stopPropagation()}
            aria-label={`${spot.name} — ${link.label}`}
            title={link.label}
            className="grid h-8 w-8 place-items-center rounded-full border border-white/12 bg-[#132B4D] text-slate-200 transition-colors hover:border-[#2DD4BF]/50 hover:text-white"
          >
            <LinkIcon kind={link.kind} size={16} />
            <span className="sr-only">{LINK_KIND_LABEL[link.kind]}</span>
          </a>
        ))}
      </div>
    ) : null;

  const footer = (
    <div className="mt-3 flex items-center gap-2 px-3.5 pb-3.5">
      <a
        href={primary.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(event) => event.stopPropagation()}
        className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2DD4BF] px-3 text-xs font-bold text-[#04211F] transition-colors hover:bg-[#5EEAD4]"
      >
        {primary.kind === 'directions' ? (
          <Compass size={18} strokeWidth={1.75} />
        ) : (
          <Bookmark size={18} strokeWidth={1.75} />
        )}
        <span>{primary.label}</span>
      </a>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onOpenDetail(spot);
        }}
        className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.06] px-3 text-xs font-bold text-white transition-colors hover:bg-white/[0.12]"
      >
        <span>Details</span>
        <ArrowRight size={18} strokeWidth={1.75} />
      </button>
    </div>
  );

  if (variant === 'compact') {
    return (
      <div
        className="group/card flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-[#0A192F]/85 p-2.5 text-left transition-colors hover:border-white/25"
        role="group"
      >
        <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-[#132B4D]">
          <PalawanImage src={spot.imageUrl} alt={spot.name} theme={spot.category} className="h-full w-full" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <span className="truncate font-display text-xs font-bold text-white">{spot.name}</span>
            {spot.verification.ratingsVerified && (
              <CheckCircle2 size={12} strokeWidth={1.75} className="shrink-0 text-[#2DD4BF]" />
            )}
          </div>
          <div className="mt-0.5 truncate text-[10.5px] text-slate-400">
            {spot.hubName} · {spot.categoryLabel}
          </div>
          <div className="mt-1 flex items-center gap-2 text-[10.5px] text-slate-300">
            <span className="inline-flex items-center gap-0.5 tabular-nums">
              <Star size={11} strokeWidth={1.75} className="fill-amber-400 text-amber-400" />
              {spot.rating > 0 ? spot.rating.toFixed(1) : '—'}
            </span>
            <span className="truncate">{nightly ?? spot.feeNote}</span>
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-1">
          <button
            type="button"
            onClick={() => onToggleItinerary(spot)}
            aria-label={inTrip ? `Remove ${spot.name}` : `Save ${spot.name}`}
            className={`grid h-7 w-7 place-items-center rounded-full border ${
              inTrip ? 'border-[#2DD4BF] bg-[#0D9488] text-white' : 'border-white/15 text-slate-300'
            }`}
          >
            <Bookmark size={13} strokeWidth={1.75} className={inTrip ? 'fill-current' : ''} />
          </button>
          <button
            type="button"
            onClick={() => onOpenDetail(spot)}
            aria-label={`Details for ${spot.name}`}
            className="grid h-7 w-7 place-items-center rounded-full border border-white/15 text-white"
          >
            <ArrowRight size={13} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    );
  }

  if (variant === 'registry') {
    return (
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-[#132B4D]/75 p-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
            <span>{spot.hubName}</span>
            <span className="font-medium text-emerald-400">{spot.verification.registryKind}</span>
          </div>
          <div className="mt-1 font-display text-sm font-bold text-white">{spot.name}</div>
          <div className="mt-1 text-[11px] text-slate-300">{spot.verification.authority}</div>
        </div>
        <div className="space-y-2.5 border-t border-white/10 pt-2.5 text-[11px]">
          {contactBar}
          <div className="flex items-center justify-between gap-2">
            {onFocusSpot && (
              <button
                type="button"
                onClick={() => onFocusSpot(spot.id)}
                className="font-semibold text-emerald-300 hover:underline"
              >
                Locate pin on map
              </button>
            )}
            <span className="tabular-nums text-slate-400">{nightly ?? spot.feeNote}</span>
          </div>
          <button
            type="button"
            onClick={() => onOpenDetail(spot)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-white hover:bg-white/[0.12]"
          >
            Details
            <ArrowRight size={16} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    );
  }

  // default + featured: the full scannable card.
  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => onOpenDetail(spot)}
      className={`group/card flex cursor-pointer flex-col overflow-hidden rounded-[22px] border border-white/12 bg-[#0A192F]/92 backdrop-blur-md spatial-card-depth ${
        variant === 'featured' ? 'h-full' : ''
      }`}
    >
      {hero}
      {header}
      {meta}
      <div className="mt-auto">
        {contactBar}
        {footer}
      </div>
    </motion.article>
  );
};
