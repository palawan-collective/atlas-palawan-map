import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  Check,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  Film,
  Image as ImageIcon,
  MapPin,
  Navigation,
  Pencil,
  ShieldCheck,
  Star,
  Sun,
  Wallet,
  X,
} from 'lucide-react';
import { useDialog } from '../hooks/useDialog';
import { Currency, PalawanSpot } from '../types/palawan';
import { formatNightlyRate } from '../utils/currency';
import { useMediaSrc } from '../hooks/useMediaSrc';
import { PalawanImage } from './PalawanImage';
import { SpotActionLinks } from './SpotActionLinks';

interface LocationDetailModalProps {
  spot: PalawanSpot | null;
  currency: Currency;
  inTrip: boolean;
  onClose: () => void;
  onToggleItinerary: (spot: PalawanSpot) => void;
  onFocusOnMap: (spot: PalawanSpot) => void;
  onEditSpot: (spot: PalawanSpot) => void;
}

export const LocationDetailModal: React.FC<LocationDetailModalProps> = ({
  spot,
  currency,
  inTrip,
  onClose,
  onToggleItinerary,
  onFocusOnMap,
  onEditSpot,
}) => {
  const [mediaMode, setMediaMode] = useState<'photo' | 'video'>('photo');
  const [copiedCoords, setCopiedCoords] = useState(false);
  const dialogRef = useDialog<HTMLElement>({ open: Boolean(spot), onClose });
  const imageSrc = useMediaSrc(spot?.imageMediaKey, spot?.imageUrl ?? '');
  const mediaSrc = useMediaSrc(
    spot?.videoMediaKey,
    spot?.videoUrl ?? ''
  );

  useEffect(() => {
    setMediaMode(spot?.videoUrl || spot?.videoMediaKey ? 'video' : 'photo');
    setCopiedCoords(false);
  }, [spot?.id, spot?.videoUrl, spot?.videoMediaKey]);

  const formatRate = (usd?: number) => formatNightlyRate(usd, currency, 'long');

  const handleCopyGps = async () => {
    if (!spot) return;
    try {
      await navigator.clipboard.writeText(`${spot.lat.toFixed(5)}, ${spot.lng.toFixed(5)}`);
      setCopiedCoords(true);
      setTimeout(() => setCopiedCoords(false), 1800);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  return (
    <AnimatePresence>
      {spot && (
        <div
          className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={spot.name}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B1215]/60 backdrop-blur-sm"
          />

          {/* Uniform Sleek Pop-Up Curated Card (Mobile Sheet -> Centered Tablet/Desktop Card) */}
          <motion.article
            ref={dialogRef}
            tabIndex={-1}
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full sm:max-w-[680px] max-h-[93vh] sm:max-h-[89vh] bg-[#0D1F38] text-white rounded-t-[28px] sm:rounded-[28px] overflow-hidden flex flex-col shadow-[0_28px_70px_-16px_rgba(3,10,22,0.75)] border border-white/15"
          >
            {/* Mobile Drag Handle */}
            <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-[#0D1F38]">
              <span className="w-10 h-1 rounded-full bg-white/25" />
            </div>

            {/* Top Media Stage (Photo or Video) */}
            <div className="relative aspect-[16/10] sm:aspect-[21/10] bg-[#061224] shrink-0 overflow-hidden">
              {mediaMode === 'video' && mediaSrc ? (
                <video
                  src={mediaSrc}
                  controls
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <PalawanImage
                  src={imageSrc}
                  alt={spot.name}
                  theme={spot.category}
                  className="w-full h-full"
                  eager
                />
              )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1215]/82 via-transparent to-[#0B1215]/32" />

              {/* Top Overlay Controls */}
              <div className="absolute inset-x-0 top-0 p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="spatial-glass-dark rounded-full px-3 py-1.5 text-[11px] font-medium text-white inline-flex items-center gap-1.5 border border-white/15">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                    <span>{spot.verification.registryKind}</span>
                  </span>

                  {mediaSrc && (
                    <div className="spatial-glass-dark rounded-full p-0.5 inline-flex items-center border border-white/15">
                      <button
                        type="button"
                        onClick={() => setMediaMode('photo')}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          mediaMode === 'photo' ? 'bg-white text-slate-900' : 'text-white/85'
                        }`}
                      >
                        <ImageIcon className="w-3 h-3" />
                        <span>Photo</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMediaMode('video')}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          mediaMode === 'video' ? 'bg-white text-slate-900' : 'text-white/85'
                        }`}
                      >
                        <Film className="w-3 h-3" />
                        <span>Video</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleItinerary(spot)}
                    aria-label={inTrip ? 'Saved in trip' : 'Bookmark place'}
                    title={inTrip ? 'Saved in Trip' : 'Bookmark to Trip'}
                    className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                      inTrip
                        ? 'bg-[#0F766E] border-[#0F766E] text-white'
                        : 'spatial-glass-dark border-white/20 text-white hover:bg-white hover:text-slate-900'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${inTrip ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEditSpot(spot);
                    }}
                    aria-label="Edit location in Back Office"
                    title="Edit in Back Office"
                    className="w-10 h-10 rounded-full spatial-glass-dark border border-white/20 text-white hover:bg-white hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close curated location card"
                    className="w-10 h-10 rounded-full spatial-glass-dark border border-white/20 text-white hover:bg-white hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Bottom Hero Title Overlay */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 sm:p-6 text-white">
                <div className="flex flex-wrap items-center gap-2 text-xs text-white/90">
                  <span className="font-semibold">{spot.hubName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{spot.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    {spot.rating.toFixed(1)} ({spot.reviewCount.toLocaleString()})
                  </span>
                </div>
                <h2 className="font-display text-xl sm:text-[26px] font-bold mt-1 leading-tight">
                  {spot.name}
                </h2>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="scroll-pane flex-1 overflow-y-auto overflow-x-hidden p-5 sm:p-6 space-y-5 min-w-0">
              {/* Location Subtitle + 4-Tile Coastal Telemetry Grid */}
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" />
                <span>{spot.locationLabel}</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-2xl bg-[#132B4D] border border-white/10 p-3 flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#2DD4BF] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-medium text-slate-400">Best Time</div>
                    <div className="text-xs font-semibold text-white truncate">
                      {spot.bestTime}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#132B4D] border border-white/10 p-3 flex items-start gap-2.5">
                  <Sun className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-medium text-slate-400">Conditions</div>
                    <div className="text-xs font-semibold text-white truncate">
                      {spot.avgTemp || '29°C · Clear'}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#132B4D] border border-white/10 p-3 flex items-start gap-2.5">
                  <Compass className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-medium text-slate-400">Visit / Access</div>
                    <div className="text-xs font-semibold text-white truncate">
                      {spot.duration || spot.accessMode || 'Half-day'}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#132B4D] border border-white/10 p-3 flex items-start gap-2.5">
                  <Wallet className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-medium text-slate-400">Rate / Fee</div>
                    <div className="text-xs font-semibold text-white tabular-nums truncate">
                      {formatRate(spot.priceUsd) || spot.feeNote}
                    </div>
                  </div>
                </div>
              </div>

              {/* Description + Highlights */}
              <div>
                <p className="text-sm text-slate-200 leading-relaxed">{spot.description}</p>
                {spot.highlights.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {spot.highlights.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1.5 text-xs text-slate-100 bg-[#132B4D] border border-white/10 rounded-xl px-3 py-1.5"
                      >
                        <Check className="w-3.5 h-3.5 text-[#2DD4BF]" />
                        <span>{item}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Full Website, Booking.com, Agoda, Airbnb & Facebook, Instagram, TikTok Links */}
              <SpotActionLinks
                bookingLinks={spot.bookingLinks}
                socialLinks={spot.socialLinks}
                variant="full"
              />

              {/* GPS & Verification Provenance Block */}
              <div className="rounded-2xl border border-white/12 bg-[#132B4D] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                    <ShieldCheck className="w-4 h-4 text-[#2DD4BF]" />
                    <span>Verified Provenance</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyGps}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0D1F38] border border-white/15 text-[11px] font-mono-tech text-slate-200 hover:border-[#2DD4BF]/50 cursor-pointer tabular-nums"
                  >
                    <Compass className="w-3 h-3 text-[#2DD4BF]" />
                    <span>
                      {spot.lat.toFixed(4)}°N, {spot.lng.toFixed(4)}°E
                    </span>
                    {copiedCoords ? (
                      <Check className="w-3 h-3 text-emerald-300" />
                    ) : (
                      <Copy className="w-3 h-3 text-slate-400" />
                    )}
                  </button>
                </div>

                <div className="text-xs text-slate-300 space-y-1">
                  <div>
                    <strong className="text-white">Authority:</strong>{' '}
                    {spot.verification.authority}
                  </div>
                  <div>
                    <strong className="text-white">Field Note:</strong>{' '}
                    {spot.verification.fieldNote}
                  </div>
                </div>

                <div className="pt-1 flex flex-wrap items-center gap-3 text-xs font-semibold">
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${spot.lat}&mlon=${spot.lng}#map=15/${spot.lat}/${spot.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#2DD4BF] hover:underline"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>OpenStreetMap Pin</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            {/* Sticky Bottom Action Bar */}
            <div className="px-5 sm:px-6 py-4 bg-[#0A192F] border-t border-white/10 flex items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onFocusOnMap(spot);
                  onClose();
                }}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#132B4D] hover:bg-[#193863] border border-white/12 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Navigation className="w-3.5 h-3.5 text-[#2DD4BF]" />
                <span>View on map</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleItinerary(spot)}
                className={`min-h-[44px] inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  inTrip
                    ? 'bg-slate-700 text-white hover:bg-slate-600'
                    : 'bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-sm'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${inTrip ? 'fill-current' : ''}`} />
                <span>{inTrip ? 'Saved in Trip' : 'Save to Trip'}</span>
              </button>
            </div>
          </motion.article>
        </div>
      )}
    </AnimatePresence>
  );
};
