import React, { useEffect, useMemo, useState } from 'react';
import { Check, Code2, Copy, Download, ExternalLink, ShieldCheck } from 'lucide-react';
import { PALAWAN_HUBS } from '../data/palawanData';
import { Currency, PalawanSpot } from '../types/palawan';
import { formatNightlyRate } from '../utils/currency';
import {
  buildGeoJsonFeatureCollection,
  buildSchemaOrgGraph,
  downloadGeoJson,
} from '../utils/offlineExports';
import { SpotActionLinks } from './SpotActionLinks';

interface AgentRegistryPanelProps {
  spots: PalawanSpot[];
  onFocusSpot: (spotId: string) => void;
  currency: Currency;
}

type InspectorTab = 'registry' | 'geojson' | 'jsonld';

export const AgentRegistryPanel: React.FC<AgentRegistryPanelProps> = ({
  spots,
  onFocusSpot,
  currency,
}) => {
  const [activeTab, setActiveTab] = useState<InspectorTab>('registry');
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

  const stayBusinesses = useMemo(
    () => spots.filter((s) => s.category === 'resort' || s.category === 'eco-lodge'),
    [spots]
  );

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
    <section id="agent-specs" className="no-print py-10 sm:py-14">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0D1F38] text-white rounded-[28px] sm:rounded-[32px] p-5 sm:p-10 border border-white/12 spatial-hero-depth overflow-hidden">
          {/* Header Row */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/10 min-w-0">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 text-xs font-mono-tech text-emerald-400">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Human &amp; Agent Interoperability Layer</span>
              </div>
              <h2 className="mt-2 font-display text-2xl sm:text-[34px] font-extrabold tracking-tight leading-[1.1] [text-wrap:balance]">
                Transparent provenance &amp;{' '}
                <span className="font-editorial italic font-medium text-amber-300">
                  machine-readable
                </span>{' '}
                provenance.
              </h2>
              <p className="mt-2.5 text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                Every place in this atlas carries a provenance record: the authority it was
                checked against, where its coordinates came from, and when it was last reviewed.
                The full catalog is exposed as Schema.org JSON-LD and RFC 7946 GeoJSON. Ratings
                are only published as structured data when their source is recorded.
              </p>
            </div>

            {/* Clean Segmented Tabs */}
            <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 bg-[#132B4D] p-1.5 rounded-2xl sm:rounded-full border border-white/10 w-full sm:w-auto shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('registry')}
                className={`px-2.5 sm:px-4 py-2 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap text-center truncate ${
                  activeTab === 'registry'
                    ? 'bg-[#0D9488] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Registry
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('geojson')}
                className={`px-2.5 sm:px-4 py-2 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap text-center truncate ${
                  activeTab === 'geojson'
                    ? 'bg-[#0D9488] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                GeoJSON ({spots.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('jsonld')}
                className={`px-2.5 sm:px-4 py-2 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap text-center truncate ${
                  activeTab === 'jsonld'
                    ? 'bg-[#0D9488] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                JSON-LD
              </button>
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'registry' ? (
            <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 min-w-0">
              {/* Left 5 Cols: Regional Tourism & Ancestral Authorities */}
              <div className="lg:col-span-5 space-y-4 min-w-0">
                <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider">
                  Regional Oversight Authorities
                </h3>
                <div className="space-y-3">
                  {PALAWAN_HUBS.map((hub) => (
                    <div
                      key={hub.id}
                      className="rounded-2xl bg-[#132B4D]/80 border border-white/10 p-4 flex items-start justify-between gap-3 min-w-0"
                    >
                      <div className="min-w-0">
                        <div className="font-display text-sm font-bold text-white truncate">
                          {hub.name}
                        </div>
                        <div className="text-xs text-slate-300 mt-0.5 truncate">{hub.subtitle}</div>
                        <div className="font-mono-tech text-[11px] text-slate-300 mt-2 tabular-nums">
                          Center: {hub.center[0].toFixed(3)}°N, {hub.center[1].toFixed(3)}°E ·{' '}
                          {hub.bestMonths}
                        </div>
                      </div>
                      <a
                        href={hub.officialTourismUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors shrink-0"
                      >
                        <span>Registry</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right 7 Cols: Verified Hospitality Businesses */}
              <div className="lg:col-span-7 space-y-4 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider">
                    Verified Accommodations ({stayBusinesses.length})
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

                {stayBusinesses.length === 0 ? (
                  <div className="rounded-2xl bg-[#132B4D]/80 border border-white/10 p-6 text-xs text-slate-300">
                    No accommodations in the current filter—switch category to Resorts, Eco-Lodges,
                    or All Types to inspect verified hospitality records.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {stayBusinesses.map((stay) => (
                      <div
                        key={stay.id}
                        className="rounded-2xl bg-[#132B4D]/75 border border-white/10 p-4 flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                            <span>{stay.hubName}</span>
                            <span className="text-emerald-400 font-medium">
                              {stay.verification.registryKind}
                            </span>
                          </div>
                          <div className="font-display text-sm font-bold text-white mt-1">
                            {stay.name}
                          </div>
                          <div className="text-[11px] text-slate-300 mt-1">
                            {stay.verification.authority}
                          </div>
                        </div>

                        <div className="pt-2.5 border-t border-white/10 space-y-2.5 text-[11px]">
                          <SpotActionLinks
                            bookingLinks={stay.bookingLinks}
                            socialLinks={stay.socialLinks}
                            variant="dark"
                          />
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                onFocusSpot(stay.id);
                                const el = document.getElementById('palawan-map-container');
                                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                              }}
                              className="font-semibold text-emerald-300 hover:underline cursor-pointer"
                            >
                              Locate Pin on Map
                            </button>
                            <span className="text-slate-400 tabular-nums">
                              {formatNightlyRate(stay.priceUsd, currency) ?? stay.feeNote}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy JSON'}</span>
                  </button>

                  {activeTab === 'geojson' && (
                    <button
                      type="button"
                      onClick={() => downloadGeoJson(spots)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FF5A1F] hover:bg-[#E04810] text-white text-xs font-semibold transition-colors cursor-pointer"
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
