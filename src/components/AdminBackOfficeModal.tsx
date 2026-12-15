import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  Compass,
  Eye,
  Film,
  Image as ImageIcon,
  MapPin,
  PanelBottom,
  Pencil,
  Plus,
  Radio,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useDialog } from '../hooks/useDialog';
import { useMediaSrc } from '../hooks/useMediaSrc';
import { PALAWAN_HUBS } from '../data/palawanData';
import { DEFAULT_FOOTER_CONTENT } from '../data/islandEditorialData';
import {
  CuratedBadge,
  EditorialConfig,
  FooterContent,
  HubId,
  IslandPulseItem,
  IslandStory,
  PalawanSpot,
  PriceTier,
  SpotCategory,
  SpotFaq,
  SpotLink,
  SpotLinkKind,
  SpotMedia,
  SpotReview,
  VerificationProvenance,
} from '../types/palawan';
import {
  FeaturedWorkspace,
  FooterWorkspace,
  PulseWorkspace,
  StoriesWorkspace,
} from './AdminEditorialWorkspaces';
import { CATEGORY_ICON, CATEGORY_META } from './CategoryIcon';
import { LINK_KIND_LABEL } from './LinkIcon';
import { SpotCard } from './SpotCard';
import { SpotDetailDrawer } from './SpotDetailDrawer';
import {
  MAX_MEDIA_BYTES,
  MAX_VIDEO_BYTES,
  readFileAsDataUrl,
  saveMediaBlob,
} from '../utils/spotStorage';
import { PalawanImage } from './PalawanImage';

export type AdminWorkspaceTab = 'directory' | 'featured' | 'stories' | 'pulse' | 'footer';

interface AdminBackOfficeModalProps {
  open: boolean;
  spots: PalawanSpot[];
  initialEditSpotId: string | null;
  onClose: () => void;
  onSaveSpot: (spot: PalawanSpot) => void;
  onDeleteSpot: (spotId: string) => void;
  onResetDefaults: () => void | Promise<void>;
  stories: IslandStory[];
  onSaveStory: (story: IslandStory) => void;
  onDeleteStory: (storyId: string) => void;
  pulseItems: IslandPulseItem[];
  onSavePulse: (item: IslandPulseItem) => void;
  onDeletePulse: (itemId: string) => void;
  editorialConfig: EditorialConfig;
  onSaveEditorialConfig: (config: EditorialConfig) => void;
  /** Site footer copy; defaults to the shipped legal/brand text. */
  footerContent?: FooterContent;
  onSaveFooterContent?: (footer: FooterContent) => void;
  /** Optional host-level notification channel for failures. */
  onNotice?: (message: string) => void;
}

const HUB_DEFAULT_COORDS: Record<Exclude<HubId, 'all'>, { name: string; lat: number; lng: number }> = {
  'puerto-princesa': { name: 'Puerto Princesa', lat: 9.97, lng: 118.78 },
  'port-barton': { name: 'Port Barton', lat: 10.495, lng: 119.225 },
  'el-nido': { name: 'El Nido', lat: 11.195, lng: 119.365 },
  coron: { name: 'Coron', lat: 11.94, lng: 120.18 },
};

const CURATED_BADGES: CuratedBadge[] = ["Editor's Pick", 'Hidden Gem', 'Local Favourite', 'New'];
const PRICE_TIERS: PriceTier[] = ['₱', '₱₱', '₱₱₱', '₱₱₱₱'];
const LINK_KINDS = Object.keys(LINK_KIND_LABEL) as SpotLinkKind[];

const uid = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const inputClass =
  'w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B] focus:outline-none focus:border-white/30';
const selectClass = `${inputClass} [color-scheme:dark]`;
const labelClass = 'block text-[11px] font-semibold text-[#94A3B8] mb-1';
const panelClass =
  'bg-white/[0.035] rounded-xl p-4 border border-white/[0.07] space-y-3';

/** Gallery thumbnail that resolves an IndexedDB media key when present. */
const GalleryThumb: React.FC<{ media: SpotMedia; alt: string }> = ({ media, alt }) => {
  const src = useMediaSrc(media.mediaKey, media.url);
  return (
    <PalawanImage src={src} alt={media.alt || alt} theme="beach" className="h-full w-full" />
  );
};

const CATEGORY_DEFAULTS: Record<SpotCategory, string> = {
  beach: 'Top-Rated Beach',
  lagoon: 'Hidden Lagoon',
  resort: 'Island Resort',
  'eco-lodge': 'Eco-Lodge',
};

function createBlankSpot(): PalawanSpot {
  return {
    id: `custom-spot-${Date.now()}`,
    hub: 'el-nido',
    hubName: 'El Nido',
    name: '',
    locationLabel: 'Bacuit Bay, El Nido',
    category: 'lagoon',
    categoryLabel: 'Hidden Lagoon',
    lat: 11.195,
    lng: 119.365,
    rating: 0,
    reviewCount: 0,
    description: '',
    highlights: ['Curated Palawan stop', 'Open-source GPS pin'],
    bestTime: '08:00 AM – 04:00 PM',
    avgTemp: '29°C · Clear',
    duration: 'Half-day',
    accessMode: 'Boat / Road',
    feeNote: 'Free / Municipal Pass',
    recommendedDay: 3,
    featuredInOffers: false,
    imageUrl: '',
    videoUrl: '',
    bookingLinks: {
      officialUrl: '',
      officialLabel: 'Official Site',
      bookingComUrl: '',
      agodaUrl: '',
      airbnbUrl: '',
    },
    socialLinks: {
      facebookUrl: '',
      instagramUrl: '',
      tiktokUrl: '',
    },
    verification: {
      authority: 'Palawan Back Office curated entry',
      registryKind: 'Community-Curated Entry',
      coordinateSource: 'Manual admin pin',
      bookingVerified: false,
      lastChecked: new Date().toISOString().slice(0, 7),
      fieldNote: 'Added via the Back Office editor. Not independently verified yet.',
      ratingSource: undefined,
      ratingsVerified: false,
    },
  };
}

export const AdminBackOfficeModal: React.FC<AdminBackOfficeModalProps> = ({
  open,
  spots,
  initialEditSpotId,
  onClose,
  onSaveSpot,
  onDeleteSpot,
  onResetDefaults,
  stories,
  onSaveStory,
  onDeleteStory,
  pulseItems,
  onSavePulse,
  onDeletePulse,
  editorialConfig,
  onSaveEditorialConfig,
  footerContent = DEFAULT_FOOTER_CONTENT,
  onSaveFooterContent = () => {},
  onNotice,
}) => {
  const [workspace, setWorkspace] = useState<AdminWorkspaceTab>('directory');
  const [search, setSearch] = useState('');
  const [hubFilter, setHubFilter] = useState<HubId>('all');
  const [verifyFilter, setVerifyFilter] = useState<'all' | 'verified' | 'pending'>('all');
  const [draft, setDraft] = useState<PalawanSpot | null>(null);
  const [highlightsText, setHighlightsText] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [mediaBusy, setMediaBusy] = useState(false);
  const [galleryUrlInput, setGalleryUrlInput] = useState('');
  // Live preview uses the real card + drawer components the public site renders.
  const [previewTab, setPreviewTab] = useState<'card' | 'drawer'>('card');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const statusTimer = useRef<number | null>(null);
  const dialogRef = useDialog<HTMLDivElement>({ open, onClose });

  // Only react to the dialog opening or to a *new* edit target. Depending on
  // `spots` here used to re-populate the draft right after a save, making the
  // form spring back open as if the save had failed.
  useEffect(() => {
    if (!open) return;
    if (initialEditSpotId) {
      const target = spots.find((s) => s.id === initialEditSpotId);
      if (target) {
        setWorkspace('directory');
        setDraft(structuredClone(target));
        setHighlightsText(target.highlights.join(', '));
        return;
      }
    }
    setDraft(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialEditSpotId]);

  useEffect(
    () => () => {
      if (statusTimer.current !== null) window.clearTimeout(statusTimer.current);
    },
    []
  );

  const imageSrc = useMediaSrc(draft?.imageMediaKey, draft?.imageUrl ?? '');
  const videoSrc = useMediaSrc(draft?.videoMediaKey, draft?.videoUrl ?? '');

  const filteredSpots = useMemo(() => {
    const q = search.trim().toLowerCase();
    return spots.filter((s) => {
      const matchHub = hubFilter === 'all' || s.hub === hubFilter;
      const matchVerify =
        verifyFilter === 'all' ||
        (verifyFilter === 'verified'
          ? s.verification.bookingVerified
          : !s.verification.bookingVerified);
      const matchSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.hubName.toLowerCase().includes(q) ||
        s.categoryLabel.toLowerCase().includes(q);
      return matchHub && matchVerify && matchSearch;
    });
  }, [spots, hubFilter, verifyFilter, search]);

  if (!open) return null;

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    if (statusTimer.current !== null) window.clearTimeout(statusTimer.current);
    statusTimer.current = window.setTimeout(() => setStatusMessage(null), 3200);
  };

  const reportFailure = (msg: string) => {
    showToast(msg);
    onNotice?.(msg);
  };

  const startEdit = (spot: PalawanSpot) => {
    setDraft(structuredClone(spot));
    setHighlightsText(spot.highlights.join(', '));
    setConfirmDeleteId(null);
  };

  const startCreate = () => {
    const blank = createBlankSpot();
    setDraft(blank);
    setHighlightsText(blank.highlights.join(', '));
    setConfirmDeleteId(null);
  };

  const formatMb = (bytes: number) => `${Math.round(bytes / (1024 * 1024))} MB`;

  /**
   * Uploads are kept in a dedicated IndexedDB store and referenced by key, so
   * a large photo/video never bloats (or blows the quota of) the catalog.
   * Inline `data:` URLs are only used as a last resort.
   */
  const storeMedia = async (file: File, kind: 'image' | 'video') => {
    if (!draft) return;
    const limit = kind === 'image' ? MAX_MEDIA_BYTES : MAX_VIDEO_BYTES;
    if (file.size > limit) {
      reportFailure(
        `That ${kind} is ${formatMb(file.size)}. The limit is ${formatMb(
          limit
        )} — try a smaller file or paste a link instead.`
      );
      return;
    }

    setMediaBusy(true);
    try {
      const key = await saveMediaBlob(file, file.name);
      setDraft((current) =>
        current
          ? kind === 'image'
            ? { ...current, imageMediaKey: key, imageUrl: '' }
            : { ...current, videoMediaKey: key, videoUrl: '' }
          : current
      );
      showToast(`Stored ${kind} "${file.name}" on this device.`);
    } catch (error) {
      // Storage may be blocked (private mode, quota). Fall back to an inline
      // copy for this session rather than losing the file.
      try {
        const dataUrl = await readFileAsDataUrl(file);
        setDraft((current) =>
          current
            ? kind === 'image'
              ? { ...current, imageUrl: dataUrl, imageMediaKey: undefined }
              : { ...current, videoUrl: dataUrl, videoMediaKey: undefined }
            : current
        );
        reportFailure(
          error instanceof Error
            ? `${error.message} The file is used for this session only.`
            : 'The file could not be stored and is used for this session only.'
        );
      } catch {
        reportFailure('That file could not be read. Try a different file.');
      }
    } finally {
      setMediaBusy(false);
    }
  };

  /** Adds a gallery image, stored in the media store when possible. */
  const addGalleryImage = async (file: File) => {
    if (!draft) return;
    if (file.size > MAX_MEDIA_BYTES) {
      reportFailure(
        `That image is ${formatMb(file.size)}. The limit is ${formatMb(MAX_MEDIA_BYTES)}.`
      );
      return;
    }
    setMediaBusy(true);
    try {
      const key = await saveMediaBlob(file, file.name);
      setDraft((current) =>
        current
          ? {
              ...current,
              gallery: [...(current.gallery ?? []), { id: uid('media'), url: '', mediaKey: key }],
            }
          : current
      );
      showToast(`Added "${file.name}" to the gallery.`);
    } catch (error) {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        setDraft((current) =>
          current
            ? {
                ...current,
                gallery: [...(current.gallery ?? []), { id: uid('media'), url: dataUrl }],
              }
            : current
        );
        reportFailure(
          error instanceof Error ? error.message : 'Stored in this session only.'
        );
      } catch {
        reportFailure('That image could not be read.');
      }
    } finally {
      setMediaBusy(false);
    }
  };

  const handleImageFile = (file?: File) => (file ? storeMedia(file, 'image') : Promise.resolve());
  const handleVideoFile = (file?: File) => (file ? storeMedia(file, 'video') : Promise.resolve());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    if (!draft.name.trim()) {
      showToast('Please enter a location name before saving.');
      return;
    }

    const parsedHighlights = highlightsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (!Number.isFinite(draft.lat) || !Number.isFinite(draft.lng)) {
      showToast('Enter valid latitude and longitude before saving.');
      return;
    }

    const cleaned: PalawanSpot = {
      ...draft,
      name: draft.name.trim(),
      locationLabel: draft.locationLabel.trim() || draft.hubName,
      description: draft.description.trim() || 'Curated Palawan island stop.',
      highlights: parsedHighlights.length > 0 ? parsedHighlights : ['Curated Palawan stop'],
      lat: draft.lat,
      lng: draft.lng,
      rating: Number.isFinite(draft.rating)
        ? draft.rating <= 0
          ? 0
          : Math.min(5, Math.max(0.5, draft.rating))
        : 0,
      reviewCount: Number.isFinite(draft.reviewCount) ? Math.max(0, draft.reviewCount) : 0,
      videoUrl: draft.videoUrl?.trim() || undefined,
      imageUrl: draft.imageUrl?.trim() || '',
      // An entry saved here has not been re-audited, so its ratings must not be
      // published as verified data unless the source is explicitly recorded.
      verification: {
        ...draft.verification,
        ratingsVerified: Boolean(draft.verification.ratingSource) && draft.verification.ratingsVerified === true,
      },
    };

    onSaveSpot(cleaned);
    // The catalog is persisted by the host; a failure surfaces there instead.
    showToast(`Saved "${cleaned.name}".`);
    setDraft(null);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 lg:p-6 bg-[#040B16]/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Back Office Location & Media Manager"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="flex h-[94vh] w-full min-w-0 max-w-6xl flex-col overflow-hidden rounded-t-[24px] border border-white/10 bg-[#080E1C] text-[#F8FAFC] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] sm:h-[88vh] sm:rounded-[24px]"
      >
        {/* Top Back-Office Header */}
        <header className="shrink-0 border-b border-white/[0.08] bg-[#080E1C]/85 px-5 py-3.5 backdrop-blur-xl sm:px-6 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-[11px] font-mono-tech uppercase tracking-wider text-[#7DD3FC] font-semibold">
                Back Office · Curated Directory &amp; Editorial Studio
              </div>
              <h2 className="truncate font-display text-base sm:text-xl font-extrabold text-white">
                Directory, Stories, Live Pulse &amp; Verification
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setDraft(null);
                  void Promise.resolve(onResetDefaults()).catch((error: unknown) =>
                    reportFailure(
                      error instanceof Error ? error.message : 'Could not reset the catalog.'
                    )
                  );
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-[#CBD5E1] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset to defaults</span>
              </button>

              {workspace === 'directory' && (
                <button
                  type="button"
                  onClick={startCreate}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-slate-950 hover:bg-[#F1F5F9] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Location</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Back Office"
                className="w-9 h-9 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-[#CBD5E1] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 4-Workspace Studio Tabs */}
          <nav
            aria-label="Admin Workspaces"
            className="flex flex-wrap items-center gap-1.5"
          >
            {(
              [
                {
                  id: 'directory' as const,
                  label: `Directory & Verification (${spots.length})`,
                  Icon: Compass,
                },
                {
                  id: 'featured' as const,
                  label: `Featured & Hero (${spots.filter((s) => s.featuredInOffers).length})`,
                  Icon: Sparkles,
                },
                {
                  id: 'stories' as const,
                  label: `Island Stories (${stories.length})`,
                  Icon: BookOpen,
                },
                {
                  id: 'pulse' as const,
                  label: `Happening Now (${pulseItems.length})`,
                  Icon: Radio,
                },
                {
                  id: 'footer' as const,
                  label: 'Footer & Legal',
                  Icon: PanelBottom,
                },
              ]
            ).map(({ id, label, Icon }) => {
              const active = workspace === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setWorkspace(id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-slate-950'
                      : 'border border-white/10 bg-white/[0.04] text-[#CBD5E1] hover:bg-white/[0.1] hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {statusMessage && (
          <div className="bg-white/20 text-white px-6 py-2 text-xs font-semibold flex items-center gap-2 shrink-0">
            <Save className="w-4 h-4 shrink-0 text-[#7DD3FC]" />
            <span>{statusMessage}</span>
          </div>
        )}

        {workspace === 'footer' ? (
          <FooterWorkspace
            footerContent={footerContent}
            onSaveFooterContent={onSaveFooterContent}
            onToast={showToast}
          />
        ) : workspace === 'featured' ? (
          <FeaturedWorkspace
            spots={spots}
            editorialConfig={editorialConfig}
            onSaveEditorialConfig={onSaveEditorialConfig}
            onSaveSpot={onSaveSpot}
            onEditSpotInDirectory={(spot) => {
              startEdit(spot);
              setWorkspace('directory');
            }}
            onToast={showToast}
          />
        ) : workspace === 'stories' ? (
          <StoriesWorkspace
            stories={stories}
            spots={spots}
            onSaveStory={onSaveStory}
            onDeleteStory={onDeleteStory}
            onToast={showToast}
          />
        ) : workspace === 'pulse' ? (
          <PulseWorkspace
            pulseItems={pulseItems}
            spots={spots}
            onSavePulse={onSavePulse}
            onDeletePulse={onDeletePulse}
            onToast={showToast}
          />
        ) : (
        /* Split Content: Left Catalog List + Right Editor Form */
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
          {/* Catalog List Pane (hidden on mobile when editing a spot) */}
          <aside
            className={`lg:col-span-5 bg-white/[0.02] border-r border-white/[0.08] flex flex-col min-h-0 ${
              draft ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div className="p-4 border-b border-white/10 space-y-3 shrink-0">
              <div className="relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search spots, hubs, or stays..."
                  data-autofocus
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-medium text-white placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-white/25"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setHubFilter('all')}
                  className={`px-3 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    hubFilter === 'all'
                      ? 'bg-white/20 text-white'
                      : 'bg-white/[0.04] text-[#94A3B8] border border-white/10 hover:text-white'
                  }`}
                >
                  All ({spots.length})
                </button>
                {PALAWAN_HUBS.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setHubFilter(h.id)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                      hubFilter === h.id
                        ? 'bg-white/20 text-white'
                        : 'bg-white/[0.04] text-[#94A3B8] border border-white/10 hover:text-white'
                    }`}
                  >
                    {h.name}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ['all', 'All Audit States'],
                    ['verified', 'Booking Verified'],
                    ['pending', 'Needs Audit'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setVerifyFilter(id)}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold transition-colors ${
                      verifyFilter === id
                        ? 'bg-[#7DD3FC]/20 text-[#7DD3FC] border border-[#7DD3FC]/35'
                        : 'bg-white/[0.03] text-[#94A3B8] border border-white/10 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="scroll-pane flex-1 overflow-y-auto p-3 space-y-2">
              {filteredSpots.map((spot) => {
                const isSelected = draft?.id === spot.id;
                const isConfirmingDelete = confirmDeleteId === spot.id;

                return (
                  <div
                    key={spot.id}
                    className={`rounded-2xl p-3 border transition-colors ${
                      isSelected
                        ? 'border-white/30 bg-white/[0.04]'
                        : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-14 rounded-xl overflow-hidden shrink-0 bg-white/[0.04] relative">
                        <PalawanImage
                          src={spot.imageUrl}
                          mediaKey={spot.imageMediaKey}
                          alt={spot.name}
                          theme={spot.category}
                          className="w-full h-full"
                        />
                        <span
                          className="absolute top-1 left-1 grid h-5 w-5 place-items-center rounded-full border border-white/80 text-white shadow-sm"
                          style={{ backgroundColor: CATEGORY_META[spot.category].color }}
                          title={CATEGORY_META[spot.category].label}
                          aria-hidden="true"
                        >
                          {React.createElement(CATEGORY_ICON[spot.category], {
                            size: 11,
                            strokeWidth: 2,
                          })}
                        </span>
                        {(spot.videoUrl || spot.videoMediaKey) && (
                          <span
                            title="Includes video"
                            className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-[#061224]/85 text-white flex items-center justify-center"
                          >
                            <Film className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-semibold text-[#94A3B8] truncate">
                          {spot.hubName} · {spot.categoryLabel}
                        </div>
                        <div className="flex items-center gap-1 mt-0.5">
                          <span className="font-display text-xs font-bold text-white truncate">
                            {spot.name}
                          </span>
                          {spot.verification.bookingVerified ? (
                            <BadgeCheck
                              className="w-3.5 h-3.5 shrink-0 text-emerald-400"
                              aria-label="Booking verified"
                            />
                          ) : (
                            <ShieldAlert
                              className="w-3.5 h-3.5 shrink-0 text-amber-400"
                              aria-label="Needs booking audit"
                            />
                          )}
                        </div>
                        <div className="font-mono-tech text-[10px] text-[#64748B] tabular-nums mt-0.5">
                          {spot.lat.toFixed(4)}°N, {spot.lng.toFixed(4)}°E
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(spot)}
                          aria-label={`Edit ${spot.name}`}
                          className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-[#CBD5E1] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        {isConfirmingDelete ? (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteSpot(spot.id);
                              if (draft?.id === spot.id) setDraft(null);
                              setConfirmDeleteId(null);
                              showToast(`Deleted "${spot.name}".`);
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-rose-600 text-white text-[11px] font-semibold cursor-pointer"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(spot.id)}
                            aria-label={`Delete ${spot.name}`}
                            className="p-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/20 border border-white/10 text-[#94A3B8] hover:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Right Editor Form Pane */}
          <section
            className={`scroll-pane lg:col-span-7 overflow-y-auto overflow-x-hidden p-5 sm:p-6 min-w-0 ${
              draft ? 'block' : 'hidden lg:flex lg:items-center lg:justify-center'
            }`}
          >
            {!draft ? (
              <div className="max-w-sm text-center space-y-3">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#7DD3FC]">
                  <MapPin className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-white">
                  Select a location to edit or add a new stop
                </h3>
                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  Edit coordinates, descriptions, booking links, and upload replacement images or
                  videos directly from your device. Changes save automatically in your browser.
                </p>
                <button
                  type="button"
                  onClick={startCreate}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-slate-950 hover:bg-[#F1F5F9] text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create New Location</span>
                </button>
              </div>
            ) : (
              <div className="max-w-2xl mx-auto space-y-5">
                {/* ---------------------------------------------------------------
                    Live preview — rendered with the exact public SpotCard and
                    SpotDetailDrawer, so the editor can never drift from production.
                ---------------------------------------------------------------- */}
                <section
                  aria-label="Live preview"
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#94A3B8]">
                      <Eye className="w-3.5 h-3.5" />
                      Live preview
                    </div>
                    <div className="inline-flex items-center gap-1 p-0.5 rounded-lg border border-white/10 bg-white/[0.04]">
                      {(['card', 'drawer'] as const).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setPreviewTab(tab)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold capitalize transition-colors cursor-pointer ${
                            previewTab === tab
                              ? 'bg-white/20 text-white'
                              : 'text-[#94A3B8] hover:text-white'
                          }`}
                        >
                          {tab === 'card' ? 'Map card' : 'Detail drawer'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3">
                    {previewTab === 'card' ? (
                      <div className="max-w-[290px]">
                        <SpotCard
                          spot={draft}
                          currency="USD"
                          inTrip={false}
                          onToggleItinerary={() => {}}
                          onOpenDetail={() => setDrawerOpen(true)}
                        />
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDrawerOpen(true)}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2.5 text-xs font-semibold text-white hover:bg-white/[0.1] cursor-pointer"
                      >
                        Open the full detail drawer
                      </button>
                    )}
                  </div>
                </section>

                <form onSubmit={handleSubmit} className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setDraft(null)}
                    className="lg:hidden inline-flex items-center gap-1 text-xs font-semibold text-[#CBD5E1] hover:text-white"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to List</span>
                  </button>
                  <h3 className="font-display text-base font-bold text-white">
                    {spots.some((s) => s.id === draft.id) ? 'Edit Location' : 'New Location'}
                  </h3>
                  <button
                    type="submit"
                    disabled={mediaBusy}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-white text-slate-950 hover:bg-[#F1F5F9] text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{mediaBusy ? 'Reading Media...' : 'Save Changes'}</span>
                  </button>
                </div>

                {/* Device Media Upload Section (Image & Video) */}
                <div className="space-y-4 rounded-xl border border-white/[0.07] bg-white/[0.035] p-4">
                  <div className="text-xs font-bold text-white">
                    Media Gallery (Upload from Device or Paste URL)
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Photo Control */}
                    <div className="space-y-2">
                      <div className="aspect-[16/10] rounded-xl overflow-hidden bg-white/[0.04] border border-white/10">
                        <PalawanImage
                          src={imageSrc}
                          alt={draft.name || 'Preview'}
                          theme={draft.category}
                          className="w-full h-full"
                        />
                      </div>
                      <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void handleImageFile(file);
                        }}
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => imageInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-slate-950 hover:bg-[#F1F5F9] text-[11px] font-bold cursor-pointer"
                        >
                          <Upload className="w-3 h-3" />
                          <span>Upload Photo</span>
                        </button>
                        {(draft.imageUrl || draft.imageMediaKey) && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({ ...draft, imageUrl: '', imageMediaKey: undefined })
                            }
                            className="text-[11px] font-medium text-[#94A3B8] hover:text-rose-300 cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <ImageIcon className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                        <input
                          type="url"
                          value={
                            draft.imageUrl.startsWith('data:') || draft.imageMediaKey
                              ? ''
                              : draft.imageUrl
                          }
                          onChange={(e) =>
                            setDraft({ ...draft, imageUrl: e.target.value, imageMediaKey: undefined })
                          }
                          placeholder={
                            draft.imageMediaKey || draft.imageUrl.startsWith('data:')
                              ? 'Uploaded from device (paste URL to replace)'
                              : 'Or paste image URL...'
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-[11px] text-white placeholder:text-[#64748B] focus:outline-none focus:border-white/30"
                        />
                      </div>
                    </div>

                    {/* Video Control */}
                    <div className="space-y-2">
                      <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[#061224] border border-white/10 flex items-center justify-center">
                        {videoSrc ? (
                          <video
                            src={videoSrc}
                            controls
                            muted
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-center text-[#64748B] px-3">
                            <Film className="w-6 h-6 mx-auto mb-1 opacity-75" />
                            <div className="text-[11px]">Optional location clip</div>
                          </div>
                        )}
                      </div>
                      <input
                        ref={videoInputRef}
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void handleVideoFile(file);
                        }}
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => videoInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-slate-950 hover:bg-[#F1F5F9] text-[11px] font-bold cursor-pointer"
                        >
                          <Upload className="w-3 h-3" />
                          <span>Upload Video</span>
                        </button>
                        {(draft.videoUrl || draft.videoMediaKey) && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({ ...draft, videoUrl: '', videoMediaKey: undefined })
                            }
                            className="text-[11px] font-medium text-rose-300 hover:text-rose-200 cursor-pointer"
                          >
                            Remove Video
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Film className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                        <input
                          type="url"
                          value={
                            draft.videoUrl && !draft.videoUrl.startsWith('data:') && !draft.videoMediaKey
                              ? draft.videoUrl
                              : ''
                          }
                          onChange={(e) =>
                            setDraft({ ...draft, videoUrl: e.target.value, videoMediaKey: undefined })
                          }
                          placeholder={
                            draft.videoMediaKey || draft.videoUrl?.startsWith('data:')
                              ? 'Uploaded from device (paste URL to replace)'
                              : 'Or paste MP4/WebM URL...'
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-[11px] text-white placeholder:text-[#64748B] focus:outline-none focus:border-white/30"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Core Details */}
                <div className="space-y-3 rounded-xl border border-white/[0.07] bg-white/[0.035] p-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Location Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={draft.name}
                        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                        placeholder="e.g., Big Lagoon, Miniloc Island"
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B] focus:outline-none focus:border-white/30"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Island Hub
                      </label>
                      <select
                        value={draft.hub}
                        onChange={(e) => {
                          const hub = e.target.value as Exclude<HubId, 'all'>;
                          const info = HUB_DEFAULT_COORDS[hub];
                          setDraft({
                            ...draft,
                            hub,
                            hubName: info.name,
                          });
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white [color-scheme:dark] focus:outline-none focus:border-white/30"
                      >
                        {PALAWAN_HUBS.map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Category &amp; Map Pin Icon
                      </label>
                      <div className="flex items-center gap-2">
                        <span
                          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/25 text-white shadow-sm"
                          style={{ backgroundColor: CATEGORY_META[draft.category].color }}
                          title={`Map pin: ${CATEGORY_META[draft.category].label}`}
                        >
                          {React.createElement(CATEGORY_ICON[draft.category], {
                            size: 16,
                            strokeWidth: 2,
                          })}
                        </span>
                        <select
                          value={draft.category}
                          onChange={(e) => {
                            const cat = e.target.value as SpotCategory;
                            setDraft({
                              ...draft,
                              category: cat,
                              categoryLabel: CATEGORY_DEFAULTS[cat],
                            });
                          }}
                          className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white [color-scheme:dark] focus:outline-none focus:border-white/30"
                        >
                          <option value="lagoon">Hidden Lagoon</option>
                          <option value="beach">Beach</option>
                          <option value="resort">Resort</option>
                          <option value="eco-lodge">Eco-Lodge</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Category Tag Label
                      </label>
                      <input
                        type="text"
                        value={draft.categoryLabel}
                        onChange={(e) => setDraft({ ...draft, categoryLabel: e.target.value })}
                        placeholder="e.g., Island Resort"
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B] focus:outline-none focus:border-white/30"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Sub-location Label
                      </label>
                      <input
                        type="text"
                        value={draft.locationLabel}
                        onChange={(e) => setDraft({ ...draft, locationLabel: e.target.value })}
                        placeholder="e.g., Bacuit Bay, El Nido"
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B] focus:outline-none focus:border-white/30"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={draft.description}
                      onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                      placeholder="Concise editorial summary of this beach, lagoon, or accommodation..."
                      className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B] focus:outline-none focus:border-white/30"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                      Highlights (comma separated)
                    </label>
                    <input
                      type="text"
                      value={highlightsText}
                      onChange={(e) => setHighlightsText(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white focus:outline-none focus:border-white/30"
                    />
                  </div>
                </div>

                {/* Coordinates, Fees & Timing */}
                <div className="bg-white/[0.035] rounded-2xl p-4 border border-white/10 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                      Latitude (°N)
                    </label>
                    <input
                      type="number"
                      step="0.0001"
                      value={draft.lat}
                      onChange={(e) => setDraft({ ...draft, lat: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-mono-tech text-white [color-scheme:dark]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                      Longitude (°E)
                    </label>
                    <input
                      type="number"
                      step="0.0001"
                      value={draft.lng}
                      onChange={(e) => setDraft({ ...draft, lng: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-mono-tech text-white [color-scheme:dark]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                      Rating (0–5)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min={0}
                      max={5}
                      value={draft.rating}
                      onChange={(e) => setDraft({ ...draft, rating: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-mono-tech text-white [color-scheme:dark]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                      Best Window
                    </label>
                    <input
                      type="text"
                      value={draft.bestTime}
                      onChange={(e) => setDraft({ ...draft, bestTime: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                      Fee / Rate Note
                    </label>
                    <input
                      type="text"
                      value={draft.feeNote}
                      onChange={(e) => setDraft({ ...draft, feeNote: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                      Nightly USD (Stays)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={draft.priceUsd ?? ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          priceUsd: e.target.value === '' ? undefined : Number(e.target.value),
                        })
                      }
                      placeholder="Optional"
                      className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-mono-tech text-white placeholder:text-[#64748B] [color-scheme:dark]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                      Conditions / Temp
                    </label>
                    <input
                      type="text"
                      value={draft.avgTemp ?? ''}
                      onChange={(e) => setDraft({ ...draft, avgTemp: e.target.value })}
                      placeholder="e.g., 28°C · Clear"
                      className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                      Visit Duration
                    </label>
                    <input
                      type="text"
                      value={draft.duration ?? ''}
                      onChange={(e) => setDraft({ ...draft, duration: e.target.value })}
                      placeholder="e.g., 2–3 hrs"
                      className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                      Access Mode
                    </label>
                    <input
                      type="text"
                      value={draft.accessMode ?? ''}
                      onChange={(e) => setDraft({ ...draft, accessMode: e.target.value })}
                      placeholder="e.g., Kayak / Boat"
                      className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B]"
                    />
                  </div>
                </div>

                {/* Card presentation */}
                <div className={panelClass}>
                  <div className="text-xs font-bold text-white">Card Presentation</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div>
                      <label className={labelClass}>Curated badge</label>
                      <select
                        value={draft.curatedBadge ?? ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            curatedBadge: (e.target.value || undefined) as CuratedBadge | undefined,
                          })
                        }
                        className={selectClass}
                      >
                        <option value="">Auto</option>
                        {CURATED_BADGES.map((badge) => (
                          <option key={badge} value={badge}>
                            {badge}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>Price tier</label>
                      <select
                        value={draft.priceTier ?? ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            priceTier: (e.target.value || undefined) as PriceTier | undefined,
                          })
                        }
                        className={selectClass}
                      >
                        <option value="">Auto from rate</option>
                        {PRICE_TIERS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className={labelClass}>Message / call number</label>
                      <input
                        type="tel"
                        value={draft.contact?.phone ?? ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            contact: { ...draft.contact, phone: e.target.value || undefined },
                          })
                        }
                        placeholder="+63 917 ..."
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Amenities (comma separated)</label>
                    <input
                      type="text"
                      value={(draft.amenities ?? []).join(', ')}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          amenities: e.target.value
                            .split(',')
                            .map((a) => a.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder="Beachfront, Boat dock, Restaurant"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Insider tips (one per line)</label>
                    <textarea
                      rows={3}
                      value={(draft.insiderTips ?? []).join('\n')}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          insiderTips: e.target.value
                            .split('\n')
                            .map((t) => t.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder="Enter before 08:00 to beat the crowds."
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#CBD5E1] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(draft.hours)}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            hours: e.target.checked
                              ? {
                                  mon: { open: '08:00', close: '17:00' },
                                  tue: { open: '08:00', close: '17:00' },
                                  wed: { open: '08:00', close: '17:00' },
                                  thu: { open: '08:00', close: '17:00' },
                                  fri: { open: '08:00', close: '17:00' },
                                  sat: { open: '08:00', close: '17:00' },
                                  sun: { open: '08:00', close: '17:00' },
                                }
                              : undefined,
                          })
                        }
                        className="rounded border-white/25 accent-white"
                      />
                      <span>Publish opening hours (drives the live open/closed badge)</span>
                    </label>
                    {draft.hours && (
                      <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const).map((day) => (
                          <div key={day} className="flex items-center gap-1.5">
                            <span className="w-9 shrink-0 text-[10px] uppercase text-[#64748B]">
                              {day}
                            </span>
                            <input
                              type="time"
                              value={draft.hours?.[day]?.open ?? ''}
                              onChange={(e) =>
                                setDraft({
                                  ...draft,
                                  hours: draft.hours
                                    ? {
                                        ...draft.hours,
                                        [day]: e.target.value
                                          ? {
                                              open: e.target.value,
                                              close: draft.hours[day]?.close ?? '17:00',
                                            }
                                          : null,
                                      }
                                    : undefined,
                                })
                              }
                              className={`${inputClass} [color-scheme:dark]`}
                            />
                            <input
                              type="time"
                              value={draft.hours?.[day]?.close ?? ''}
                              onChange={(e) =>
                                setDraft({
                                  ...draft,
                                  hours: draft.hours
                                    ? {
                                        ...draft.hours,
                                        [day]: e.target.value
                                          ? {
                                              open: draft.hours[day]?.open ?? '08:00',
                                              close: e.target.value,
                                            }
                                          : null,
                                      }
                                    : undefined,
                                })
                              }
                              className={`${inputClass} [color-scheme:dark]`}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Messaging channels */}
                <div className={panelClass}>
                  <div className="text-xs font-bold text-white">Messaging &amp; Contact</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(
                      [
                        ['whatsapp', 'WhatsApp (number or link)'],
                        ['viber', 'Viber (number)'],
                        ['messenger', 'Messenger (handle or link)'],
                        ['email', 'Email address'],
                      ] as const
                    ).map(([field, label]) => (
                      <div key={field}>
                        <label className={labelClass}>{label}</label>
                        <input
                          type="text"
                          value={draft.contact?.[field] ?? ''}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              contact: { ...draft.contact, [field]: e.target.value || undefined },
                            })
                          }
                          placeholder="Optional"
                          className={inputClass}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Flexible links */}
                <div className={panelClass}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-white">
                      Extra links ({draft.extraLinks?.length ?? 0})
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          extraLinks: [
                            ...(draft.extraLinks ?? []),
                            { id: uid('link'), label: '', url: '', kind: 'booking' },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-white/[0.05] px-3 py-1.5 text-[11px] font-semibold text-white border border-white/10 hover:bg-white/[0.12]"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add link</span>
                    </button>
                  </div>
                  <p className="text-[10px] leading-relaxed text-[#64748B]">
                    Any platform, anytime — Klook, GetYourGuide, YouTube, a WhatsApp group, a tour
                    operator. These appear on the card icon bar and in the detail drawer.
                  </p>

                  {(draft.extraLinks ?? []).length === 0 ? (
                    <p className="rounded-xl border border-dashed border-white/15 px-3 py-2 text-[11px] text-[#64748B]">
                      No extra links yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {(draft.extraLinks ?? []).map((link, index) => (
                        <div
                          key={link.id}
                          className="grid grid-cols-1 sm:grid-cols-[1fr_1.4fr_auto_auto] gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-2"
                        >
                          <input
                            type="text"
                            value={link.label}
                            aria-label={`Link ${index + 1} label`}
                            onChange={(e) => {
                              const next: SpotLink[] = [...(draft.extraLinks ?? [])];
                              next[index] = { ...link, label: e.target.value };
                              setDraft({ ...draft, extraLinks: next });
                            }}
                            placeholder="Label, e.g. Klook tour"
                            className={inputClass}
                          />
                          <input
                            type="url"
                            value={link.url}
                            aria-label={`Link ${index + 1} URL`}
                            onChange={(e) => {
                              const next: SpotLink[] = [...(draft.extraLinks ?? [])];
                              next[index] = { ...link, url: e.target.value };
                              setDraft({ ...draft, extraLinks: next });
                            }}
                            placeholder="https://..."
                            className={inputClass}
                          />
                          <select
                            value={link.kind}
                            aria-label={`Link ${index + 1} type`}
                            onChange={(e) => {
                              const next: SpotLink[] = [...(draft.extraLinks ?? [])];
                              next[index] = { ...link, kind: e.target.value as SpotLinkKind };
                              setDraft({ ...draft, extraLinks: next });
                            }}
                            className={selectClass}
                          >
                            {LINK_KINDS.map((kind) => (
                              <option key={kind} value={kind}>
                                {LINK_KIND_LABEL[kind]}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            aria-label={`Remove link ${index + 1}`}
                            onClick={() =>
                              setDraft({
                                ...draft,
                                extraLinks: (draft.extraLinks ?? []).filter((l) => l.id !== link.id),
                              })
                            }
                            className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 text-[#94A3B8] hover:text-rose-300"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Gallery */}
                <div className={panelClass}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-white">
                      Gallery ({draft.gallery?.length ?? 0})
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const input = document.createElement('input');
                        input.type = 'file';
                        input.accept = 'image/*';
                        input.onchange = () => {
                          const file = input.files?.[0];
                          if (file) void addGalleryImage(file);
                        };
                        input.click();
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-white/[0.05] px-3 py-1.5 text-[11px] font-semibold text-white border border-white/10 hover:bg-white/[0.12]"
                    >
                      <Upload className="w-3 h-3" />
                      <span>Upload</span>
                    </button>
                  </div>

                  <div className="flex gap-1.5">
                    <input
                      type="url"
                      value={galleryUrlInput}
                      onChange={(e) => setGalleryUrlInput(e.target.value)}
                      placeholder="Or paste an image URL and press Add"
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!galleryUrlInput.trim()) return;
                        setDraft({
                          ...draft,
                          gallery: [
                            ...(draft.gallery ?? []),
                            { id: uid('media'), url: galleryUrlInput.trim() },
                          ],
                        });
                        setGalleryUrlInput('');
                      }}
                      className="shrink-0 rounded-xl bg-white px-3 text-[11px] font-bold text-slate-950"
                    >
                      Add
                    </button>
                  </div>

                  {(draft.gallery ?? []).length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {(draft.gallery ?? []).map((image: SpotMedia) => (
                        <div
                          key={image.id}
                          className="relative aspect-[4/3] overflow-hidden rounded-lg border border-white/10 bg-white/[0.04]"
                        >
                          <GalleryThumb media={image} alt={draft.name} />
                          <button
                            type="button"
                            aria-label="Remove gallery image"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                gallery: (draft.gallery ?? []).filter((g) => g.id !== image.id),
                              })
                            }
                            className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-[#070C18]/85 text-white hover:text-rose-300"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* FAQs */}
                <div className={panelClass}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-white">FAQs ({draft.faqs?.length ?? 0})</div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          faqs: [...(draft.faqs ?? []), { id: uid('faq'), question: '', answer: '' }],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-white/[0.05] px-3 py-1.5 text-[11px] font-semibold text-white border border-white/10 hover:bg-white/[0.12]"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add FAQ</span>
                    </button>
                  </div>
                  {(draft.faqs ?? []).map((faq: SpotFaq, index) => (
                    <div key={faq.id} className="space-y-2 rounded-xl border border-white/10 bg-white/[0.03] p-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={faq.question}
                          aria-label={`FAQ ${index + 1} question`}
                          onChange={(e) => {
                            const next: SpotFaq[] = [...(draft.faqs ?? [])];
                            next[index] = { ...faq, question: e.target.value };
                            setDraft({ ...draft, faqs: next });
                          }}
                          placeholder="Question"
                          className={inputClass}
                        />
                        <button
                          type="button"
                          aria-label={`Remove FAQ ${index + 1}`}
                          onClick={() =>
                            setDraft({
                              ...draft,
                              faqs: (draft.faqs ?? []).filter((f) => f.id !== faq.id),
                            })
                          }
                          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 text-[#94A3B8] hover:text-rose-300"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={faq.answer}
                        aria-label={`FAQ ${index + 1} answer`}
                        onChange={(e) => {
                          const next: SpotFaq[] = [...(draft.faqs ?? [])];
                          next[index] = { ...faq, answer: e.target.value };
                          setDraft({ ...draft, faqs: next });
                        }}
                        placeholder="Answer"
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>

                {/* Reviews */}
                <div className={panelClass}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-white">
                      Traveler notes ({draft.reviews?.length ?? 0})
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          reviews: [
                            ...(draft.reviews ?? []),
                            { id: uid('review'), author: '', role: '', rating: 5, date: '', note: '' },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-white/[0.05] px-3 py-1.5 text-[11px] font-semibold text-white border border-white/10 hover:bg-white/[0.12]"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add note</span>
                    </button>
                  </div>
                  {(draft.reviews ?? []).map((review: SpotReview, index) => (
                    <div key={review.id} className="space-y-2 rounded-xl border border-white/10 bg-white/[0.03] p-2">
                      <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto_auto] gap-2">
                        <input
                          type="text"
                          value={review.author}
                          aria-label={`Review ${index + 1} author`}
                          onChange={(e) => {
                            const next: SpotReview[] = [...(draft.reviews ?? [])];
                            next[index] = { ...review, author: e.target.value };
                            setDraft({ ...draft, reviews: next });
                          }}
                          placeholder="Author"
                          className={inputClass}
                        />
                        <input
                          type="text"
                          value={review.role ?? ''}
                          aria-label={`Review ${index + 1} role`}
                          onChange={(e) => {
                            const next: SpotReview[] = [...(draft.reviews ?? [])];
                            next[index] = { ...review, role: e.target.value };
                            setDraft({ ...draft, reviews: next });
                          }}
                          placeholder="Local guide, guest, ..."
                          className={inputClass}
                        />
                        <input
                          type="number"
                          min={1}
                          max={5}
                          step={0.5}
                          value={review.rating}
                          aria-label={`Review ${index + 1} rating`}
                          onChange={(e) => {
                            const next: SpotReview[] = [...(draft.reviews ?? [])];
                            next[index] = { ...review, rating: Number(e.target.value) };
                            setDraft({ ...draft, reviews: next });
                          }}
                          className={`${inputClass} w-20`}
                        />
                        <button
                          type="button"
                          aria-label={`Remove review ${index + 1}`}
                          onClick={() =>
                            setDraft({
                              ...draft,
                              reviews: (draft.reviews ?? []).filter((r) => r.id !== review.id),
                            })
                          }
                          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 text-[#94A3B8] hover:text-rose-300"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={review.note}
                        aria-label={`Review ${index + 1} note`}
                        onChange={(e) => {
                          const next: SpotReview[] = [...(draft.reviews ?? [])];
                          next[index] = { ...review, note: e.target.value };
                          setDraft({ ...draft, reviews: next });
                        }}
                        placeholder="What did they say?"
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>

                {/* Booking Links &amp; Verification Provenance */}
                <div className="space-y-3 rounded-xl border border-white/[0.07] bg-white/[0.035] p-4">
                  <div className="text-xs font-bold text-white">
                    Booking Links &amp; Verification Provenance
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Official Website URL
                      </label>
                      <input
                        type="url"
                        value={draft.bookingLinks.officialUrl ?? ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            bookingLinks: { ...draft.bookingLinks, officialUrl: e.target.value },
                          })
                        }
                        placeholder="https://..."
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Booking.com URL
                      </label>
                      <input
                        type="url"
                        value={draft.bookingLinks.bookingComUrl ?? ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            bookingLinks: { ...draft.bookingLinks, bookingComUrl: e.target.value },
                          })
                        }
                        placeholder="https://www.booking.com/..."
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Agoda URL
                      </label>
                      <input
                        type="url"
                        value={draft.bookingLinks.agodaUrl ?? ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            bookingLinks: { ...draft.bookingLinks, agodaUrl: e.target.value },
                          })
                        }
                        placeholder="https://www.agoda.com/..."
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Airbnb URL
                      </label>
                      <input
                        type="url"
                        value={draft.bookingLinks.airbnbUrl ?? ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            bookingLinks: { ...draft.bookingLinks, airbnbUrl: e.target.value },
                          })
                        }
                        placeholder="https://www.airbnb.com/..."
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Facebook URL
                      </label>
                      <input
                        type="url"
                        value={draft.socialLinks?.facebookUrl ?? ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            socialLinks: { ...draft.socialLinks, facebookUrl: e.target.value },
                          })
                        }
                        placeholder="https://www.facebook.com/..."
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Instagram URL
                      </label>
                      <input
                        type="url"
                        value={draft.socialLinks?.instagramUrl ?? ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            socialLinks: { ...draft.socialLinks, instagramUrl: e.target.value },
                          })
                        }
                        placeholder="https://www.instagram.com/..."
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        TikTok URL
                      </label>
                      <input
                        type="url"
                        value={draft.socialLinks?.tiktokUrl ?? ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            socialLinks: { ...draft.socialLinks, tiktokUrl: e.target.value },
                          })
                        }
                        placeholder="https://www.tiktok.com/..."
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Verification Authority
                      </label>
                      <input
                        type="text"
                        value={draft.verification.authority}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            verification: { ...draft.verification, authority: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Registry Type
                      </label>
                      <select
                        value={draft.verification.registryKind}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            verification: {
                              ...draft.verification,
                              registryKind: e.target.value as VerificationProvenance['registryKind'],
                            },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white [color-scheme:dark]"
                      >
                        <option value="Municipal Tourism LGU">Municipal Tourism LGU</option>
                        <option value="DOT-Accredited Stay">DOT-Accredited Stay</option>
                        <option value="UNESCO / Protected Park">UNESCO / Protected Park</option>
                        <option value="Ancestral Domain / CADT">Ancestral Domain / CADT</option>
                        <option value="Community-Curated Entry">Community-Curated Entry</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Rating Source
                      </label>
                      <input
                        type="text"
                        value={draft.verification.ratingSource ?? ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            verification: {
                              ...draft.verification,
                              ratingSource: e.target.value || undefined,
                            },
                          })
                        }
                        placeholder="e.g. Google Maps, 2026-11 snapshot"
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Reviews (count)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={draft.reviewCount}
                        onChange={(e) =>
                          setDraft({ ...draft, reviewCount: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-mono-tech text-white [color-scheme:dark]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Permit / DOT Accreditation ID
                      </label>
                      <input
                        type="text"
                        value={draft.verification.permitOrAccreditationId ?? ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            verification: {
                              ...draft.verification,
                              permitOrAccreditationId: e.target.value || undefined,
                            },
                          })
                        }
                        placeholder="e.g., DOT-R4B-00418-2026"
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-mono-tech text-white placeholder:text-[#64748B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Official Verification Lookup URL
                      </label>
                      <input
                        type="url"
                        value={draft.verification.verificationSourceUrl ?? ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            verification: {
                              ...draft.verification,
                              verificationSourceUrl: e.target.value || undefined,
                            },
                          })
                        }
                        placeholder="https://tourism.gov.ph/..."
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Coordinate Source
                      </label>
                      <input
                        type="text"
                        value={draft.verification.coordinateSource}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            verification: {
                              ...draft.verification,
                              coordinateSource: e.target.value,
                            },
                          })
                        }
                        placeholder="e.g., OpenStreetMap + field GPS"
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Audited By (Human Editor)
                      </label>
                      <input
                        type="text"
                        value={draft.verification.verifiedBy ?? ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            verification: {
                              ...draft.verification,
                              verifiedBy: e.target.value || undefined,
                            },
                          })
                        }
                        placeholder="e.g., Palawan Field Desk"
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Last Audited (YYYY-MM)
                      </label>
                      <input
                        type="text"
                        value={draft.verification.lastChecked}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            verification: { ...draft.verification, lastChecked: e.target.value },
                          })
                        }
                        placeholder="2026-12"
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-mono-tech text-white placeholder:text-[#64748B]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                        Auditor Field Note (shown in Verification Passport)
                      </label>
                      <input
                        type="text"
                        value={draft.verification.fieldNote}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            verification: { ...draft.verification, fieldNote: e.target.value },
                          })
                        }
                        placeholder="Notes on permits, seasonal safety, or direct booking legitimacy..."
                        className="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B]"
                      />
                    </div>
                    <div className="flex items-end pb-1.5">
                      <label className="inline-flex items-start gap-2 text-xs font-semibold text-emerald-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draft.verification.bookingVerified === true}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              verification: {
                                ...draft.verification,
                                bookingVerified: e.target.checked,
                              },
                            })
                          }
                          className="mt-0.5 rounded border-white/25 accent-emerald-400"
                        />
                        <span>
                          Booking channels verified (Legitimate for Humans &amp; Agents)
                          <span className="block font-normal text-[10px] text-[#64748B]">
                            Confirms official site &amp; OTA links belong to the accredited business.
                          </span>
                        </span>
                      </label>
                    </div>
                    <div className="flex items-end pb-1.5">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#CBD5E1] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(draft.featuredInOffers)}
                          onChange={(e) =>
                            setDraft({ ...draft, featuredInOffers: e.target.checked })
                          }
                          className="rounded border-white/25 accent-white"
                        />
                        <span>Feature in highlights</span>
                      </label>
                    </div>
                    <div className="flex items-end pb-1.5">
                      <label className="inline-flex items-start gap-2 text-xs font-semibold text-[#CBD5E1] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draft.verification.ratingsVerified === true}
                          disabled={!draft.verification.ratingSource}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              verification: {
                                ...draft.verification,
                                ratingsVerified: e.target.checked,
                              },
                            })
                          }
                          className="mt-0.5 rounded border-white/25 accent-white disabled:opacity-40"
                        />
                        <span>
                          Rating checked against this source
                          <span className="block font-normal text-[10px] text-[#64748B]">
                            Required before the score is published to JSON-LD / GeoJSON.
                          </span>
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
                </form>
              </div>
            )}
          </section>
        </div>
        )}

        {/* Live-preview drawer: the exact component used on the public site. */}
        {workspace === 'directory' && (previewTab !== 'card' || drawerOpen) ? (
          <SpotDetailDrawer
            spot={drawerOpen ? draft : null}
            currency="USD"
            inTrip={false}
            onClose={() => {
              setDrawerOpen(false);
              setPreviewTab('card');
            }}
            onToggleItinerary={() => {}}
            onFocusOnMap={() => {}}
            onEditSpot={() => setDrawerOpen(false)}
          />
        ) : null}
      </div>
    </div>
  );
};
