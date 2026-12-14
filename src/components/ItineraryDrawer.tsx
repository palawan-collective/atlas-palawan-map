import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  Download,
  FileCode,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useDialog } from '../hooks/useDialog';
import { ItineraryItem, PalawanSpot, TripSettings } from '../types/palawan';
import {
  buildOrderedSchedule,
  downloadIcsCalendar,
  downloadOfflineHtmlItinerary,
} from '../utils/offlineExports';

interface ItineraryDrawerProps {
  open: boolean;
  onClose: () => void;
  items: ItineraryItem[];
  spots: PalawanSpot[];
  tripSettings: TripSettings;
  onUpdateDay: (spotId: string, day: number) => void;
  onUpdateNotes: (spotId: string, notes: string) => void;
  onRemoveSpot: (spotId: string) => void;
  onLoadRecommended: () => void;
  onClearAll: () => void;
}

export const ItineraryDrawer: React.FC<ItineraryDrawerProps> = ({
  open,
  onClose,
  items,
  spots,
  tripSettings,
  onUpdateDay,
  onUpdateNotes,
  onRemoveSpot,
  onLoadRecommended,
  onClearAll,
}) => {
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const feedbackTimer = useRef<number | null>(null);
  const dialogRef = useDialog<HTMLDivElement>({ open, onClose });

  useEffect(
    () => () => {
      if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
    },
    []
  );

  if (!open) return null;

  const schedule = buildOrderedSchedule(items, spots);

  const notify = (msg: string) => {
    setFeedbackMsg(msg);
    if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
    feedbackTimer.current = window.setTimeout(() => setFeedbackMsg(null), 3200);
  };

  const handleDownloadHtml = () => {
    if (schedule.length === 0) return;
    downloadOfflineHtmlItinerary(items, spots, tripSettings);
    notify('Saved offline HTML itinerary (palawan-escape-itinerary.html).');
  };

  const handleDownloadIcs = () => {
    if (schedule.length === 0) return;
    downloadIcsCalendar(items, spots, tripSettings);
    notify('Saved calendar schedule (palawan-escape-itinerary.ics).');
  };

  const handlePrintPdf = () => {
    if (schedule.length === 0) return;
    window.print();
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end bg-[#040B16]/75 backdrop-blur-xs">
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="flex h-full w-full max-w-lg flex-col justify-between overflow-hidden border-l border-white/12 bg-[#090F1D]/95 text-[#F8FAFC] shadow-[0_20px_50px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Offline Palawan Itinerary Builder"
      >
        {/* Top Drawer Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] bg-[#080E1C]/85 px-5 py-4 backdrop-blur-xl">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              Offline Travel Itinerary
            </h2>
            <p className="text-xs text-[#94A3B8] mt-0.5 tabular-nums">
              {tripSettings.startDate} to {tripSettings.endDate} · {tripSettings.adults}{' '}
              {tripSettings.adults === 1 ? 'adult' : 'adults'} · {schedule.length} stops
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close itinerary drawer"
            className="w-9 h-9 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-[#CBD5E1] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Saved Stops List */}
        <div className="scroll-pane flex-1 overflow-y-auto overflow-x-hidden px-5 sm:px-6 py-5 space-y-4 min-w-0">
          {feedbackMsg && (
            <div className="rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5 text-xs font-medium text-[#CBD5E1]">
              {feedbackMsg}
            </div>
          )}

          {schedule.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/20 bg-white/[0.04] p-6 text-center">
              <p className="font-display text-sm font-bold text-[#F8FAFC]">
                Your offline itinerary is empty
              </p>
              <p className="text-xs text-[#94A3B8] mt-1.5 max-w-xs mx-auto leading-relaxed">
                Tap &ldquo;Save to Trip&rdquo; on any beach, hidden lagoon, or resort card—or load our
                curated 6-day route from Puerto Princesa to Coron.
              </p>
              <button
                type="button"
                onClick={onLoadRecommended}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-slate-950 text-xs font-bold transition-colors hover:bg-[#F1F5F9] cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Load 6-Day Classic Palawan Route</span>
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-200">
                  Organize Days &amp; Personal Notes
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onLoadRecommended}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#7DD3FC] hover:text-[#F8FAFC] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Classic Route</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClearAll}
                    className="text-xs font-medium text-slate-400 hover:text-rose-300 cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {schedule.map(({ item, spot }) => (
                <div
                  key={spot.id}
                  className="rounded-2xl border border-white/10 p-4 bg-white/[0.04] space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-medium text-[#94A3B8]">
                        {spot.hubName} · {spot.categoryLabel}
                      </div>
                      <h3 className="font-display text-sm font-bold text-[#F8FAFC] mt-0.5">
                        {spot.name}
                      </h3>
                      <div className="text-[11px] font-mono text-slate-400 tabular-nums mt-0.5">
                        {spot.lat.toFixed(4)}° N, {spot.lng.toFixed(4)}° E
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        aria-label={`Assign day for ${spot.name}`}
                        value={item.day}
                        onChange={(e) => onUpdateDay(spot.id, Number(e.target.value))}
                        className="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/10 text-xs font-semibold text-[#F8FAFC] [color-scheme:dark] focus:outline-none cursor-pointer"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((d) => (
                          <option key={d} value={d}>
                            Day {d}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => onRemoveSpot(spot.id)}
                        aria-label={`Remove ${spot.name} from itinerary`}
                        className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={item.notes}
                    onChange={(e) => onUpdateNotes(spot.id, e.target.value)}
                    placeholder="Add boat pickup time, booking ref, or packing note..."
                    className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-[#F8FAFC] placeholder:text-[#64748B] focus:border-white/30 focus:outline-none"
                  />
                </div>
              ))}
            </>
          )}
        </div>

        {/* Bottom Offline Export Action Deck */}
        <div className="space-y-3 border-t border-white/[0.08] bg-[#080E1C]/85 p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span className="font-semibold text-[#F8FAFC]">Offline Export Formats</span>
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
              <Download className="w-3 h-3" />
              Zero internet required
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              disabled={schedule.length === 0}
              onClick={handlePrintPdf}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/15 disabled:opacity-45 text-[#F8FAFC] text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>

            <button
              type="button"
              disabled={schedule.length === 0}
              onClick={handleDownloadHtml}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white hover:bg-[#F1F5F9] disabled:opacity-45 text-slate-950 text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Offline HTML</span>
            </button>

            <button
              type="button"
              disabled={schedule.length === 0}
              onClick={handleDownloadIcs}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] disabled:opacity-45 text-[#F8FAFC] border border-white/15 text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5 text-[#7DD3FC]" />
              <span>Calendar (.ics)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
