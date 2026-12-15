import React, { useEffect, useMemo, useRef, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  AttributionControl,
  LngLatBounds,
  Map as MapLibreMap,
  Marker,
  setWorkerUrl,
  type ErrorEvent,
  type StyleSpecification,
} from 'maplibre-gl';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Bookmark,
  Compass,
  Layers,
  Maximize2,
  Minus,
  Navigation,
  Plus,
  Star,
  WifiOff,
  X,
} from 'lucide-react';
import { PALAWAN_HUBS } from '../data/palawanData';
import { HubId, MapLayerStyle, PalawanSpot, SpotCategory } from '../types/palawan';
import { collectContactLinks, getPriceTier } from '../utils/spotDisplay';
import { CATEGORY_ICON, CATEGORY_META } from './CategoryIcon';
import { LinkIcon, LINK_KIND_LABEL } from './LinkIcon';
import { PalawanImage } from './PalawanImage';
import { CTA_WHITE, GOLD, GOLD_FILL, ICON_STROKE } from './ui/glass';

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
  spot: PalawanSpot;
}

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

/** Pre-render crisp Lucide SVGs for each category so map pins never fall back to dots or checkmarks. */
const CATEGORY_PIN_SVG: Record<SpotCategory, string> = {
  lagoon: renderToStaticMarkup(
    React.createElement(CATEGORY_ICON.lagoon, { size: 16, strokeWidth: 2, className: 'text-white' })
  ),
  beach: renderToStaticMarkup(
    React.createElement(CATEGORY_ICON.beach, { size: 16, strokeWidth: 2, className: 'text-white' })
  ),
  resort: renderToStaticMarkup(
    React.createElement(CATEGORY_ICON.resort, { size: 16, strokeWidth: 2, className: 'text-white' })
  ),
  'eco-lodge': renderToStaticMarkup(
    React.createElement(CATEGORY_ICON['eco-lodge'], {
      size: 16,
      strokeWidth: 2,
      className: 'text-white',
    })
  ),
};

const renderPinElement = (
  el: HTMLButtonElement,
  category: SpotCategory,
  active: boolean,
  inTrip: boolean
) => {
  const meta = CATEGORY_META[category];
  const size = active ? 40 : 32;
  const borderColor = active ? '#7DD3FC' : '#FFFFFF';
  const ringShadow = active
    ? `0 0 0 4px ${meta.ring}, 0 10px 22px rgba(2,8,20,0.72)`
    : '0 6px 14px rgba(2,8,20,0.6)';

  el.style.width = `${size}px`;
  el.style.height = `${size + 6}px`;
  el.style.zIndex = active ? '30' : inTrip ? '20' : '10';

  el.innerHTML = `
    <span style="position:relative;display:flex;flex-direction:column;align-items:center;width:${size}px;height:${size + 6}px;transform:${active ? 'translateY(-3px) scale(1.04)' : 'none'};transition:transform 160ms cubic-bezier(0.16,1,0.3,1);">
      <span style="display:grid;place-items:center;width:${size}px;height:${size}px;border-radius:9999px;background:${meta.color};border:2px solid ${borderColor};box-shadow:${ringShadow};">
        ${CATEGORY_PIN_SVG[category]}
      </span>
      <span style="margin-top:-2px;width:8px;height:8px;background:${meta.color};border-right:2px solid ${borderColor};border-bottom:2px solid ${borderColor};transform:rotate(45deg);border-bottom-right-radius:2px;"></span>
      ${
        inTrip
          ? '<span aria-hidden="true" style="position:absolute;top:-2px;right:-2px;width:11px;height:11px;border-radius:9999px;background:#10B981;border:2px solid #080E1C;box-shadow:0 2px 6px rgba(0,0,0,0.45);"></span>'
          : ''
      }
    </span>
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
  heightClassName = 'h-[460px] sm:h-[520px] lg:h-[calc(100vh-8rem)] lg:min-h-[560px]',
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

  const onFocusRef = useRef(onFocusSpot);
  onFocusRef.current = onFocusSpot;

  const safeFlyTo = (
    map: MapLibreMap,
    lngLat: [number, number],
    zoom: number,
    duration = 700,
    paddingBottom = 0
  ) => {
    const [lng, lat] = lngLat;
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || !Number.isFinite(zoom)) return;

    const el = containerRef.current;
    if (!el || el.clientWidth <= 0 || el.clientHeight <= 0) {
      map.jumpTo({ center: [lng, lat], zoom });
      return;
    }

    const padding =
      paddingBottom > 0
        ? { top: 68, bottom: paddingBottom, left: 20, right: 56 }
        : { top: 64, bottom: 32, left: 20, right: 56 };

    try {
      map.stop();
      map.flyTo({ center: [lng, lat], zoom, padding, duration, essential: true });
    } catch {
      map.jumpTo({ center: [lng, lat], zoom, padding });
    }
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new MapLibreMap({
      container: containerRef.current,
      style: getStyleForLayer('street', false),
      center: [119.45, 10.92],
      zoom: 6.4,
      pitch: 10,
      attributionControl: false,
    });

    map.scrollZoom.disable();
    map.addControl(new AttributionControl({ compact: true }), 'bottom-right');

    map.on('click', () => {
      onFocusRef.current('');
    });

    map.on('style.load', () => {
      setTileError(false);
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
      markerEntriesRef.current.forEach(({ marker }) => marker.remove());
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

    markerEntriesRef.current.forEach(({ marker }) => marker.remove());
    markerEntriesRef.current.clear();

    spots.forEach((spot) => {
      if (!Number.isFinite(spot.lat) || !Number.isFinite(spot.lng)) return;

      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'cursor-pointer border-0 bg-transparent p-0 focus:outline-none';
      el.setAttribute('aria-label', `${spot.name} — ${spot.categoryLabel} (${spot.hubName})`);

      const marker = new Marker({ element: el, anchor: 'bottom' })
        .setLngLat([spot.lng, spot.lat])
        .addTo(map);

      el.addEventListener('click', (event) => {
        event.stopPropagation();
        onFocusRef.current(spot.id);
      });

      markerEntriesRef.current.set(spot.id, {
        marker,
        el,
        spot,
      });
    });
  }, [spots]);

  useEffect(() => {
    markerEntriesRef.current.forEach(({ el, spot }) => {
      const active = spot.id === focusedSpotId;
      const inTrip = itineraryIds.has(spot.id);
      renderPinElement(el, spot.category, active, inTrip);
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

    // Reserve space at the bottom for the docked location preview card so the active pin
    // always sits comfortably in the clear center of the map across phones, tablets, and desktop.
    safeFlyTo(map, [entry.spot.lng, entry.spot.lat], 12.4, 650, 165);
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
      safeFlyTo(map, [validSpots[0].lng, validSpots[0].lat], 12.4, 600, focusedSpotId ? 165 : 0);
      return;
    }

    const bounds = new LngLatBounds();
    validSpots.forEach((s) => bounds.extend([s.lng, s.lat]));

    const padding = { top: 72, bottom: focusedSpotId ? 170 : 48, left: 32, right: 60 };
    const el = containerRef.current;
    if (!el || el.clientWidth <= 0 || el.clientHeight <= 0) {
      map.fitBounds(bounds, { padding, duration: 0 });
      return;
    }

    try {
      map.stop();
      map.fitBounds(bounds, { padding, maxZoom: 12.4, duration: 700 });
    } catch {
      map.fitBounds(bounds, { padding, duration: 0 });
    }
  };

  const focusedSpot = useMemo(
    () => spots.find((s) => s.id === focusedSpotId) || null,
    [spots, focusedSpotId]
  );

  const focusedCategoryIcon = focusedSpot ? CATEGORY_ICON[focusedSpot.category] : null;
  const focusedLinks = useMemo(
    () => (focusedSpot ? collectContactLinks(focusedSpot).slice(0, 3) : []),
    [focusedSpot]
  );
  const focusedInTrip = focusedSpot ? itineraryIds.has(focusedSpot.id) : false;

  return (
    <div
      className={`relative w-full ${heightClassName} overflow-hidden rounded-[26px] border border-white/12 bg-[#080E1C] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.06)]`}
    >
      <div ref={containerRef} className="z-10 h-full w-full" />

      {/* Top HUD: single compact row with category legend on left and layer switcher on right */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto inline-flex max-w-full items-center gap-2.5 rounded-xl border border-white/12 bg-[#080E1C]/88 px-3 py-1.5 backdrop-blur-xl shadow-[0_14px_34px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.08)]">
          <span className="whitespace-nowrap text-[11px] font-bold tabular-nums text-[#F8FAFC]">
            {spots.length} sites
          </span>
          <span aria-hidden="true" className="h-3.5 w-px bg-white/15" />
          <div className="flex items-center gap-2.5 text-[10.5px] font-medium text-[#CBD5E1]">
            {(Object.keys(CATEGORY_META) as SpotCategory[]).map((cat) => {
              const Icon = CATEGORY_ICON[cat];
              const meta = CATEGORY_META[cat];
              return (
                <span
                  key={cat}
                  title={meta.label}
                  className="inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <span
                    className="grid h-4 w-4 place-items-center rounded-full text-white"
                    style={{ backgroundColor: meta.color }}
                  >
                    <Icon size={10} strokeWidth={2.2} />
                  </span>
                  <span className="hidden sm:inline">{meta.shortLabel}</span>
                </span>
              );
            })}
          </div>
        </div>

        <div className="pointer-events-auto inline-flex items-center gap-1 rounded-xl border border-white/12 bg-[#080E1C]/88 p-1 backdrop-blur-xl shadow-[0_14px_34px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.08)]">
          <Layers size={14} strokeWidth={ICON_STROKE} className="ml-1.5 mr-0.5 shrink-0 text-[#7DD3FC]" />
          {(Object.keys(LAYER_META) as MapLayerStyle[]).map((styleKey) => (
            <motion.button
              key={styleKey}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setLayerStyle(styleKey)}
              aria-pressed={layerStyle === styleKey}
              className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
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

      {/* Single unified navigation cluster centered on the right edge (never collides with top bar or bottom card) */}
      <div className="absolute right-3 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-1 rounded-xl border border-white/12 bg-[#080E1C]/88 p-1 backdrop-blur-xl shadow-[0_14px_34px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.08)]">
        <button
          type="button"
          onClick={() => mapRef.current?.zoomIn({ duration: 220 })}
          aria-label="Zoom in"
          title="Zoom in"
          className="grid h-8 w-8 place-items-center rounded-lg text-[#CBD5E1] transition-colors hover:bg-white/[0.12] hover:text-white"
        >
          <Plus size={16} strokeWidth={ICON_STROKE} />
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.zoomOut({ duration: 220 })}
          aria-label="Zoom out"
          title="Zoom out"
          className="grid h-8 w-8 place-items-center rounded-lg text-[#CBD5E1] transition-colors hover:bg-white/[0.12] hover:text-white"
        >
          <Minus size={16} strokeWidth={ICON_STROKE} />
        </button>
        <div className="mx-1.5 h-px bg-white/10" aria-hidden="true" />
        <button
          type="button"
          onClick={() => mapRef.current?.resetNorthPitch({ duration: 300 })}
          aria-label="Reset map north"
          title="Reset north"
          className="grid h-8 w-8 place-items-center rounded-lg text-[#CBD5E1] transition-colors hover:bg-white/[0.12] hover:text-white"
        >
          <Compass size={16} strokeWidth={ICON_STROKE} />
        </button>
        <button
          type="button"
          onClick={handleFitAll}
          aria-label="Fit all pins in view"
          title="Fit all pins"
          className="grid h-8 w-8 place-items-center rounded-lg text-[#CBD5E1] transition-colors hover:bg-white/[0.12] hover:text-white"
        >
          <Maximize2 size={15} strokeWidth={ICON_STROKE} />
        </button>
      </div>

      {/* Unified bottom Location Preview Card — single source of truth on phones, tablets & desktop */}
      <AnimatePresence>
        {focusedSpot && focusedCategoryIcon && (
          <motion.div
            key={focusedSpot.id}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-3 bottom-8 z-20 rounded-2xl border border-white/14 bg-[#080E1C]/92 p-3 backdrop-blur-xl shadow-[0_22px_54px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.08)] sm:left-3.5 sm:right-auto sm:w-[356px]"
          >
            <div className="flex items-start gap-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#0B1626]">
                <PalawanImage
                  src={focusedSpot.imageUrl}
                  mediaKey={focusedSpot.imageMediaKey}
                  alt={focusedSpot.name}
                  theme={focusedSpot.category}
                  className="h-full w-full"
                />
                <span
                  className="absolute bottom-1 left-1 grid h-5 w-5 place-items-center rounded-full border border-white/80 text-white shadow-sm"
                  style={{ backgroundColor: CATEGORY_META[focusedSpot.category].color }}
                  aria-hidden="true"
                >
                  {React.createElement(focusedCategoryIcon, { size: 11, strokeWidth: 2 })}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#94A3B8]">
                      {focusedSpot.hubName} · {focusedSpot.categoryLabel}
                    </div>
                    <h4 className="mt-0.5 truncate font-display text-[13.5px] font-bold text-[#F8FAFC]">
                      {focusedSpot.name}
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={() => onFocusSpot('')}
                    aria-label="Close location preview"
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[#94A3B8] transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <X size={14} strokeWidth={ICON_STROKE} />
                  </button>
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] text-[#94A3B8]">
                  {focusedSpot.rating > 0 && (
                    <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
                      <Star size={11} strokeWidth={ICON_STROKE} className={GOLD_FILL} />
                      <span className={GOLD}>{focusedSpot.rating.toFixed(1)}</span>
                    </span>
                  )}
                  {getPriceTier(focusedSpot) && (
                    <>
                      <span className="text-[#334155]" aria-hidden="true">·</span>
                      <span className="font-semibold text-[#CBD5E1]">{getPriceTier(focusedSpot)}</span>
                    </>
                  )}
                  <span className="text-[#334155]" aria-hidden="true">·</span>
                  <span className="truncate">{focusedSpot.feeNote}</span>
                </div>
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-white/[0.08] pt-2.5">
              {onOpenDetail && (
                <button
                  type="button"
                  onClick={() => onOpenDetail(focusedSpot)}
                  className={`inline-flex h-8 min-w-[92px] flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 text-[11.5px] font-bold whitespace-nowrap ${CTA_WHITE}`}
                >
                  <span>Open Card</span>
                  <ArrowUpRight size={14} strokeWidth={ICON_STROKE} />
                </button>
              )}

              <button
                type="button"
                onClick={() => onToggleItinerary(focusedSpot)}
                aria-pressed={focusedInTrip}
                aria-label={focusedInTrip ? 'Remove from trip' : 'Save to trip'}
                title={focusedInTrip ? 'Saved to trip' : 'Save to trip'}
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl border transition-colors ${
                  focusedInTrip
                    ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                    : 'border-white/12 bg-white/[0.06] text-[#CBD5E1] hover:bg-white/[0.12] hover:text-white'
                }`}
              >
                <Bookmark size={14} strokeWidth={ICON_STROKE} className={focusedInTrip ? 'fill-current' : ''} />
              </button>

              <a
                href={`https://www.openstreetmap.org/?mlat=${focusedSpot.lat}&mlon=${focusedSpot.lng}#map=15/${focusedSpot.lat}/${focusedSpot.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${focusedSpot.name} in OpenStreetMap`}
                title="Open in OpenStreetMap"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-white/12 bg-white/[0.06] text-[#CBD5E1] transition-colors hover:bg-white/[0.12] hover:text-white"
              >
                <Navigation size={14} strokeWidth={ICON_STROKE} />
              </a>

              {focusedLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${focusedSpot.name} — ${link.label}`}
                  title={link.label || LINK_KIND_LABEL[link.kind]}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-white/12 bg-white/[0.06] text-[#CBD5E1] transition-colors hover:bg-white/[0.12] hover:text-white"
                >
                  <LinkIcon kind={link.kind} label={link.label} size={14} />
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {tileError && (
        <div className="absolute bottom-7 left-3.5 z-20 spatial-glass-dark flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-1.5 text-[11px] text-white">
          <WifiOff className="h-3.5 w-3.5 text-amber-300" />
          <span>Map tiles offline — GPS pins and coordinates remain active</span>
        </div>
      )}
    </div>
  );
};
