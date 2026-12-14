/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AdminBackOfficeModal } from './components/AdminBackOfficeModal';
import { AgentRegistryPanel } from './components/AgentRegistryPanel';
import { HeroBanner } from './components/HeroBanner';
import { HighlightsBento } from './components/HighlightsBento';
import { ItineraryDrawer } from './components/ItineraryDrawer';
import { LocationDetailModal } from './components/LocationDetailModal';
import { Navbar } from './components/Navbar';
import { PrintableItinerary } from './components/PrintableItinerary';
import { SpatialAtlas } from './components/SpatialAtlas';
import { PALAWAN_SPOTS } from './data/palawanData';
import { FilterTab, HubId, ItineraryItem, PalawanSpot, TripSettings } from './types/palawan';
import { loadSpotsCatalog, resetSpotsCatalog, saveSpotsCatalog } from './utils/spotStorage';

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

function matchesDeterministicQuery(spot: PalawanSpot, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  const priceMatch = q.match(/under\s*\$?(\d+)/);
  let remaining = q;
  if (priceMatch) {
    const maxUsd = Number(priceMatch[1]);
    if (!spot.priceUsd || spot.priceUsd > maxUsd) {
      return false;
    }
    remaining = q.replace(priceMatch[0], '').trim();
  }

  if (!remaining) return true;

  const haystack = [
    spot.name,
    spot.hubName,
    spot.locationLabel,
    spot.category,
    spot.categoryLabel,
    spot.description,
    spot.verification.authority,
    spot.verification.registryKind,
    ...spot.highlights,
  ]
    .join(' ')
    .toLowerCase();

  const tokens = remaining.split(/\s+/).filter(Boolean);
  return tokens.every((token) => haystack.includes(token));
}

export default function App() {
  const [spots, setSpots] = useState<PalawanSpot[]>(PALAWAN_SPOTS);
  const [selectedHub, setSelectedHub] = useState<HubId>('all');
  const [activeCategory, setActiveCategory] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [focusedSpotId, setFocusedSpotId] = useState<string | null>(null);
  const [detailSpotId, setDetailSpotId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminEditSpotId, setAdminEditSpotId] = useState<string | null>(null);

  const [tripSettings, setTripSettings] = useState<TripSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch {
      // Fallback to default settings if storage is unavailable
    }
    return DEFAULT_SETTINGS;
  });

  const [itineraryItems, setItineraryItems] = useState<ItineraryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ITINERARY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to classic Palawan route
    }
    return RECOMMENDED_ITINERARY;
  });

  useEffect(() => {
    let active = true;
    void loadSpotsCatalog().then((loaded) => {
      if (active) setSpots(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ITINERARY_KEY, JSON.stringify(itineraryItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [itineraryItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(tripSettings));
    } catch {
      // Ignore storage quota errors
    }
  }, [tripSettings]);

  const itineraryIds = useMemo(
    () => new Set(itineraryItems.map((i) => i.spotId)),
    [itineraryItems]
  );

  const highlightSpots = useMemo(() => {
    return spots.filter((spot) => {
      const matchHub = selectedHub === 'all' || spot.hub === selectedHub;
      const matchCat = activeCategory === 'all' || spot.category === activeCategory;
      return matchHub && matchCat;
    });
  }, [spots, selectedHub, activeCategory]);

  const atlasSpots = useMemo(() => {
    return spots.filter((spot) => {
      const matchHub = selectedHub === 'all' || spot.hub === selectedHub;
      const matchCat = activeCategory === 'all' || spot.category === activeCategory;
      const matchQuery = matchesDeterministicQuery(spot, searchQuery);
      return matchHub && matchCat && matchQuery;
    });
  }, [spots, selectedHub, activeCategory, searchQuery]);

  const detailSpot = useMemo(
    () => spots.find((s) => s.id === detailSpotId) ?? null,
    [spots, detailSpotId]
  );

  const handleToggleItinerary = (spot: PalawanSpot) => {
    setItineraryItems((prev) => {
      const exists = prev.some((item) => item.spotId === spot.id);
      if (exists) {
        return prev.filter((item) => item.spotId !== spot.id);
      }
      return [...prev, { spotId: spot.id, day: spot.recommendedDay, notes: '' }];
    });
  };

  const handleUpdateDay = (spotId: string, day: number) => {
    setItineraryItems((prev) =>
      prev.map((item) => (item.spotId === spotId ? { ...item, day } : item))
    );
  };

  const handleUpdateNotes = (spotId: string, notes: string) => {
    setItineraryItems((prev) =>
      prev.map((item) => (item.spotId === spotId ? { ...item, notes } : item))
    );
  };

  const handleRemoveSpot = (spotId: string) => {
    setItineraryItems((prev) => prev.filter((item) => item.spotId !== spotId));
  };

  const handleSaveCatalogSpot = (updated: PalawanSpot) => {
    setSpots((prev) => {
      const exists = prev.some((s) => s.id === updated.id);
      const next = exists
        ? prev.map((s) => (s.id === updated.id ? updated : s))
        : [updated, ...prev];
      void saveSpotsCatalog(next);
      return next;
    });
  };

  const handleDeleteCatalogSpot = (spotId: string) => {
    setSpots((prev) => {
      const next = prev.filter((s) => s.id !== spotId);
      void saveSpotsCatalog(next);
      return next;
    });
    setItineraryItems((prev) => prev.filter((item) => item.spotId !== spotId));
    if (detailSpotId === spotId) setDetailSpotId(null);
    if (focusedSpotId === spotId) setFocusedSpotId(null);
  };

  const handleResetCatalog = () => {
    void resetSpotsCatalog().then((restored) => {
      setSpots(restored);
    });
  };

  const handleShowOnMap = (spot: PalawanSpot) => {
    setFocusedSpotId(spot.id);
    const el = document.getElementById('palawan-map-container');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const scrollToAtlas = () => {
    const el = document.getElementById('atlas');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#071426] text-slate-50">
        <Navbar
          currency={tripSettings.currency}
          onCurrencyChange={(currency) => setTripSettings((prev) => ({ ...prev, currency }))}
          itineraryCount={itineraryItems.length}
          onOpenItinerary={() => setDrawerOpen(true)}
          onOpenAdmin={() => {
            setAdminEditSpotId(null);
            setAdminOpen(true);
          }}
        />

        <main className="w-full max-w-full overflow-x-clip">
          <HeroBanner
            spots={spots}
            selectedHub={selectedHub}
            onSelectHub={setSelectedHub}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            tripSettings={tripSettings}
            onUpdateTripSettings={(patch) =>
              setTripSettings((prev) => ({ ...prev, ...patch }))
            }
            onSearchSubmit={scrollToAtlas}
            onOpenDetail={(spot) => setDetailSpotId(spot.id)}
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

          <SpatialAtlas
            spots={atlasSpots}
            selectedHub={selectedHub}
            onSelectHub={setSelectedHub}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            focusedSpotId={focusedSpotId}
            onFocusSpot={(id) => setFocusedSpotId(id)}
            currency={tripSettings.currency}
            itineraryIds={itineraryIds}
            onToggleItinerary={handleToggleItinerary}
            onOpenDetail={(spot) => setDetailSpotId(spot.id)}
          />

          <AgentRegistryPanel
            spots={atlasSpots}
            onFocusSpot={(id) => setFocusedSpotId(id)}
          />
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="no-print border-t border-white/10 bg-[#0A192F] py-8">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-300">
            <div>
              <span className="font-display font-bold text-white">PALAWAN ESCAPE</span>
              <span className="mx-2 text-slate-500">·</span>
              <span>
                Puerto Princesa, Port Barton, El Nido &amp; Coron · OpenStreetMap &amp; Schema.org
                verified
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  setAdminEditSpotId(null);
                  setAdminOpen(true);
                }}
                className="font-semibold text-white hover:text-[#2DD4BF] underline underline-offset-2 cursor-pointer"
              >
                Open Back Office ({spots.length})
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="font-semibold text-[#2DD4BF] hover:text-teal-200 cursor-pointer"
              >
                Open Offline Itinerary Export ({itineraryItems.length})
              </button>
            </div>
          </div>
        </footer>

        <LocationDetailModal
          spot={detailSpot}
          currency={tripSettings.currency}
          inTrip={detailSpot ? itineraryIds.has(detailSpot.id) : false}
          onClose={() => setDetailSpotId(null)}
          onToggleItinerary={handleToggleItinerary}
          onFocusOnMap={handleShowOnMap}
          onEditSpot={(spot) => {
            setAdminEditSpotId(spot.id);
            setAdminOpen(true);
          }}
        />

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
        />

        <ItineraryDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          items={itineraryItems}
          spots={spots}
          tripSettings={tripSettings}
          onUpdateDay={handleUpdateDay}
          onUpdateNotes={handleUpdateNotes}
          onRemoveSpot={handleRemoveSpot}
          onLoadRecommended={() => setItineraryItems(RECOMMENDED_ITINERARY)}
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
