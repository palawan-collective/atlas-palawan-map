import React, { useEffect, useMemo, useState } from 'react';
import { BadgeCheck, Code2, Copy, Download, ExternalLink, ShieldCheck } from 'lucide-react';
import { PALAWAN_HUBS } from '../data/palawanData';
import { Currency, PalawanSpot } from '../types/palawan';
import {
  buildGeoJsonFeatureCollection,
  buildSchemaOrgGraph,
  downloadGeoJson,
} from '../utils/offlineExports';
import { SpotCard } from './SpotCard';
import { ICON_STROKE, SECTION_LABEL } from './ui/glass';

interface AgentRegistryPanelProps {
  spots: PalawanSpot[];
  onFocusSpot: (spotId: string) => void;
  onOpenDetail?: (spot: PalawanSpot) => void;
  currency: Currency;
}

type InspectorTab = 'registry' | 'geojson' | 'jsonld';
type RegistryFilter = 'booking-verified' | 'stays' | 'attractions' | 'all';

export const AgentRegistryPanel: React.FC<AgentRegistryPanelProps> = ({
  spots,
  onFocusSpot,
  onOpenDetail,
  currency,
}) => {
  const [activeTab, setActiveTab] = useState<InspectorTab>('registry');
  const [registryFilter, setRegistryFilter] = useState<RegistryFilter>('booking-verified');
  // Registry cards page in four at a time so the section never becomes a wall.
  const [registryVisible, setRegistryVisible] = useState(4);
  const [copied, setCopied] = useState(false);

  const geoJsonString = useMemo(
    () => JSON.stringify(buildGeoJsonFeatureCollection(spots), null, 2),
    [spots]
  );

  const schemaOrgString = useMemo(
    () => JSON.stringify(buildSchemaOrgGraph(spots), null, 2),
    [spots]
  );

  // Inject live Schema.org JSON-LD into document <head> for visiting browser & travel agents
  useEffect(() => {
    const scriptId = 'palawan-escape-jsonld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = schemaOrgString;
  }, [schemaOrgString]);

  const bookingVerifiedCount = useMemo(
    () => spots.filter((s) => s.verification.bookingVerified).length,
    [spots]
  );
  const accreditedCount = useMemo(
    () => spots.filter((s) => s.verification.registryKind !== 'Community-Curated Entry').length,
    [spots]
  );

  const filteredDirectory = useMemo(() => {
    switch (registryFilter) {
      case 'booking-verified':
        return spots.filter((s) => s.verification.bookingVerified);
      case 'stays':
        return spots.filter((s) => s.category === 'resort' || s.category === 'eco-lodge');
      case 'attractions':
        return spots.filter((s) => s.category === 'lagoon' || s.category === 'beach');
      default:
        return spots;
    }
  }, [spots, registryFilter]);

  const handleCopy = async () => {
    const payload = activeTab === 'geojson' ? geoJsonString : schemaOrgString;
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  return (
    <section id="agent-specs" className="no-print py-8 sm:py-11">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-white/12 bg-[#080E1C]/85 p-5 text-[#F8FAFC] backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)] sm:p-8">
          {/* Header Row */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-white/10 min-w-0">
            <div className="min-w-0">
              <div className={`${SECTION_LABEL} inline-flex items-center gap-1.5`}>
                <ShieldCheck size={14} strokeWidth={ICON_STROKE} className="shrink-0 text-[#7DD3FC]" />
                <span>Human &amp; Agent Booking Verification Registry</span>
              </div>
              <h2 className="mt-2 font-display text-2xl sm:text-[34px] font-extrabold tracking-tight leading-[1.1] [text-wrap:balance]">
                Legitimacy checks for travelers &amp;{' '}
                <span className="font-editorial italic font-medium text-amber-300">
                  autonomous agents.
                </span>
              </h2>
              <p className="mt-2.5 text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                Verify permits, DOT/LGU accreditation, official booking channels, and GPS provenance
                before you reserve. Every directory listing exports cleanly as Schema.org JSON-LD
                and RFC 7946 GeoJSON with zero proprietary keys.
              </p>
            </div>

            {/* Clean Segmented Tabs */}
            <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 bg-white/[0.04] p-1.5 rounded-xl border border-white/10 w-full sm:w-auto shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('registry')}
                className={`px-2.5 sm:px-4 py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap text-center truncate ${
                  activeTab === 'registry'
                    ? 'bg-white/20 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Registry
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('geojson')}
                className={`px-2.5 sm:px-4 py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap text-center truncate ${
                  activeTab === 'geojson'
                    ? 'bg-white/20 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                GeoJSON ({spots.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('jsonld')}
                className={`px-2.5 sm:px-4 py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap text-center truncate ${
                  activeTab === 'jsonld'
                    ? 'bg-white/20 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                JSON-LD
              </button>
            </div>
          </div>

          {/* Summary Audit Counters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-5 border-b border-white/10">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Booking Channels Verified
              </div>
              <div className="mt-1 font-display text-xl font-extrabold tabular-nums text-emerald-300">
                {bookingVerifiedCount} / {spots.length}
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                DOT / LGU / UNESCO Accredited
              </div>
              <div className="mt-1 font-display text-xl font-extrabold tabular-nums text-[#7DD3FC]">
                {accreditedCount} Listings
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Machine-Readable Graph
              </div>
              <div className="mt-1 font-display text-xl font-extrabold text-white">
                Schema.org + GeoJSON
              </div>
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'registry' ? (
            <div className="pt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 min-w-0">
              {/* Left 5 Cols: Regional Tourism & Ancestral Authorities */}
              <div className="lg:col-span-5 space-y-4 min-w-0">
                <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider">
                  Regional Oversight Authorities
                </h3>
                <div className="space-y-3">
                  {PALAWAN_HUBS.map((hub) => (
                    <div
                      key={hub.id}
                      className="flex min-w-0 items-start justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.035] p-3.5"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-display text-[13px] font-bold text-[#F8FAFC]">
                          {hub.name}
                        </div>
                        <div className="mt-0.5 truncate text-[11.5px] text-[#94A3B8]">{hub.subtitle}</div>
                        <div className="mt-2 font-mono-tech text-[11px] tabular-nums text-[#64748B]">
                          Center: {hub.center[0].toFixed(3)}°N, {hub.center[1].toFixed(3)}°E ·{' '}
                          {hub.bestMonths}
                        </div>
                      </div>
                      <a
                        href={hub.officialTourismUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/[0.12]"
                      >
                        <span>Registry</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right 7 Cols: Verified Businesses & Tourist Locations */}
              <div className="lg:col-span-7 space-y-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider">
                    Verified Directory ({filteredDirectory.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => downloadGeoJson(spots)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download .geojson</span>
                  </button>
                </div>

                {/* Filter buttons */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      ['booking-verified', 'Booking Ready'],
                      ['stays', 'Stays & Resorts'],
                      ['attractions', 'Tours & Nature'],
                      ['all', 'All Listings'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setRegistryFilter(id);
                        setRegistryVisible(4);
                      }}
                      className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                        registryFilter === id
                          ? 'bg-white/20 text-white'
                          : 'border border-white/10 bg-white/[0.04] text-[#94A3B8] hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {filteredDirectory.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-white/[0.035] p-6 text-xs text-[#94A3B8]">
                    No directory entries match this verification filter.
                  </div>
                ) : (
                  <div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {filteredDirectory.slice(0, registryVisible).map((entry) => (
                        <SpotCard
                          key={entry.id}
                          spot={entry}
                          currency={currency}
                          inTrip={false}
                          onToggleItinerary={() => {}}
                          onOpenDetail={() => {
                            if (onOpenDetail) {
                              onOpenDetail(entry);
                            } else {
                              onFocusSpot(entry.id);
                              document
                                .getElementById('palawan-map-container')
                                ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }
                          }}
                          onFocusSpot={(id) => {
                            onFocusSpot(id);
                            document
                              .getElementById('palawan-map-container')
                              ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }}
                          variant="registry"
                        />
                      ))}
                    </div>

                    {filteredDirectory.length > registryVisible && (
                      <div className="mt-3 flex flex-col items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setRegistryVisible((count) => count + 4)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 text-[11.5px] font-semibold text-[#F8FAFC] transition-colors hover:bg-white/[0.12]"
                        >
                          Show more verified listings
                        </button>
                        <span className="text-[10.5px] tabular-nums text-[#64748B]">
                          {Math.min(registryVisible, filteredDirectory.length)} of {filteredDirectory.length}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="pt-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-xs text-slate-300 font-mono-tech">
                  <Code2 className="w-4 h-4 text-amber-300" />
                  <span>
                    {activeTab === 'geojson'
                      ? 'RFC 7946 GeoJSON FeatureCollection · WGS84'
                      : 'Schema.org ItemList · Embedded in <head>'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {copied ? <BadgeCheck className="w-3.5 h-3.5 text-[#7DD3FC]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy JSON'}</span>
                  </button>

                  {activeTab === 'geojson' && (
                    <button
                      type="button"
                      onClick={() => downloadGeoJson(spots)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-b from-[#B91C1C] to-[#991B1B] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:from-[#DC2626] hover:to-[#B91C1C]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download .geojson</span>
                    </button>
                  )}
                </div>
              </div>

              <pre className="scroll-pane rounded-2xl bg-black/50 border border-white/10 p-4 text-[11px] font-mono-tech text-slate-200 whitespace-pre-wrap break-words max-w-full max-h-[360px] overflow-y-auto leading-relaxed">
                {activeTab === 'geojson' ? geoJsonString : schemaOrgString}
              </pre>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
