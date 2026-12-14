import React from 'react';
import { ItineraryItem, PalawanSpot, TripSettings } from '../types/palawan';
import { buildOrderedSchedule } from '../utils/offlineExports';

interface PrintableItineraryProps {
  items: ItineraryItem[];
  spots: PalawanSpot[];
  tripSettings: TripSettings;
}

export const PrintableItinerary: React.FC<PrintableItineraryProps> = ({
  items,
  spots,
  tripSettings,
}) => {
  const schedule = buildOrderedSchedule(items, spots);
  const grouped = new Map<number, { item: ItineraryItem; spot: PalawanSpot }[]>();
  schedule.forEach((entry) => {
    const arr = grouped.get(entry.item.day) || [];
    arr.push(entry);
    grouped.set(entry.item.day, arr);
  });

  const days = Array.from(grouped.keys()).sort((a, b) => a - b);

  return (
    <div className="hidden print-only p-4 text-slate-900">
      <header className="border-b-2 border-slate-900 pb-4 mb-6">
        <div className="text-xs font-bold uppercase tracking-wider text-[#FF6B00]">
          PALAWAN ESCAPE — OFFLINE TRAVEL ITINERARY
        </div>
        <h1 className="text-2xl font-extrabold mt-1">
          Puerto Princesa · Port Barton · El Nido · Coron
        </h1>
        <p className="text-xs text-slate-600 mt-1 tabular-nums">
          Dates: {tripSettings.startDate} to {tripSettings.endDate} · Travelers: {tripSettings.adults}{' '}
          {tripSettings.adults === 1 ? 'adult' : 'adults'} · Total Stops: {schedule.length}
        </p>
      </header>

      {days.map((day) => {
        const entries = grouped.get(day) || [];
        return (
          <section key={day} className="mb-6">
            <h2 className="text-base font-bold border-b border-slate-300 pb-1 mb-3">
              Day {day}
            </h2>
            <div className="space-y-3">
              {entries.map(({ item, spot }) => (
                <div
                  key={spot.id}
                  className="border border-slate-200 rounded-xl p-3 break-inside-avoid"
                >
                  <div className="flex justify-between items-baseline gap-4">
                    <strong className="text-sm">{spot.name}</strong>
                    <span className="text-xs text-slate-500">
                      {spot.hubName} · {spot.categoryLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 mt-1">{spot.description}</p>
                  <div className="mt-2 text-[11px] text-slate-600 grid grid-cols-2 gap-1 font-mono">
                    <span>
                      GPS: {spot.lat.toFixed(4)}° N, {spot.lng.toFixed(4)}° E
                    </span>
                    <span>Best Time: {spot.bestTime}</span>
                    <span>Fee/Rate: {spot.feeNote}</span>
                    {spot.bookingLinks.officialUrl && (
                      <span className="truncate">Ref: {spot.bookingLinks.officialUrl}</span>
                    )}
                  </div>
                  {item.notes && (
                    <div className="mt-1.5 text-xs text-slate-800 bg-slate-100 px-2 py-1 rounded">
                      Note: {item.notes}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
};
