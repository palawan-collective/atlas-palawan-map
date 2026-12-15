import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  Image as ImageIcon,
  MapPin,
  Plus,
  Radio,
  Save,
  Sparkles,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { PALAWAN_HUBS } from '../data/palawanData';
import {
  CuratedBadge,
  EditorialConfig,
  FooterContent,
  FooterSocial,
  HubId,
  IslandPulseItem,
  IslandStory,
  PalawanSpot,
  PulseKind,
  PulseStatus,
  StoryCategory,
} from '../types/palawan';
import { MAX_MEDIA_BYTES, readFileAsDataUrl, saveMediaBlob } from '../utils/spotStorage';
import { PalawanImage } from './PalawanImage';

const inputClass =
  'w-full px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white placeholder:text-[#64748B] focus:outline-none focus:border-white/30';
const selectClass = `${inputClass} [color-scheme:dark]`;
const labelClass = 'block text-[11px] font-semibold text-[#94A3B8] mb-1';
const panelClass = 'bg-white/[0.035] rounded-xl p-4 border border-white/[0.07] space-y-3';

const CURATED_BADGES: CuratedBadge[] = ["Editor's Pick", 'Hidden Gem', 'Local Favourite', 'New'];

const uid = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

/* -------------------------------------------------------------------------- */
/* Featured Locations & Hero Dispatch Workspace                               */
/* -------------------------------------------------------------------------- */

interface FeaturedWorkspaceProps {
  spots: PalawanSpot[];
  editorialConfig: EditorialConfig;
  onSaveEditorialConfig: (config: EditorialConfig) => void;
  onSaveSpot: (spot: PalawanSpot) => void;
  onEditSpotInDirectory: (spot: PalawanSpot) => void;
  onToast: (msg: string) => void;
}

export const FeaturedWorkspace: React.FC<FeaturedWorkspaceProps> = ({
  spots,
  editorialConfig,
  onSaveEditorialConfig,
  onSaveSpot,
  onEditSpotInDirectory,
  onToast,
}) => {
  const [heroDispatch, setHeroDispatch] = useState(editorialConfig.heroDispatchLabel);
  const [seasonNote, setSeasonNote] = useState(editorialConfig.seasonNote);
  const [filterHub, setFilterHub] = useState<HubId>('all');

  useEffect(() => {
    setHeroDispatch(editorialConfig.heroDispatchLabel);
    setSeasonNote(editorialConfig.seasonNote);
  }, [editorialConfig]);

  const featuredCount = spots.filter((s) => s.featuredInOffers).length;
  const verifiedCount = spots.filter((s) => s.verification.bookingVerified).length;

  const visibleSpots = spots.filter((s) => filterHub === 'all' || s.hub === filterHub);

  return (
    <div className="scroll-pane flex-1 overflow-y-auto overflow-x-hidden p-5 sm:p-6 space-y-6">
      {/* Hero Dispatch Settings */}
      <div className={`${panelClass} max-w-4xl mx-auto`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-bold text-white">
              Homepage Hero Dispatch &amp; Season Banner
            </h3>
            <p className="text-[11px] text-[#94A3B8]">
              Controls the live island banner and seasonal status shown immediately at the top of the
              site.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onSaveEditorialConfig({
                heroDispatchLabel: heroDispatch.trim(),
                seasonNote: seasonNote.trim() || 'Dec–May Peak Season',
              });
              onToast('Updated Homepage Hero dispatch banner.');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-950 hover:bg-[#F1F5F9]"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Hero Banner</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className={labelClass}>Live Hero Dispatch Bar (links to Stories &amp; Now)</label>
            <input
              type="text"
              value={heroDispatch}
              onChange={(e) => setHeroDispatch(e.target.value)}
              placeholder="e.g., Amihan Dry Season · Live Permit & Ferry Advisories Active"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Season / Weather Pill</label>
            <input
              type="text"
              value={seasonNote}
              onChange={(e) => setSeasonNote(e.target.value)}
              placeholder="Dec–May Peak Season"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Featured Collection & Quick Badges */}
      <div className="max-w-4xl mx-auto space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-sm font-bold text-white">
              Curated Featured Slots ({featuredCount} Featured · {verifiedCount} Booking Verified)
            </h3>
            <p className="text-[11px] text-[#94A3B8]">
              Toggle which businesses and landmarks appear in the Curated Palawan Collection, set
              their showcase badge, or verify booking status on the fly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilterHub('all')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                filterHub === 'all'
                  ? 'bg-white/20 text-white'
                  : 'border border-white/10 bg-white/[0.04] text-[#94A3B8] hover:text-white'
              }`}
            >
              All ({spots.length})
            </button>
            {PALAWAN_HUBS.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => setFilterHub(h.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                  filterHub === h.id
                    ? 'bg-white/20 text-white'
                    : 'border border-white/10 bg-white/[0.04] text-[#94A3B8] hover:text-white'
                }`}
              >
                {h.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {visibleSpots.map((spot) => (
            <div
              key={spot.id}
              className={`rounded-2xl border p-3.5 transition-colors ${
                spot.featuredInOffers
                  ? 'border-[#7DD3FC]/35 bg-[#7DD3FC]/[0.06]'
                  : 'border-white/10 bg-white/[0.03]'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-[#0B1626]">
                  <PalawanImage
                    src={spot.imageUrl}
                    mediaKey={spot.imageMediaKey}
                    alt={spot.name}
                    theme={spot.category}
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-display text-xs font-bold text-white">
                      {spot.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => onEditSpotInDirectory(spot)}
                      className="shrink-0 text-[10.5px] font-semibold text-[#7DD3FC] hover:text-white"
                    >
                      Full edit
                    </button>
                  </div>
                  <div className="mt-0.5 truncate text-[10.5px] text-[#94A3B8]">
                    {spot.hubName} · {spot.categoryLabel}
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSaveSpot({ ...spot, featuredInOffers: !spot.featuredInOffers });
                        onToast(
                          !spot.featuredInOffers
                            ? `Featured "${spot.name}" on homepage.`
                            : `Removed "${spot.name}" from homepage highlights.`
                        );
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        spot.featuredInOffers
                          ? 'bg-[#7DD3FC] text-slate-950'
                          : 'border border-white/15 bg-white/[0.05] text-[#CBD5E1] hover:bg-white/[0.12]'
                      }`}
                    >
                      <Star className={`w-3 h-3 ${spot.featuredInOffers ? 'fill-current' : ''}`} />
                      <span>{spot.featuredInOffers ? 'Featured' : 'Feature'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const nextVerified = !spot.verification.bookingVerified;
                        onSaveSpot({
                          ...spot,
                          verification: {
                            ...spot.verification,
                            bookingVerified: nextVerified,
                            lastChecked: new Date().toISOString().slice(0, 7),
                          },
                        });
                        onToast(
                          nextVerified
                            ? `Marked "${spot.name}" as Booking Verified.`
                            : `Marked "${spot.name}" as Pending Audit.`
                        );
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        spot.verification.bookingVerified
                          ? 'border border-emerald-400/35 bg-emerald-500/20 text-emerald-200'
                          : 'border border-amber-400/30 bg-amber-500/10 text-amber-200'
                      }`}
                    >
                      <BadgeCheck className="w-3 h-3" />
                      <span>
                        {spot.verification.bookingVerified ? 'Booking Verified' : 'Needs Audit'}
                      </span>
                    </button>

                    <select
                      aria-label={`Curated badge for ${spot.name}`}
                      value={spot.curatedBadge ?? ''}
                      onChange={(e) => {
                        onSaveSpot({
                          ...spot,
                          curatedBadge: (e.target.value || undefined) as CuratedBadge | undefined,
                        });
                        onToast(`Updated badge for "${spot.name}".`);
                      }}
                      className="rounded-lg border border-white/10 bg-[#080E1C] px-2 py-1 text-[11px] text-white [color-scheme:dark]"
                    >
                      <option value="">Auto badge</option>
                      {CURATED_BADGES.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Island Stories Workspace                                                   */
/* -------------------------------------------------------------------------- */

interface StoriesWorkspaceProps {
  stories: IslandStory[];
  spots: PalawanSpot[];
  onSaveStory: (story: IslandStory) => void;
  onDeleteStory: (storyId: string) => void;
  onToast: (msg: string) => void;
}

const createBlankStory = (): IslandStory => ({
  id: uid('story'),
  title: '',
  subtitle: '',
  category: 'field-dispatch',
  hub: 'el-nido',
  authorName: 'Palawan Field Desk',
  authorRole: 'Curatorial Editor',
  publishedAt: new Date().toISOString().slice(0, 10),
  readTimeMinutes: 4,
  featured: true,
  coverImageUrl: '',
  body: '',
  linkedSpotIds: [],
});

export const StoriesWorkspace: React.FC<StoriesWorkspaceProps> = ({
  stories,
  spots,
  onSaveStory,
  onDeleteStory,
  onToast,
}) => {
  const [draft, setDraft] = useState<IslandStory | null>(null);
  const [busy, setBusy] = useState(false);
  const coverRef = useRef<HTMLInputElement | null>(null);

  const handleUploadCover = async (file?: File) => {
    if (!file || !draft) return;
    if (file.size > MAX_MEDIA_BYTES) {
      onToast('Cover image exceeds 8 MB limit.');
      return;
    }
    setBusy(true);
    try {
      const key = await saveMediaBlob(file, file.name);
      setDraft({ ...draft, coverMediaKey: key, coverImageUrl: '' });
      onToast(`Stored cover "${file.name}".`);
    } catch {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        setDraft({ ...draft, coverImageUrl: dataUrl, coverMediaKey: undefined });
      } catch {
        onToast('Could not read that image.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    if (!draft.title.trim()) {
      onToast('Enter a story headline before saving.');
      return;
    }
    const cleaned: IslandStory = {
      ...draft,
      title: draft.title.trim(),
      subtitle: draft.subtitle.trim() || 'Editorial dispatch from Palawan.',
      authorName: draft.authorName.trim() || 'Palawan Field Desk',
      authorRole: draft.authorRole.trim() || 'Editorial Team',
      body: draft.body.trim() || draft.subtitle.trim(),
    };
    onSaveStory(cleaned);
    onToast(`Published story "${cleaned.title}".`);
    setDraft(null);
  };

  return (
    <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
      {/* Left list */}
      <aside
        className={`lg:col-span-5 bg-white/[0.02] border-r border-white/[0.08] flex flex-col min-h-0 ${
          draft ? 'hidden lg:flex' : 'flex'
        }`}
      >
        <div className="p-4 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          <div>
            <div className="text-xs font-bold text-white">Island Stories ({stories.length})</div>
            <div className="text-[11px] text-[#94A3B8]">
              Long-form dispatches &amp; business spotlights
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDraft(createBlankStory())}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-950 hover:bg-[#F1F5F9]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Story</span>
          </button>
        </div>

        <div className="scroll-pane flex-1 overflow-y-auto p-3 space-y-2">
          {stories.map((story) => (
            <div
              key={story.id}
              className={`rounded-2xl border p-3 transition-colors ${
                draft?.id === story.id
                  ? 'border-white/30 bg-white/[0.05]'
                  : 'border-white/10 bg-white/[0.03] hover:border-white/25'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-[#0B1626]">
                  <PalawanImage
                    src={story.coverImageUrl}
                    mediaKey={story.coverMediaKey}
                    alt={story.title}
                    theme="lagoon"
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#7DD3FC]">
                    <span>{story.category}</span>
                    {story.featured && <Sparkles className="w-3 h-3 text-amber-300" />}
                  </div>
                  <div className="mt-0.5 line-clamp-1 font-display text-xs font-bold text-white">
                    {story.title}
                  </div>
                  <div className="mt-0.5 text-[10.5px] text-[#94A3B8]">
                    {story.publishedAt} · {story.linkedSpotIds.length} linked stops
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setDraft(structuredClone(story))}
                    className="rounded-xl border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-white/[0.12]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete story ${story.title}`}
                    onClick={() => {
                      onDeleteStory(story.id);
                      if (draft?.id === story.id) setDraft(null);
                      onToast(`Deleted story "${story.title}".`);
                    }}
                    className="grid h-8 w-8 place-items-center rounded-xl border border-white/10 text-[#94A3B8] hover:text-rose-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Right editor */}
      <section
        className={`scroll-pane lg:col-span-7 overflow-y-auto overflow-x-hidden p-5 sm:p-6 min-w-0 ${
          draft ? 'block' : 'hidden lg:flex lg:items-center lg:justify-center'
        }`}
      >
        {!draft ? (
          <div className="max-w-sm text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#7DD3FC]">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-display text-base font-bold text-white">
              Publish stories &amp; business spotlights
            </h3>
            <p className="text-xs leading-relaxed text-[#94A3B8]">
              Write guides, seasonal conservation dispatches, or local business spotlights and link
              them directly to verified places on the map.
            </p>
            <button
              type="button"
              onClick={() => setDraft(createBlankStory())}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-950 hover:bg-[#F1F5F9]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Write New Story</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="max-w-2xl mx-auto space-y-4">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setDraft(null)}
                className="lg:hidden inline-flex items-center gap-1 text-xs font-semibold text-[#CBD5E1]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <h3 className="font-display text-base font-bold text-white">Story Editor</h3>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-950 hover:bg-[#F1F5F9]"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{busy ? 'Uploading...' : 'Save Story'}</span>
              </button>
            </div>

            <div className={panelClass}>
              <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-4 items-center">
                <div className="aspect-[16/10] overflow-hidden rounded-xl border border-white/10 bg-[#0B1626]">
                  <PalawanImage
                    src={draft.coverImageUrl}
                    mediaKey={draft.coverMediaKey}
                    alt={draft.title || 'Story cover'}
                    theme="lagoon"
                    className="h-full w-full"
                  />
                </div>
                <div className="space-y-2">
                  <input
                    ref={coverRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => void handleUploadCover(e.target.files?.[0])}
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => coverRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-[11px] font-bold text-slate-950"
                    >
                      <Upload className="w-3 h-3" />
                      <span>Upload Cover</span>
                    </button>
                    {(draft.coverImageUrl || draft.coverMediaKey) && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({ ...draft, coverImageUrl: '', coverMediaKey: undefined })
                        }
                        className="text-[11px] text-[#94A3B8] hover:text-rose-300"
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
                        draft.coverMediaKey || draft.coverImageUrl.startsWith('data:')
                          ? ''
                          : draft.coverImageUrl
                      }
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          coverImageUrl: e.target.value,
                          coverMediaKey: undefined,
                        })
                      }
                      placeholder="Or paste cover photo URL..."
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className={panelClass}>
              <div>
                <label className={labelClass}>Story Headline *</label>
                <input
                  type="text"
                  required
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="e.g., Dawn Patrol in Bacuit Bay..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Subtitle / Editorial Deck</label>
                <textarea
                  rows={2}
                  value={draft.subtitle}
                  onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                  placeholder="One crisp summary sentence..."
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>Category</label>
                  <select
                    value={draft.category}
                    onChange={(e) =>
                      setDraft({ ...draft, category: e.target.value as StoryCategory })
                    }
                    className={selectClass}
                  >
                    <option value="route-guide">Route Guide</option>
                    <option value="business-spotlight">Business Spotlight</option>
                    <option value="conservation">Conservation &amp; Reefs</option>
                    <option value="field-dispatch">Field Dispatch</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Island Hub</label>
                  <select
                    value={draft.hub}
                    onChange={(e) => setDraft({ ...draft, hub: e.target.value as HubId })}
                    className={selectClass}
                  >
                    <option value="all">All Palawan</option>
                    {PALAWAN_HUBS.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Read time (min)</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={draft.readTimeMinutes}
                    onChange={(e) =>
                      setDraft({ ...draft, readTimeMinutes: Number(e.target.value) || 3 })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>Author Name</label>
                  <input
                    type="text"
                    value={draft.authorName}
                    onChange={(e) => setDraft({ ...draft, authorName: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Author Role</label>
                  <input
                    type="text"
                    value={draft.authorRole}
                    onChange={(e) => setDraft({ ...draft, authorRole: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Published Date</label>
                  <input
                    type="date"
                    value={draft.publishedAt}
                    onChange={(e) => setDraft({ ...draft, publishedAt: e.target.value })}
                    className={`${inputClass} [color-scheme:dark]`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Story Body (blank line between paragraphs)</label>
                <textarea
                  rows={6}
                  value={draft.body}
                  onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                  placeholder="Write the full island story here..."
                  className={inputClass}
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#CBD5E1] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
                  className="rounded border-white/25 accent-white"
                />
                <span>Feature this story near the top of Stories &amp; Now</span>
              </label>
            </div>

            <div className={panelClass}>
              <div className="text-xs font-bold text-white">
                Link Verified Directory Locations ({draft.linkedSpotIds.length} selected)
              </div>
              <p className="text-[11px] text-[#94A3B8]">
                Select any places or businesses mentioned so readers can jump straight to their map
                pin and booking details.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto scroll-pane pr-1">
                {spots.map((spot) => {
                  const checked = draft.linkedSpotIds.includes(spot.id);
                  return (
                    <label
                      key={spot.id}
                      className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] cursor-pointer transition-colors ${
                        checked
                          ? 'border-[#7DD3FC]/40 bg-[#7DD3FC]/10 text-white'
                          : 'border-white/10 bg-white/[0.02] text-[#CBD5E1]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          const next = checked
                            ? draft.linkedSpotIds.filter((id) => id !== spot.id)
                            : [...draft.linkedSpotIds, spot.id];
                          setDraft({ ...draft, linkedSpotIds: next });
                        }}
                        className="rounded border-white/25 accent-white"
                      />
                      <MapPin className="w-3 h-3 shrink-0 text-[#7DD3FC]" />
                      <span className="truncate">{spot.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </form>
        )}
      </section>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Happening Right Now Workspace                                              */
/* -------------------------------------------------------------------------- */

interface PulseWorkspaceProps {
  pulseItems: IslandPulseItem[];
  spots: PalawanSpot[];
  onSavePulse: (item: IslandPulseItem) => void;
  onDeletePulse: (itemId: string) => void;
  onToast: (msg: string) => void;
}

const createBlankPulse = (): IslandPulseItem => ({
  id: uid('pulse'),
  title: '',
  kind: 'event',
  status: 'live',
  hub: 'el-nido',
  timeframe: 'Active This Week',
  locationLabel: 'El Nido, Palawan',
  summary: '',
  verifiedBy: 'Palawan Field Desk',
});

export const PulseWorkspace: React.FC<PulseWorkspaceProps> = ({
  pulseItems,
  spots,
  onSavePulse,
  onDeletePulse,
  onToast,
}) => {
  const [draft, setDraft] = useState<IslandPulseItem | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    if (!draft.title.trim()) {
      onToast('Enter a bulletin headline before saving.');
      return;
    }
    const cleaned: IslandPulseItem = {
      ...draft,
      title: draft.title.trim(),
      timeframe: draft.timeframe.trim() || 'Active now',
      locationLabel: draft.locationLabel.trim() || 'Palawan',
      summary: draft.summary.trim() || draft.title.trim(),
      verifiedBy: draft.verifiedBy.trim() || 'Palawan Field Desk',
    };
    onSavePulse(cleaned);
    onToast(`Published live bulletin "${cleaned.title}".`);
    setDraft(null);
  };

  return (
    <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
      <aside
        className={`lg:col-span-5 bg-white/[0.02] border-r border-white/[0.08] flex flex-col min-h-0 ${
          draft ? 'hidden lg:flex' : 'flex'
        }`}
      >
        <div className="p-4 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          <div>
            <div className="text-xs font-bold text-white">
              Happening Now ({pulseItems.length})
            </div>
            <div className="text-[11px] text-[#94A3B8]">
              Events, permits, ferry schedules &amp; openings
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDraft(createBlankPulse())}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-950 hover:bg-[#F1F5F9]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Update</span>
          </button>
        </div>

        <div className="scroll-pane flex-1 overflow-y-auto p-3 space-y-2">
          {pulseItems.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl border p-3 transition-colors ${
                draft?.id === item.id
                  ? 'border-white/30 bg-white/[0.05]'
                  : 'border-white/10 bg-white/[0.03] hover:border-white/25'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#7DD3FC]">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        item.status === 'live'
                          ? 'bg-emerald-400'
                          : item.status === 'advisory'
                            ? 'bg-amber-400'
                            : 'bg-[#7DD3FC]'
                      }`}
                    />
                    <span>
                      {item.status} · {item.kind}
                    </span>
                  </div>
                  <div className="mt-0.5 line-clamp-1 font-display text-xs font-bold text-white">
                    {item.title}
                  </div>
                  <div className="mt-0.5 truncate text-[10.5px] text-[#94A3B8]">
                    {item.timeframe} · {item.verifiedBy}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setDraft(structuredClone(item))}
                    className="rounded-xl border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-white/[0.12]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete bulletin ${item.title}`}
                    onClick={() => {
                      onDeletePulse(item.id);
                      if (draft?.id === item.id) setDraft(null);
                      onToast(`Removed "${item.title}".`);
                    }}
                    className="grid h-8 w-8 place-items-center rounded-xl border border-white/10 text-[#94A3B8] hover:text-rose-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </aside>

      <section
        className={`scroll-pane lg:col-span-7 overflow-y-auto overflow-x-hidden p-5 sm:p-6 min-w-0 ${
          draft ? 'block' : 'hidden lg:flex lg:items-center lg:justify-center'
        }`}
      >
        {!draft ? (
          <div className="max-w-sm text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-emerald-300">
              <Radio className="w-5 h-5" />
            </div>
            <h3 className="font-display text-base font-bold text-white">
              What&apos;s happening on the island right now
            </h3>
            <p className="text-xs leading-relaxed text-[#94A3B8]">
              Post live boat advisories, festival dates, seasonal wildlife sightings, or newly opened
              verified businesses linked to the map.
            </p>
            <button
              type="button"
              onClick={() => setDraft(createBlankPulse())}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-950 hover:bg-[#F1F5F9]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Post Island Update</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="max-w-2xl mx-auto space-y-4">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setDraft(null)}
                className="lg:hidden inline-flex items-center gap-1 text-xs font-semibold text-[#CBD5E1]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <h3 className="font-display text-base font-bold text-white">
                Island Bulletin Editor
              </h3>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-950 hover:bg-[#F1F5F9]"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Publish Bulletin</span>
              </button>
            </div>

            <div className={panelClass}>
              <div>
                <label className={labelClass}>Bulletin Title *</label>
                <input
                  type="text"
                  required
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="e.g., Coron Fast Ferry Dry-Season Morning Schedule"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>Kind</label>
                  <select
                    value={draft.kind}
                    onChange={(e) => setDraft({ ...draft, kind: e.target.value as PulseKind })}
                    className={selectClass}
                  >
                    <option value="advisory">Official Advisory</option>
                    <option value="event">Island Event</option>
                    <option value="opening">New Listing</option>
                    <option value="seasonal">Seasonal Window</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Status</label>
                  <select
                    value={draft.status}
                    onChange={(e) => setDraft({ ...draft, status: e.target.value as PulseStatus })}
                    className={selectClass}
                  >
                    <option value="live">Live Now</option>
                    <option value="upcoming">Upcoming</option>
                    <option value="advisory">Notice</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Island Hub</label>
                  <select
                    value={draft.hub}
                    onChange={(e) => setDraft({ ...draft, hub: e.target.value as HubId })}
                    className={selectClass}
                  >
                    <option value="all">All Palawan</option>
                    {PALAWAN_HUBS.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Timeframe / Schedule</label>
                  <input
                    type="text"
                    value={draft.timeframe}
                    onChange={(e) => setDraft({ ...draft, timeframe: e.target.value })}
                    placeholder="Active Daily · 06:30–17:00"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Verified By Authority</label>
                  <input
                    type="text"
                    value={draft.verifiedBy}
                    onChange={(e) => setDraft({ ...draft, verifiedBy: e.target.value })}
                    placeholder="Municipal Tourism Office"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Location / Pier / Area</label>
                <input
                  type="text"
                  value={draft.locationLabel}
                  onChange={(e) => setDraft({ ...draft, locationLabel: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Summary</label>
                <textarea
                  rows={3}
                  value={draft.summary}
                  onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                  placeholder="Key logistics, fee notes, or what visitors should know right now..."
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Link to Directory Place (Optional)</label>
                  <select
                    value={draft.linkedSpotId ?? ''}
                    onChange={(e) =>
                      setDraft({ ...draft, linkedSpotId: e.target.value || undefined })
                    }
                    className={selectClass}
                  >
                    <option value="">None / External URL</option>
                    {spots.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.hubName})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Action Button Label</label>
                  <input
                    type="text"
                    value={draft.actionLabel ?? ''}
                    onChange={(e) =>
                      setDraft({ ...draft, actionLabel: e.target.value || undefined })
                    }
                    placeholder="e.g., View Pass & Map"
                    className={inputClass}
                  />
                </div>
              </div>

              {!draft.linkedSpotId && (
                <div>
                  <label className={labelClass}>External Action URL (if no linked place)</label>
                  <input
                    type="url"
                    value={draft.actionUrl ?? ''}
                    onChange={(e) =>
                      setDraft({ ...draft, actionUrl: e.target.value || undefined })
                    }
                    placeholder="https://..."
                    className={inputClass}
                  />
                </div>
              )}
            </div>
          </form>
        )}
      </section>
    </div>
  );
};


/* -------------------------------------------------------------------------- */
/* Footer & Legal Workspace                                                    */
/* -------------------------------------------------------------------------- */

interface FooterWorkspaceProps {
  footerContent: FooterContent;
  onSaveFooterContent: (footer: FooterContent) => void;
  onToast: (msg: string) => void;
}

const FOOTER_PLATFORMS: { id: string; label: string }[] = [
  { id: 'instagram', label: 'Instagram' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'website', label: 'Website' },
];

const footerTextareaClass = `${inputClass} min-h-[120px] leading-relaxed resize-y`;

export const FooterWorkspace: React.FC<FooterWorkspaceProps> = ({
  footerContent,
  onSaveFooterContent,
  onToast,
}) => {
  const [tagline, setTagline] = useState(footerContent.tagline);
  const [email, setEmail] = useState(footerContent.email);
  const [address, setAddress] = useState(footerContent.address);
  const [disclaimer, setDisclaimer] = useState(footerContent.disclaimer);
  const [copyright, setCopyright] = useState(footerContent.copyright);
  const [credits, setCredits] = useState(footerContent.credits);
  const [socials, setSocials] = useState<FooterSocial[]>(footerContent.socials);

  useEffect(() => {
    setTagline(footerContent.tagline);
    setEmail(footerContent.email);
    setAddress(footerContent.address);
    setDisclaimer(footerContent.disclaimer);
    setCopyright(footerContent.copyright);
    setCredits(footerContent.credits);
    setSocials(footerContent.socials);
  }, [footerContent]);

  const updateSocialUrl = (index: number, url: string) =>
    setSocials((prev) => prev.map((item, i) => (i === index ? { ...item, url } : item)));

  const changeSocialPlatform = (index: number, id: string) =>
    setSocials((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, id, label: FOOTER_PLATFORMS.find((p) => p.id === id)?.label ?? item.label }
          : item
      )
    );

  const removeSocial = (index: number) =>
    setSocials((prev) => prev.filter((_, i) => i !== index));

  const addSocial = () => {
    const used = new Set(socials.map((item) => item.id));
    const next = FOOTER_PLATFORMS.find((platform) => !used.has(platform.id));
    if (!next) return;
    setSocials((prev) => [...prev, { id: next.id, label: next.label, url: '' }]);
  };

  const platformOptionsFor = (index: number) => {
    const taken = new Set(socials.filter((_, i) => i !== index).map((item) => item.id));
    return FOOTER_PLATFORMS.filter((platform) => !taken.has(platform.id));
  };

  const handleSave = () => {
    onSaveFooterContent({
      tagline: tagline.trim(),
      email: email.trim(),
      address: address.trim(),
      disclaimer: disclaimer.trim(),
      copyright: copyright.trim(),
      credits: credits.trim(),
      socials: socials.map((item) => ({ ...item, url: item.url.trim() })),
    });
    onToast('Updated footer, social links and legal copy.');
  };

  return (
    <div className="scroll-pane flex-1 overflow-y-auto overflow-x-hidden p-5 sm:p-6 space-y-6">
      {/* Brand & Contact */}
      <div className={`${panelClass} max-w-4xl mx-auto`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-bold text-white">
              Footer, Social &amp; Legal Copy
            </h3>
            <p className="text-[11px] text-[#94A3B8]">
              Controls the four-column site footer: tagline, contact details, social icons, the
              disclaimer, credits and copyright line.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-950 hover:bg-[#F1F5F9]"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Footer</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-3">
            <label className={labelClass}>Brand Tagline</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="The verified island guide to Palawan..."
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-1">
            <label className={labelClass}>Contact Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="agent@example.com"
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>Mailing Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street, barangay, city, island, postcode"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Social links */}
      <div className={`${panelClass} max-w-4xl mx-auto`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-bold text-white">Social Links</h3>
            <p className="text-[11px] text-[#94A3B8]">
              An icon appears in the footer once its link is filled in. Lucide marks are used for
              Instagram, Facebook and LinkedIn; TikTok uses its monochrome brand glyph.
            </p>
          </div>
          <button
            type="button"
            onClick={addSocial}
            disabled={socials.length >= FOOTER_PLATFORMS.length}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-bold text-white hover:bg-white/[0.12] disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add social link</span>
          </button>
        </div>

        <div className="space-y-2">
          {socials.map((social, index) => (
            <div
              key={`${social.id}-${index}`}
              className="grid grid-cols-1 sm:grid-cols-[160px_1fr_auto] gap-2"
            >
              <select
                value={social.id}
                onChange={(e) => changeSocialPlatform(index, e.target.value)}
                className={selectClass}
              >
                {platformOptionsFor(index).map((platform) => (
                  <option key={platform.id} value={platform.id}>
                    {platform.label}
                  </option>
                ))}
              </select>
              <input
                type="url"
                value={social.url}
                onChange={(e) => updateSocialUrl(index, e.target.value)}
                placeholder="https://..."
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => removeSocial(index)}
                aria-label={`Remove ${social.label} link`}
                className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[#94A3B8] hover:border-red-400/40 hover:text-red-300"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          {socials.length === 0 && (
            <p className="text-[11px] text-[#64748B]">
              No social links yet. Add one and it will show in the footer.
            </p>
          )}
        </div>
      </div>

      {/* Legal */}
      <div className={`${panelClass} max-w-4xl mx-auto`}>
        <div>
          <h3 className="font-display text-sm font-bold text-white">Disclaimer &amp; Credits</h3>
          <p className="text-[11px] text-[#94A3B8]">
            The disclaimer is the legal shield for the site — keep it visible. Credits attribute
            map and data sources as their licenses require.
          </p>
        </div>
        <div>
          <label className={labelClass}>Travel Disclaimer</label>
          <textarea
            value={disclaimer}
            onChange={(e) => setDisclaimer(e.target.value)}
            className={footerTextareaClass}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Copyright Line</label>
            <input
              type="text"
              value={copyright}
              onChange={(e) => setCopyright(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Data Credits</label>
            <input
              type="text"
              value={credits}
              onChange={(e) => setCredits(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
