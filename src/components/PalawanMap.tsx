import React, { useEffect, useRef, useState } from 'react';
import {
  AttributionControl,
  LngLatBounds,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  Popup,
  setWorkerUrl,
  type ErrorEvent,
  type StyleSpecification,
} from 'maplibre-gl';
import { AnimatePresence, motion } from 'motion/react';
import {
  ExternalLink,
  Layers,
  Map as MapIcon,
  Maximize2,
  Minus,
  Plus,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import { PALAWAN_HUBS } from '../data/palawanData';
import {
  collectContactLinks,
  getAmenities,
  getOpenStatus,
  getPriceTier,
} from '../utils/spotDisplay';

import { HubId, MapLayerStyle, PalawanSpot, SpotCategory } from '../types/palawan';

/**
 * The worker is served from the app's base URL, so the map still works when
 * the site is deployed under a sub-path (e.g. /atlas/) rather than the domain
 * root. `import.meta.env.BASE_URL` is always '/' by default.
 */
if (typeof window !== 'undefined') {
  setWorkerUrl(`${import.meta.env.BASE_URL}maplibre-gl-worker.mjs`);
}

interface PalawanMapProps {
  spots: PalawanSpot[];
  selectedHub: HubId;
  focusedSpotId: string | null;
  itineraryIds: Set<string>;
  onFocusSpot: (spotId: string) => void;
  onToggleItinerary: (spot: PalawanSpot) => void;
  onOpenDetail?: (spot: PalawanSpot) => void;
  heightClassName?: string;
}

interface MarkerEntry {
  marker: Marker;
  el: HTMLButtonElement;
  popup: Popup;
  toggleBtn: HTMLButtonElement;
  spot: PalawanSpot;
}

const CATEGORY_COLORS: Record<SpotCategory, string> = {
  lagoon: '#0E7490',
  beach: '#0284C7',
  resort: '#EA580C',
  'eco-lodge': '#D97706',
};

/** Inline star for the DOM popup (same 16px / 1.75 stroke as the Lucide set). */
const STAR_SVG =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3 6.2 20.4l1.1-6.5L2.6 9.3l6.5-.9z"/></svg>';

const LAYER_META: Record<MapLayerStyle, { label: string }> = {
  street: { label: 'Street' },
  satellite: { label: 'Satellite' },
  dark: { label: 'Dark' },
};

const createSatelliteStyle = (): StyleSpecification => ({
  version: 8,
  sources: {
    'esri-imagery': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics',
    },
    'esri-labels': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 19,
    },
  },
  layers: [
    {
      id: 'ocean-backdrop',
      type: 'background',
      paint: {
        'background-color': '#071426',
      },
    },
    {
      id: 'esri-imagery-layer',
      type: 'raster',
      source: 'esri-imagery',
    },
    {
      id: 'esri-labels-layer',
      type: 'raster',
      source: 'esri-labels',
      paint: {
        'raster-opacity': 0.92,
      },
    },
  ],
});

const createRasterFallbackStyle = (variant: 'street' | 'dark'): StyleSpecification => ({
  version: 8,
  sources: {
    'carto-tiles': {
      type: 'raster',
      tiles:
        variant === 'dark'
          ? [
              'https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
              'https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
              'https://c.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
            ]
          : [
              'https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png',
              'https://b.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png',
              'https://c.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png',
            ],
      tileSize: 256,
      maxzoom: 20,
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    },
  },
  layers: [
    {
      id: 'backdrop',
      type: 'background',
      paint: {
        'background-color': variant === 'dark' ? '#071426' : '#dbeafe',
      },
    },
    {
      id: 'carto-layer',
      type: 'raster',
      source: 'carto-tiles',
    },
  ],
});

const getStyleForLayer = (
  layer: MapLayerStyle,
  useRasterFallback = false
): string | StyleSpecification => {
  if (layer === 'satellite') return createSatelliteStyle();
  if (useRasterFallback) return createRasterFallbackStyle(layer);
  if (layer === 'street') return 'https://tiles.openfreemap.org/styles/liberty';
  return 'https://tiles.openfreemap.org/styles/dark';
};

const renderPinButton = (
  el: HTMLButtonElement,
  category: SpotCategory,
  active: boolean,
  inTrip: boolean
) => {
  const color = CATEGORY_COLORS[category];
  const size = active ? 36 : 28;
  const ring = inTrip ? '#7DD3FC' : '#FFFFFF';
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  el.style.zIndex = active ? '30' : inTrip ? '20' : '10';
  el.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32" style="display:block;filter:drop-shadow(0 4px 10px rgba(2,8,20,0.55));">
      <circle cx="16" cy="16" r="${active ? 13 : 11}" fill="${color}" stroke="${ring}" stroke-width="${active ? 3 : 2.5}" />
      ${
        inTrip
          ? '<path d="M11.5 16.5l3 3 6-6.5" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
          : '<circle cx="16" cy="16" r="4" fill="#FFFFFF"/>'
      }
    </svg>
  `;
};

const ensureArchipelagoSpineLayer = (map: MapLibreMap) => {
  const sourceId = 'palawan-archipelago-spine';
  const layerId = 'palawan-archipelago-spine-line';
  if (map.getSource(sourceId)) return;

  map.addSource(sourceId, {
    type: 'geojson',
    data: {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: PALAWAN_HUBS.map((h) => [h.center[1], h.center[0]]),
      },
    },
  });

  map.addLayer({
    id: layerId,
    type: 'line',
    source: sourceId,
    paint: {
      'line-color': '#7DD3FC',
      'line-width': 2.5,
      'line-opacity': 0.7,
      'line-dasharray': [3, 3],
    },
  });
};

export const PalawanMap: React.FC<PalawanMapProps> = ({
  spots,
  selectedHub,
  focusedSpotId,
  itineraryIds,
  onFocusSpot,
  onToggleItinerary,
  onOpenDetail,
  heightClassName = 'h-[420px] lg:h-[calc(100vh-8rem)] lg:min-h-[540px]',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerEntriesRef = useRef<Map<string, MarkerEntry>>(new Map());

  const [tileError, setTileError] = useState(false);
  const [layerStyle, setLayerStyle] = useState<MapLayerStyle>('street');

  const prevHubRef = useRef<HubId>(selectedHub);
  const prevLayerRef = useRef<MapLayerStyle>(layerStyle);
  const layerStyleRef = useRef<MapLayerStyle>(layerStyle);
  layerStyleRef.current = layerStyle;
  const fallbackActiveRef = useRef(false);

  const onToggleRef = useRef(onToggleItinerary);
  onToggleRef.current = onToggleItinerary;

  const onFocusRef = useRef(onFocusSpot);
  onFocusRef.current = onFocusSpot;

  const onOpenDetailRef = useRef(onOpenDetail);
  onOpenDetailRef.current = onOpenDetail;

  const safeFlyTo = (
    map: MapLibreMap,
    lngLat: [number, number],
    zoom: number,
    duration = 700
  ) => {
    const [lng, lat] = lngLat;
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || !Number.isFinite(zoom)) return;

    const el = containerRef.current;
    if (!el || el.clientWidth <= 0 || el.clientHeight <= 0) {
      map.jumpTo({ center: [lng, lat], zoom });
      return;
    }

    const current = map.getCenter();
    if (
      Math.abs(current.lat - lat) < 0.0001 &&
      Math.abs(current.lng - lng) < 0.0001 &&
      Math.abs(map.getZoom() - zoom) < 0.05
    ) {
      return;
    }

    try {
      map.stop();
      map.flyTo({ center: [lng, lat], zoom, duration, essential: true });
    } catch {
      map.jumpTo({ center: [lng, lat], zoom });
    }
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new MapLibreMap({
      container: containerRef.current,
      style: getStyleForLayer('street', false),
      center: [119.45, 10.92],
      zoom: 6.4,
      pitch: 12,
      attributionControl: false,
    });

    map.scrollZoom.disable();
    map.addControl(
      new NavigationControl({ showCompass: true, visualizePitch: true }),
      'top-right'
    );
    map.addControl(new AttributionControl({ compact: true }), 'bottom-right');

    map.on('style.load', () => {
      setTileError(false);
      // A successful load means tiles are reachable again, so stop forcing the
      // raster fallback for the rest of the session.
      fallbackActiveRef.current = false;
      ensureArchipelagoSpineLayer(map);
    });

    map.on('error', (event: ErrorEvent) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setTileError(true);
        return;
      }

      const msg = event?.error?.message || '';
      const activeMode = layerStyleRef.current;
      const isVectorOrWorkerFailure =
        msg.includes('Worker failed to load') ||
        msg.includes('Failed to fetch') ||
        msg.includes('NetworkError') ||
        msg.includes('openfreemap');

      if (
        isVectorOrWorkerFailure &&
        (activeMode === 'street' || activeMode === 'dark') &&
        !fallbackActiveRef.current
      ) {
        fallbackActiveRef.current = true;
        map.setStyle(getStyleForLayer(activeMode, true), { diff: false });
        return;
      }

      if (isVectorOrWorkerFailure) {
        setTileError(true);
      }
    });

    mapRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      map.resize();
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      markerEntriesRef.current.forEach(({ marker, popup }) => {
        popup.remove();
        marker.remove();
      });
      markerEntriesRef.current.clear();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || prevLayerRef.current === layerStyle) return;
    prevLayerRef.current = layerStyle;
    setTileError(false);
    map.setStyle(getStyleForLayer(layerStyle, fallbackActiveRef.current), { diff: false });
  }, [layerStyle]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markerEntriesRef.current.forEach(({ marker, popup }) => {
      popup.remove();
      marker.remove();
    });
    markerEntriesRef.current.clear();

    spots.forEach((spot) => {
      if (!Number.isFinite(spot.lat) || !Number.isFinite(spot.lng)) return;

      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'cursor-pointer border-0 bg-transparent p-0 focus:outline-none';
      el.setAttribute('aria-label', `${spot.name} (${spot.hubName})`);

      const wrapper = document.createElement('div');
      wrapper.className = 'p-3 font-sans text-[#F8FAFC]';

      const status = getOpenStatus(spot);
      const tier = getPriceTier(spot);
      const links = collectContactLinks(spot);
      const amenities = getAmenities(spot);

      const meta = document.createElement('div');
      meta.className = 'text-[10px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8] pr-5';
      meta.textContent = `${spot.hubName} · ${spot.categoryLabel}`;
      wrapper.appendChild(meta);

      const title = document.createElement('h4');
      title.className = 'mt-1 font-display text-[13px] font-bold leading-snug text-[#F8FAFC]';
      title.textContent = spot.name;
      wrapper.appendChild(title);

      // Rating · price tier · open status, gold reserved for the score.
      const facts = document.createElement('div');
      facts.className = 'mt-1 flex flex-wrap items-center gap-x-1.5 text-[11px] text-[#94A3B8]';
      if (spot.rating > 0) {
        const scoreWrap = document.createElement('span');
        scoreWrap.className = 'inline-flex items-center gap-1 font-semibold tabular-nums text-[#F59E0B]';
        scoreWrap.innerHTML = STAR_SVG;
        const score = document.createElement('span');
        score.textContent = spot.rating.toFixed(1);
        scoreWrap.appendChild(score);
        facts.appendChild(scoreWrap);
      }
      [tier, status.label].filter(Boolean).forEach((value) => {
        const sep = document.createElement('span');
        sep.className = 'text-[#334155]';
        sep.textContent = '·';
        facts.appendChild(sep);
        const item = document.createElement('span');
        item.textContent = value as string;
        facts.appendChild(item);
      });
      wrapper.appendChild(facts);

      // Non-interactive amenities: squarish stat chips, never pill buttons.
      if (amenities.length > 0) {
        const chips = document.createElement('div');
        chips.className = 'mt-2 flex flex-wrap gap-1';
        amenities.forEach((amenity) => {
          const chip = document.createElement('span');
          chip.className =
            'rounded-md border border-white/[0.08] bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-[#CBD5E1]';
          chip.textContent = amenity;
          chips.appendChild(chip);
        });
        wrapper.appendChild(chips);
      }

      const actions = document.createElement('div');
      actions.className = 'mt-2.5 flex items-center gap-1.5';

      if (onOpenDetailRef.current) {
        const detailBtn = document.createElement('button');
        detailBtn.type = 'button';
        detailBtn.className =
          'flex-1 min-h-[32px] rounded-lg bg-white px-2 text-[11px] font-bold text-slate-950 cursor-pointer hover:bg-[#F1F5F9]';
        detailBtn.textContent = 'Details';
        detailBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          onOpenDetailRef.current?.(spot);
        });
        actions.appendChild(detailBtn);
      }

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        onToggleRef.current(spot);
      });
      actions.appendChild(toggleBtn);

      wrapper.appendChild(actions);

      // Contact links as uniform squircles rather than a row of pill labels.
      if (links.length > 0) {
        const socials = document.createElement('div');
        socials.className = 'mt-2 flex flex-wrap items-center gap-1.5';
        links.slice(0, 5).forEach((link) => {
          const anchor = document.createElement('a');
          anchor.href = link.url;
          anchor.target = '_blank';
          anchor.rel = 'noopener noreferrer';
          anchor.title = link.label;
          anchor.setAttribute('aria-label', link.label);
          anchor.className =
            'rounded-md border border-white/10 bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-semibold text-[#CBD5E1] no-underline hover:bg-white/[0.12] hover:text-white';
          anchor.textContent = link.label;
          socials.appendChild(anchor);
        });
        wrapper.appendChild(socials);
      }

      const popup = new Popup({
        className: 'palawan-popup',
        closeButton: true,
        closeOnClick: true,
        maxWidth: '268px',
        offset: 18,
      }).setDOMContent(wrapper);

      const marker = new Marker({ element: el, anchor: 'center' })
        .setLngLat([spot.lng, spot.lat])
        .setPopup(popup)
        .addTo(map);

      el.addEventListener('click', () => {
        onFocusRef.current(spot.id);
      });

      markerEntriesRef.current.set(spot.id, {
        marker,
        el,
        popup,
        toggleBtn,
        spot,
      });
    });
  }, [spots]);

  useEffect(() => {
    markerEntriesRef.current.forEach(({ el, toggleBtn, spot }) => {
      const active = spot.id === focusedSpotId;
      const inTrip = itineraryIds.has(spot.id);
      renderPinButton(el, spot.category, active, inTrip);
      toggleBtn.className = inTrip
        ? 'min-h-[32px] rounded-lg border border-white/30 bg-white/20 px-2.5 text-[11px] font-semibold text-white cursor-pointer'
        : 'min-h-[32px] rounded-lg border border-white/10 bg-white/[0.05] px-2.5 text-[11px] font-semibold text-white cursor-pointer hover:bg-white/[0.12]';
      toggleBtn.textContent = inTrip ? 'Saved' : 'Save';
    });
  }, [spots, focusedSpotId, itineraryIds]);

  useEffect(() => {
    if (prevHubRef.current === selectedHub) return;
    prevHubRef.current = selectedHub;

    const map = mapRef.current;
    if (!map) return;

    if (selectedHub === 'all') {
      safeFlyTo(map, [119.45, 10.92], 6.4, 700);
      return;
    }

    const hub = PALAWAN_HUBS.find((h) => h.id === selectedHub);
    if (hub) {
      safeFlyTo(map, [hub.center[1], hub.center[0]], Math.max(8.5, hub.zoom - 0.8), 750);
    }
  }, [selectedHub]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusedSpotId) return;

    const entry = markerEntriesRef.current.get(focusedSpotId);
    if (!entry) return;

    safeFlyTo(map, [entry.spot.lng, entry.spot.lat], 12.6, 700);
    const timer = setTimeout(() => {
      markerEntriesRef.current.forEach((other, id) => {
        if (id !== focusedSpotId && other.popup.isOpen()) {
          other.popup.remove();
        }
      });
      if (!entry.popup.isOpen() && mapRef.current) {
        entry.marker.togglePopup();
      }
    }, 240);

    return () => clearTimeout(timer);
  }, [focusedSpotId, spots]);

  const handleFitAll = () => {
    const map = mapRef.current;
    if (!map) return;

    const validSpots = spots.filter((s) => Number.isFinite(s.lat) && Number.isFinite(s.lng));
    if (validSpots.length === 0) {
      safeFlyTo(map, [119.45, 10.92], 6.4, 500);
      return;
    }
    if (validSpots.length === 1) {
      safeFlyTo(map, [validSpots[0].lng, validSpots[0].lat], 12.6, 600);
      return;
    }

    const bounds = new LngLatBounds();
    validSpots.forEach((s) => bounds.extend([s.lng, s.lat]));

    const el = containerRef.current;
    if (!el || el.clientWidth <= 0 || el.clientHeight <= 0) {
      map.fitBounds(bounds, { padding: 48, duration: 0 });
      return;
    }

    try {
      map.stop();
      map.fitBounds(bounds, { padding: 60, maxZoom: 12.6, duration: 700 });
    } catch {
      map.fitBounds(bounds, { padding: 48, duration: 0 });
    }
  };

  const focusedSpot = spots.find((s) => s.id === focusedSpotId) || null;

  return (
    <div
      className={`relative w-full ${heightClassName} overflow-hidden rounded-[26px] border border-white/12 bg-[#080E1C] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.06)]`}
    >
      <div ref={containerRef} className="h-full w-full z-10" />

      {/* Glass map header: title, legend and layer switcher */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-wrap items-start justify-between gap-2">
        <div className="pointer-events-auto rounded-xl border border-white/12 bg-[#080E1C]/85 px-3 py-2 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[#64748B]">
            <MapIcon size={14} strokeWidth={1.75} className="shrink-0 text-[#7DD3FC]" />
            Spatial Atlas Map
          </div>
          <div className="mt-0.5 text-[11.5px] font-semibold tabular-nums text-[#F8FAFC]">
            {spots.length} Verified Sites
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] font-medium text-[#94A3B8]">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0E7490]" />
              Lagoons
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0284C7]" />
              Beaches
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-[#EA580C]" />
              Stays
            </span>
          </div>
        </div>

        <div className="pointer-events-auto inline-flex items-center gap-1 self-start rounded-xl border border-white/12 bg-[#080E1C]/85 p-1 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]">
          <Layers size={14} strokeWidth={1.75} className="ml-1.5 mr-0.5 shrink-0 text-[#7DD3FC]" />
          {(Object.keys(LAYER_META) as MapLayerStyle[]).map((styleKey) => (
            <motion.button
              key={styleKey}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setLayerStyle(styleKey)}
              aria-pressed={layerStyle === styleKey}
              className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                layerStyle === styleKey
                  ? 'bg-white/[0.16] text-[#F8FAFC]'
                  : 'text-[#94A3B8] hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              {LAYER_META[styleKey].label}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Bottom-right glass control cluster: zoom + fit */}
      <div className="absolute bottom-9 right-3.5 z-20 flex flex-col gap-1 rounded-xl border border-white/12 bg-[#080E1C]/85 p-1 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]">
        <button
          type="button"
          onClick={() => mapRef.current?.zoomIn({ duration: 250 })}
          aria-label="Zoom in"
          className="grid h-8 w-8 place-items-center rounded-lg text-[#CBD5E1] transition-colors hover:bg-white/[0.1] hover:text-white"
        >
          <Plus size={16} strokeWidth={1.75} />
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.zoomOut({ duration: 250 })}
          aria-label="Zoom out"
          className="grid h-8 w-8 place-items-center rounded-lg text-[#CBD5E1] transition-colors hover:bg-white/[0.1] hover:text-white"
        >
          <Minus size={16} strokeWidth={1.75} />
        </button>
        <button
          type="button"
          onClick={handleFitAll}
          aria-label="Fit all pins in view"
          title="Fit all pins"
          className="grid h-8 w-8 place-items-center rounded-lg text-[#CBD5E1] transition-colors hover:bg-white/[0.1] hover:text-white"
        >
          <Maximize2 size={16} strokeWidth={1.75} />
        </button>
      </div>

      {/* Bottom-left Animated Glassmorphic Focused Inspector */}
      <AnimatePresence>
        {focusedSpot && (
          <motion.div
            key={focusedSpot.id}
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute bottom-4 left-3.5 right-28 sm:right-auto z-20 max-w-[295px] spatial-glass rounded-2xl p-3.5 border border-white/12"
          >
            <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tech text-[#94A3B8]">
              <span className="inline-flex items-center gap-1 text-[#CBD5E1] font-semibold">
                <ShieldCheck className="w-3 h-3" />
                <span>{focusedSpot.verification.registryKind}</span>
              </span>
              <span>
                {focusedSpot.lat.toFixed(3)}°N, {focusedSpot.lng.toFixed(3)}°E
              </span>
            </div>
            <div className="font-display text-xs font-bold text-white mt-1 truncate">
              {focusedSpot.name}
            </div>
            <div className="mt-2.5 flex items-center gap-3">
              {onOpenDetail && (
                <button
                  type="button"
                  onClick={() => onOpenDetail(focusedSpot)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white text-slate-950 text-[11px] font-bold hover:bg-[#F1F5F9] cursor-pointer"
                >
                  <Maximize2 className="w-2.5 h-2.5" />
                  <span>Details</span>
                </button>
              )}
              <a
                href={`https://www.openstreetmap.org/?mlat=${focusedSpot.lat}&mlon=${focusedSpot.lng}#map=15/${focusedSpot.lat}/${focusedSpot.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-[#94A3B8] underline-offset-4 hover:text-white hover:underline"
              >
                <span>Inspect OSM</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {tileError && (
        <div className="absolute bottom-16 left-3.5 z-20 spatial-glass-dark text-white px-3 py-1.5 rounded-xl text-[11px] flex items-center gap-1.5 border border-white/15">
          <WifiOff className="w-3.5 h-3.5 text-amber-300" />
          <span>Map tiles offline — GPS pins and coordinates remain active</span>
        </div>
      )}
    </div>
  );
};
