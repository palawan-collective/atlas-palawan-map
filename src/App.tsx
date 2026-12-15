/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AdminBackOfficeModal } from './components/AdminBackOfficeModal';
import { AgentRegistryPanel } from './components/AgentRegistryPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HeroBanner } from './components/HeroBanner';
import { HighlightsBento } from './components/HighlightsBento';
import { ItineraryDrawer } from './components/ItineraryDrawer';
import { SpotDetailDrawer } from './components/SpotDetailDrawer';
import { Navbar } from './components/Navbar';
import { PrintableItinerary } from './components/PrintableItinerary';
import { SpatialAtlas } from './components/SpatialAtlas';
import { StoriesAndPulseSection } from './components/StoriesAndPulseSection';
import { PALAWAN_SPOTS } from './data/palawanData';
import {
  EditorialConfig,
  FilterTab,
  HubId,
  IslandPulseItem,
  IslandStory,
  ItineraryItem,
  PalawanSpot,
  TripSettings,
} from './types/palawan';
import {
  loadEditorialConfig,
  loadIslandPulse,
  loadIslandStories,
  resetEditorialDefaults,
  saveEditorialConfig,
  saveIslandPulse,
  saveIslandStories,
} from './utils/editorialStorage';
import { matchesDeterministicQuery } from './utils/search';
import {
  deleteMediaBlob,
  loadSpotsCatalog,
  resetSpotsCatalog,
  saveSpotsCatalog,
} from './utils/spotStorage';
import { sanitizeItinerary, sanitizeTripSettings } from './utils/validate';

const STORAGE_ITINERARY_KEY = 'palawan_escape_itinerary_v1';
const STORAGE_SETTINGS_KEY = 'palawan_escape_settings_v1';

const RECOMMENDED_ITINERARY: ItineraryItem[] = [
  { spotId: 'pps-underground-river', day: 1, notes: 'Book 08:30 AM Sabang boat permit' },
  { spotId: 'pps-sheridan-resort', day: 1, notes: 'Overnight stay near Sabang Wharf' },
  { spotId: 'pb-white-beach', day: 2, notes: 'Morning outrigger from Itaytay Bay' },
  { spotId: 'pb-secret-paradise', day: 2, notes: 'Turtle sanctuary cove stay' },
  { spotId: 'en-big-lagoon', day: 3, notes: 'Early kayak entry on Tour A' },
  { spotId: 'en-nacpan-beach', day: 4, notes: 'Late afternoon sunset walk' },
  { spotId: 'en-seda-lio', day: 4, notes: 'Lio Beach estate overnight' },
  { spotId: 'cr-kayangan-lake', day: 5, notes: 'Arrive before 08:00 AM crowd' },
  { spotId: 'cr-twin-lagoons', day: 5, notes: 'Swim through low-tide limestone arch' },
  { spotId: 'cr-two-seasons', day: 6, notes: 'Bulalacao Island finale stay' },
];

const DEFAULT_SETTINGS: TripSettings = {
  startDate: '2027-02-14',
  endDate: '2027-02-20',
  adults: 2,
  children: 0,
  rooms: 1,
  currency: 'USD',
};

const readJson = (key: string): unknown => {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
};

const writeJson = (key: string, value: unknown): boolean => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

const BUNDLED_SPOT_IDS = new Set(PALAWAN_SPOTS.map((s) => s.id));

/**
 * The curated 6-day route, validated against the *current* catalog so a route
 * entry whose spot was deleted is dropped rather than silently broken.
 * Returns an empty list when nothing in the route survives.
 */
const buildDefaultItinerary = (spotIds: ReadonlySet<string>): ItineraryItem[] =>
  sanitizeItinerary(RECOMMENDED_ITINERARY, spotIds) ?? [];

export default function App() {
  const [spots, setSpots] = useState<PalawanSpot[]>(PALAWAN_SPOTS);
  const [catalogHydrated, setCatalogHydrated] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [selectedHub, setSelectedHub] = useState<HubId>('all');
  const [activeCategory, setActiveCategory] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [focusedSpotId, setFocusedSpotId] = useState<string | null>(null);
  const [detailSpotId, setDetailSpotId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminEditSpotId, setAdminEditSpotId] = useState<string | null>(null);

  const noticeTimer = useRef<number | null>(null);
  const showNotice = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(null), 6000);
  }, []);

  useEffect(
    () => () => {
      if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current);
    },
    []
  );

  const [tripSettings, setTripSettings] = useState<TripSettings>(() => {
    const saved = sanitizeTripSettings(readJson(STORAGE_SETTINGS_KEY));
    return saved ? { ...DEFAULT_SETTINGS, ...saved } : DEFAULT_SETTINGS;
  });

  const [itineraryItems, setItineraryItems] = useState<ItineraryItem[]>(() => {
    const saved = sanitizeItinerary(
      readJson(STORAGE_ITINERARY_KEY),
      new Set(PALAWAN_SPOTS.map((s) => s.id))
    );
    return saved ?? buildDefaultItinerary(BUNDLED_SPOT_IDS);
  });

  const [stories, setStories] = useState<IslandStory[]>(() => loadIslandStories());
  const [pulseItems, setPulseItems] = useState<IslandPulseItem[]>(() => loadIslandPulse());
  const [editorialConfig, setEditorialConfig] = useState<EditorialConfig>(() =>
    loadEditorialConfig()
  );

  /* ---------------------------------------------------------------------- */
  /* Catalog hydration                                                       */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    let active = true;
    void loadSpotsCatalog().then((result) => {
      if (!active) return;
      setSpots(result.spots);
      setCatalogHydrated(true);
      if (result.warning) showNotice(result.warning);
    });
    return () => {
      active = false;
    };
  }, [showNotice]);

  /* ---------------------------------------------------------------------- */
  /* Persistence (side effects live outside state updaters)                  */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    if (!catalogHydrated) return;
    void saveSpotsCatalog(spots).catch((error: unknown) => {
      showNotice(
        error instanceof Error ? error.message : 'Your catalog changes could not be saved.'
      );
    });
  }, [spots, catalogHydrated, showNotice]);

  useEffect(() => {
    if (!writeJson(STORAGE_SETTINGS_KEY, tripSettings)) {
      showNotice('Trip settings could not be saved in this browser.');
    }
  }, [tripSettings, showNotice]);

  useEffect(() => {
    if (!writeJson(STORAGE_ITINERARY_KEY, itineraryItems)) {
      showNotice('Your itinerary could not be saved in this browser.');
    }
  }, [itineraryItems, showNotice]);

  useEffect(() => {
    if (!saveIslandStories(stories)) {
      showNotice('Island stories could not be saved in this browser.');
    }
  }, [stories, showNotice]);

  useEffect(() => {
    if (!saveIslandPulse(pulseItems)) {
      showNotice('Island live bulletins could not be saved in this browser.');
    }
  }, [pulseItems, showNotice]);

  useEffect(() => {
    if (!saveEditorialConfig(editorialConfig)) {
      showNotice('Homepage dispatch settings could not be saved in this browser.');
    }
  }, [editorialConfig, showNotice]);

  /* ---------------------------------------------------------------------- */
  /* Derived data                                                            */
  /* ---------------------------------------------------------------------- */

  const knownSpotIds = useMemo(() => new Set(spots.map((s) => s.id)), [spots]);

  const itineraryIds = useMemo(
    () => new Set(itineraryItems.map((i) => i.spotId)),
    [itineraryItems]
  );

  const highlightSpots = useMemo(
    () =>
      spots.filter(
        (spot) =>
          (selectedHub === 'all' || spot.hub === selectedHub) &&
          (activeCategory === 'all' || spot.category === activeCategory)
      ),
    [spots, selectedHub, activeCategory]
  );

  const atlasSpots = useMemo(
    () => highlightSpots.filter((spot) => matchesDeterministicQuery(spot, searchQuery)),
    [highlightSpots, searchQuery]
  );

  const detailSpot = useMemo(
    () => spots.find((s) => s.id === detailSpotId) ?? null,
    [spots, detailSpotId]
  );

  /* ---------------------------------------------------------------------- */
  /* Handlers                                                                */
  /* ---------------------------------------------------------------------- */

  const handleToggleItinerary = useCallback((spot: PalawanSpot) => {
    setItineraryItems((prev) => {
      if (prev.some((item) => item.spotId === spot.id)) {
        return prev.filter((item) => item.spotId !== spot.id);
      }
      return [...prev, { spotId: spot.id, day: spot.recommendedDay, notes: '' }];
    });
  }, []);

  const handleUpdateDay = useCallback((spotId: string, day: number) => {
    setItineraryItems((prev) =>
      prev.map((item) => (item.spotId === spotId ? { ...item, day } : item))
    );
  }, []);

  const handleUpdateNotes = useCallback((spotId: string, notes: string) => {
    setItineraryItems((prev) =>
      prev.map((item) => (item.spotId === spotId ? { ...item, notes } : item))
    );
  }, []);

  const handleRemoveSpot = useCallback((spotId: string) => {
    setItineraryItems((prev) => prev.filter((item) => item.spotId !== spotId));
  }, []);

  const handleSaveCatalogSpot = useCallback((updated: PalawanSpot) => {
    setSpots((prev) => {
      const exists = prev.some((s) => s.id === updated.id);
      return exists ? prev.map((s) => (s.id === updated.id ? updated : s)) : [updated, ...prev];
    });
  }, []);

  const handleDeleteCatalogSpot = useCallback(
    (spotId: string) => {
      const target = spots.find((s) => s.id === spotId);
      setSpots((prev) => prev.filter((s) => s.id !== spotId));
      setItineraryItems((prev) => prev.filter((item) => item.spotId !== spotId));
      if (detailSpotId === spotId) setDetailSpotId(null);
      if (focusedSpotId === spotId) setFocusedSpotId(null);
      if (target?.imageMediaKey) void deleteMediaBlob(target.imageMediaKey);
      if (target?.videoMediaKey) void deleteMediaBlob(target.videoMediaKey);
    },
    [spots, detailSpotId, focusedSpotId]
  );

  const handleResetCatalog = useCallback(async () => {
    try {
      const restored = await resetSpotsCatalog();
      const restoredEditorial = resetEditorialDefaults();
      setSpots(restored);
      setStories(restoredEditorial.stories);
      setPulseItems(restoredEditorial.pulse);
      setEditorialConfig(restoredEditorial.config);
      setItineraryItems((prev) => prev.filter((item) => restored.some((s) => s.id === item.spotId)));
      showNotice('Restored the default Palawan directory, stories, and live bulletins.');
    } catch (error) {
      showNotice(
        error instanceof Error ? error.message : 'Could not reset the catalog. Please try again.'
      );
    }
  }, [showNotice]);

  const handleSaveStory = useCallback((updated: IslandStory) => {
    setStories((prev) => {
      const exists = prev.some((s) => s.id === updated.id);
      return exists ? prev.map((s) => (s.id === updated.id ? updated : s)) : [updated, ...prev];
    });
  }, []);

  const handleDeleteStory = useCallback(
    (storyId: string) => {
      const target = stories.find((s) => s.id === storyId);
      setStories((prev) => prev.filter((s) => s.id !== storyId));
      if (target?.coverMediaKey) void deleteMediaBlob(target.coverMediaKey);
    },
    [stories]
  );

  const handleSavePulse = useCallback((updated: IslandPulseItem) => {
    setPulseItems((prev) => {
      const exists = prev.some((p) => p.id === updated.id);
      return exists ? prev.map((p) => (p.id === updated.id ? updated : p)) : [updated, ...prev];
    });
  }, []);

  const handleDeletePulse = useCallback((itemId: string) => {
    setPulseItems((prev) => prev.filter((p) => p.id !== itemId));
  }, []);

  const handleSaveEditorialConfig = useCallback((nextConfig: EditorialConfig) => {
    setEditorialConfig(nextConfig);
  }, []);

  const handleShowOnMap = useCallback((spot: PalawanSpot) => {
    setFocusedSpotId(spot.id);
    document
      .getElementById('palawan-map-container')
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  const scrollToAtlas = useCallback(() => {
    document.getElementById('atlas')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleOpenAdmin = useCallback((spotId: string | null = null) => {
    setAdminEditSpotId(spotId);
    setAdminOpen(true);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#070C18] text-[#F8FAFC]">
        <a
          href="#atlas"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#070C18]"
        >
          Skip to the map
        </a>

        <Navbar
          currency={tripSettings.currency}
          onCurrencyChange={(currency) => setTripSettings((prev) => ({ ...prev, currency }))}
          itineraryCount={itineraryItems.length}
          onOpenItinerary={() => setDrawerOpen(true)}
          onOpenAdmin={() => handleOpenAdmin(null)}
        />

        {notice && (
          <div
            role="status"
            className="no-print mx-auto mt-2 max-w-[1380px] px-3 sm:px-6 lg:px-8"
          >
            <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-400/35 bg-amber-500/12 px-4 py-2.5 text-xs font-medium text-amber-100">
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="shrink-0 font-semibold text-amber-200 hover:text-white"
                aria-label="Dismiss notification"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <main className="w-full max-w-full overflow-x-clip">
          <HeroBanner
            spots={spots}
            selectedHub={selectedHub}
            onSelectHub={setSelectedHub}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            tripSettings={tripSettings}
            onUpdateTripSettings={(patch) => setTripSettings((prev) => ({ ...prev, ...patch }))}
            onSearchSubmit={scrollToAtlas}
            editorialConfig={editorialConfig}
          />

          <HighlightsBento
            spots={highlightSpots}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            currency={tripSettings.currency}
            itineraryIds={itineraryIds}
            onToggleItinerary={handleToggleItinerary}
            onShowOnMap={handleShowOnMap}
            onOpenDetail={(spot) => setDetailSpotId(spot.id)}
          />

          <StoriesAndPulseSection
            stories={stories}
            pulseItems={pulseItems}
            spots={spots}
            selectedHub={selectedHub}
            onFocusSpot={handleShowOnMap}
            onOpenDetail={(spot) => setDetailSpotId(spot.id)}
          />

          <ErrorBoundary label="the spatial atlas">
            <SpatialAtlas
              spots={atlasSpots}
              selectedHub={selectedHub}
              onSelectHub={setSelectedHub}
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              focusedSpotId={focusedSpotId}
              onFocusSpot={setFocusedSpotId}
              currency={tripSettings.currency}
              itineraryIds={itineraryIds}
              onToggleItinerary={handleToggleItinerary}
              onOpenDetail={(spot) => setDetailSpotId(spot.id)}
            />
          </ErrorBoundary>

          <ErrorBoundary label="the verification registry">
            <AgentRegistryPanel
              spots={spots}
              onFocusSpot={setFocusedSpotId}
              onOpenDetail={(spot) => setDetailSpotId(spot.id)}
              currency={tripSettings.currency}
            />
          </ErrorBoundary>
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="no-print border-t border-white/10 bg-[#080E1C]/85 py-8 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1380px] flex-col items-start justify-between gap-4 px-4 text-xs text-[#94A3B8] sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div>
              <span className="font-display text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#F8FAFC]">Palawan</span>
              <span className="ml-1 font-editorial text-[13px] font-medium italic text-[#CBD5E1]">Escape</span>
              <span className="mx-2 text-[#475569]">·</span>
              <span>
                Puerto Princesa, Port Barton, El Nido &amp; Coron · OpenStreetMap &amp; Schema.org
                data export
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => handleOpenAdmin(null)}
                className="font-semibold text-[#CBD5E1] underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                Open Back Office ({spots.length})
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="font-semibold text-[#CBD5E1] underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                Open Offline Itinerary Export ({itineraryItems.length})
              </button>
            </div>
          </div>
        </footer>

        <ErrorBoundary label="the location details">
          <SpotDetailDrawer
            spot={detailSpot}
            currency={tripSettings.currency}
            inTrip={detailSpot ? itineraryIds.has(detailSpot.id) : false}
            onClose={() => setDetailSpotId(null)}
            onToggleItinerary={handleToggleItinerary}
            onFocusOnMap={handleShowOnMap}
            onEditSpot={(spot) => handleOpenAdmin(spot.id)}
          />
        </ErrorBoundary>

        <ErrorBoundary label="the back office">
          <AdminBackOfficeModal
            open={adminOpen}
            spots={spots}
            initialEditSpotId={adminEditSpotId}
            onClose={() => {
              setAdminOpen(false);
              setAdminEditSpotId(null);
            }}
            onSaveSpot={handleSaveCatalogSpot}
            onDeleteSpot={handleDeleteCatalogSpot}
            onResetDefaults={handleResetCatalog}
            stories={stories}
            onSaveStory={handleSaveStory}
            onDeleteStory={handleDeleteStory}
            pulseItems={pulseItems}
            onSavePulse={handleSavePulse}
            onDeletePulse={handleDeletePulse}
            editorialConfig={editorialConfig}
            onSaveEditorialConfig={handleSaveEditorialConfig}
            onNotice={showNotice}
          />
        </ErrorBoundary>

        <ItineraryDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          items={itineraryItems.filter((item) => knownSpotIds.has(item.spotId))}
          spots={spots}
          tripSettings={tripSettings}
          onUpdateDay={handleUpdateDay}
          onUpdateNotes={handleUpdateNotes}
          onRemoveSpot={handleRemoveSpot}
          onLoadRecommended={() => {
            const recommended = buildDefaultItinerary(knownSpotIds);
            if (recommended.length === 0) {
              showNotice('The classic route is unavailable because its stops were removed.');
              return;
            }
            setItineraryItems(recommended);
          }}
          onClearAll={() => setItineraryItems([])}
        />

        <PrintableItinerary
          items={itineraryItems}
          spots={spots}
          tripSettings={tripSettings}
        />
      </div>
    </MotionConfig>
  );
}
