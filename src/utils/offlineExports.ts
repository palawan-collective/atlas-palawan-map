import { ItineraryItem, PalawanSpot, TripSettings } from '../types/palawan';
import { formatRate } from './currency';

/* -------------------------------------------------------------------------- */
/* Shared helpers                                                             */
/* -------------------------------------------------------------------------- */

export const escapeHtml = (input: string): string =>
  String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

const triggerDownload = (filename: string, content: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const DEFAULT_TRIP_DAYS = 6;

/**
 * Days between the trip start and end dates (inclusive), clamped to a sane
 * range. Falls back to `DEFAULT_TRIP_DAYS` when the dates are missing/invalid.
 */
export function getTripLength(settings: TripSettings): number {
  const start = new Date(`${settings.startDate}T00:00:00`);
  const end = new Date(`${settings.endDate}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return DEFAULT_TRIP_DAYS;
  const days = Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
  return Math.min(60, Math.max(1, days));
}

export interface ScheduledEntry {
  item: ItineraryItem;
  spot: PalawanSpot;
}

/** Joins itinerary items to spots, dropping unknown ids, ordered by day. */
export const buildOrderedSchedule = (items: ItineraryItem[], spots: PalawanSpot[]): ScheduledEntry[] => {
  const spotMap = new Map(spots.map((s) => [s.id, s]));
  return items
    .map((item) => ({ item, spot: spotMap.get(item.spotId) }))
    .filter((entry): entry is ScheduledEntry => Boolean(entry.spot))
    .sort((a, b) => a.item.day - b.item.day || a.spot.name.localeCompare(b.spot.name));
};

const groupByDay = (schedule: ScheduledEntry[]): Map<number, ScheduledEntry[]> => {
  const grouped = new Map<number, ScheduledEntry[]>();
  schedule.forEach((entry) => {
    grouped.set(entry.item.day, [...(grouped.get(entry.item.day) ?? []), entry]);
  });
  return grouped;
};

/* -------------------------------------------------------------------------- */
/* Offline HTML                                                               */
/* -------------------------------------------------------------------------- */

export const downloadOfflineHtmlItinerary = (
  items: ItineraryItem[],
  spots: PalawanSpot[],
  settings: TripSettings
) => {
  const schedule = buildOrderedSchedule(items, spots);
  const groupedByDay = groupByDay(schedule);
  const dayNumbers = Array.from(groupedByDay.keys()).sort((a, b) => a - b);

  const daySectionsHtml = dayNumbers
    .map((day) => {
      const entries = groupedByDay.get(day) ?? [];
      const cardsHtml = entries
        .map(({ item, spot }) => {
          const bookingHtml = [
            [spot.bookingLinks.officialUrl, spot.bookingLinks.officialLabel || 'Official Site'],
            [spot.bookingLinks.bookingComUrl, 'Booking.com'],
            [spot.bookingLinks.agodaUrl, 'Agoda'],
            [spot.bookingLinks.airbnbUrl, 'Airbnb'],
            [spot.socialLinks?.facebookUrl, 'Facebook'],
            [spot.socialLinks?.instagramUrl, 'Instagram'],
            [spot.socialLinks?.tiktokUrl, 'TikTok'],
          ]
            .filter(([url]) => Boolean(url))
            .map(
              ([url, label]) =>
                `<a href="${escapeHtml(String(url))}" target="_blank" rel="noopener noreferrer">${escapeHtml(
                  String(label)
                )}</a>`
            )
            .join(' ');

          const rateLine =
            formatRate(spot.priceUsd, settings.currency, { suffix: 'night', style: 'long' }) ??
            spot.feeNote;

          return `
            <article class="card">
              <div class="meta">${escapeHtml(spot.hubName)} &middot; ${escapeHtml(
                spot.categoryLabel
              )}</div>
              <h3>${escapeHtml(spot.name)}</h3>
              <p class="desc">${escapeHtml(spot.description)}</p>
              <div class="grid">
                <div><strong>GPS:</strong> <code>${spot.lat.toFixed(4)}° N, ${spot.lng.toFixed(
                  4
                )}° E</code></div>
                <div><strong>Best Window:</strong> ${escapeHtml(spot.bestTime)}</div>
                <div><strong>Fees / Rate:</strong> ${escapeHtml(rateLine)}</div>
                <div><strong>Location:</strong> ${escapeHtml(spot.locationLabel)}</div>
              </div>
              ${
                item.notes
                  ? `<div class="note"><strong>Traveler Note:</strong> ${escapeHtml(item.notes)}</div>`
                  : ''
              }
              <div class="links">
                <a href="https://www.openstreetmap.org/?mlat=${spot.lat}&mlon=${
                  spot.lng
                }#map=15/${spot.lat}/${spot.lng}" target="_blank" rel="noopener noreferrer">OpenStreetMap Pin</a>
                ${bookingHtml}
              </div>
            </article>
          `;
        })
        .join('\n');

      return `
        <section class="day-group">
          <h2>Day ${day}</h2>
          ${cardsHtml}
        </section>
      `;
    })
    .join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PALAWAN ESCAPE — Offline Travel Itinerary</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f6f7f8; color: #0f172a; line-height: 1.5; padding: 24px 16px; }
    .container { max-width: 860px; margin: 0 auto; }
    .header { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 20px; padding: 24px; margin-bottom: 20px; }
    .brand { font-size: 13px; font-weight: 800; letter-spacing: 0.04em; color: #ff6b00; text-transform: uppercase; }
    h1 { margin: 6px 0 8px; font-size: 26px; }
    .summary { font-size: 14px; color: #475569; margin: 0; }
    .tips { background: #fff7ed; border: 1px solid #fed7aa; border-radius: 14px; padding: 14px 16px; margin-top: 14px; font-size: 13px; color: #7c2d12; }
    .day-group { margin-top: 24px; }
    .day-group h2 { font-size: 18px; margin: 0 0 12px; padding-bottom: 6px; border-bottom: 2px solid #0f172a; }
    .card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 18px; margin-bottom: 12px; }
    .meta { font-size: 12px; color: #64748b; font-weight: 600; }
    .card h3 { margin: 4px 0 8px; font-size: 18px; }
    .desc { margin: 0 0 12px; font-size: 14px; color: #334155; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 8px; font-size: 13px; color: #334155; background: #f8fafc; padding: 10px 12px; border-radius: 10px; }
    .note { margin-top: 10px; font-size: 13px; background: #f0f9ff; border: 1px solid #bae6fd; padding: 8px 12px; border-radius: 10px; color: #0c4a6e; }
    .links { margin-top: 12px; display: flex; flex-wrap: wrap; gap: 8px; }
    .links a { display: inline-block; padding: 6px 12px; border-radius: 999px; background: #f1f5f9; color: #0f172a; text-decoration: none; font-size: 12px; font-weight: 600; }
    .links a:hover { background: #e2e8f0; }
    @media print { body { background: #fff; padding: 0; } .card { break-inside: avoid; } }
  </style>
</head>
<body>
  <main class="container">
    <header class="header">
      <div class="brand">PALAWAN ESCAPE &middot; OFFLINE TRAVEL PACK</div>
      <h1>Puerto Princesa &rarr; Port Barton &rarr; El Nido &rarr; Coron</h1>
      <p class="summary">
        Dates: <strong>${escapeHtml(settings.startDate)}</strong> to <strong>${escapeHtml(
          settings.endDate
        )}</strong>
        &middot; Travelers: <strong>${settings.adults}</strong> ${
          settings.adults === 1 ? 'adult' : 'adults'
        }
        &middot; Saved Stops: <strong>${schedule.length}</strong>
      </p>
      <div class="tips">
        <strong>Offline Field Notes:</strong> Carry small PHP bills for municipal Eco-Tourism Development Fees (ETDF) in El Nido (₱400) and Tagbanua fees in Coron (₱200–₱300). Book El Nido &harr; Coron fast ferries in advance during Dec–May peak months.
      </div>
    </header>
    ${daySectionsHtml}
  </main>
</body>
</html>`;

  triggerDownload('palawan-escape-itinerary.html', html, 'text/html;charset=utf-8');
};

/* -------------------------------------------------------------------------- */
/* iCalendar (RFC 5545)                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Escapes a text value for an iCalendar property: backslash, semicolon, comma
 * and newlines must be escaped (RFC 5545 §3.3.11).
 */
export const escapeIcsText = (text: string): string =>
  String(text ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');

/**
 * Folds a content line at 75 octets, continuing with a single leading space
 * (RFC 5545 §3.1). Multi-byte characters are never split across lines.
 */
export function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;

  const chunks: string[] = [];
  let current = '';
  let currentBytes = 0;
  // Continuation lines start with a space, so they hold 74 octets of content.
  const limit = () => (chunks.length === 0 ? 75 : 74);

  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (currentBytes + bytes > limit()) {
      chunks.push(current);
      current = '';
      currentBytes = 0;
    }
    current += char;
    currentBytes += bytes;
  }
  if (current) chunks.push(current);

  return chunks.map((chunk, index) => (index === 0 ? chunk : ` ${chunk}`)).join('\r\n');
}

/** Formats a `YYYY-MM-DD` date offset by whole days as an iCalendar DATE value. */
export const formatIcsDate = (dateStr: string, dayOffset: number): string => {
  const base = new Date(`${dateStr}T09:00:00`);
  if (Number.isNaN(base.getTime())) {
    const fallback = new Date();
    fallback.setDate(fallback.getDate() + dayOffset);
    return fallback.toISOString().slice(0, 10).replace(/-/g, '');
  }
  base.setDate(base.getDate() + dayOffset);
  const year = base.getFullYear();
  const month = String(base.getMonth() + 1).padStart(2, '0');
  const day = String(base.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
};

export const buildIcsCalendar = (
  items: ItineraryItem[],
  spots: PalawanSpot[],
  settings: TripSettings
): string => {
  const schedule = buildOrderedSchedule(items, spots);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const tripLength = getTripLength(settings);

  // Repeated days for the same stay are merged into one multi-day event so a
  // four-night booking is not exported as four separate one-day events.
  const occurrenceCounts = new Map<string, number>();
  schedule.forEach(({ spot }) => {
    occurrenceCounts.set(spot.id, (occurrenceCounts.get(spot.id) ?? 0) + 1);
  });

  const events = schedule
    .map(({ item, spot }) => {
      const startDayOffset = Math.min(Math.max(0, item.day - 1), tripLength - 1);
      const isStay = spot.category === 'resort' || spot.category === 'eco-lodge';
      const nights = isStay ? Math.max(1, occurrenceCounts.get(spot.id) ?? 1) : 1;
      const endDayOffset = Math.min(startDayOffset + nights, tripLength);
      const eventDate = formatIcsDate(settings.startDate, startDayOffset);
      const nextDate = formatIcsDate(settings.startDate, endDayOffset);

      const descParts = [
        `${spot.categoryLabel} in ${spot.hubName}`,
        spot.description,
        `Best time: ${spot.bestTime}`,
        `Fee/Rate: ${spot.feeNote}`,
        `GPS: ${spot.lat.toFixed(4)}, ${spot.lng.toFixed(4)}`,
        spot.bookingLinks.officialUrl ? `Booking/Info: ${spot.bookingLinks.officialUrl}` : '',
        item.notes ? `Notes: ${item.notes}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const lines = [
        'BEGIN:VEVENT',
        `UID:palawan-escape-${spot.id}@palawanescape.app`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${eventDate}`,
        `DTEND;VALUE=DATE:${nextDate}`,
        `SUMMARY:${escapeIcsText(`Day ${item.day}: ${spot.name} (${spot.hubName})`)}`,
        `LOCATION:${escapeIcsText(spot.locationLabel)}`,
        `GEO:${spot.lat.toFixed(6)};${spot.lng.toFixed(6)}`,
        `DESCRIPTION:${escapeIcsText(descParts)}`,
        'END:VEVENT',
      ];

      return lines.map(foldIcsLine).join('\r\n');
    })
    .join('\r\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PALAWAN ESCAPE//Offline Itinerary//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    events,
    'END:VCALENDAR',
  ];

  return lines.filter(Boolean).join('\r\n') + '\r\n';
};

export const downloadIcsCalendar = (
  items: ItineraryItem[],
  spots: PalawanSpot[],
  settings: TripSettings
) => {
  triggerDownload(
    'palawan-escape-itinerary.ics',
    buildIcsCalendar(items, spots, settings),
    'text/calendar;charset=utf-8'
  );
};

/* -------------------------------------------------------------------------- */
/* GeoJSON + Schema.org                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Ratings are only exported when their source has actually been verified.
 * Editorial scores stay in the UI but never leak into machine-readable data.
 */
export const isRatingPublishable = (spot: PalawanSpot): boolean =>
  spot.verification.ratingsVerified === true &&
  Boolean(spot.verification.ratingSource) &&
  spot.reviewCount > 0;

export const buildGeoJsonFeatureCollection = (spots: PalawanSpot[]) => ({
  type: 'FeatureCollection' as const,
  features: spots.map((spot) => ({
    type: 'Feature' as const,
    id: spot.id,
    geometry: {
      type: 'Point' as const,
      coordinates: [spot.lng, spot.lat],
    },
    properties: {
      name: spot.name,
      hub: spot.hubName,
      category: spot.category,
      categoryLabel: spot.categoryLabel,
      location: spot.locationLabel,
      ...(isRatingPublishable(spot)
        ? { rating: spot.rating, reviewCount: spot.reviewCount, ratingSource: spot.verification.ratingSource }
        : {}),
      bestTime: spot.bestTime,
      feeNote: spot.feeNote,
      priceUsd: spot.priceUsd ?? null,
      officialUrl: spot.bookingLinks.officialUrl ?? null,
      bookingComUrl: spot.bookingLinks.bookingComUrl ?? null,
      agodaUrl: spot.bookingLinks.agodaUrl ?? null,
      airbnbUrl: spot.bookingLinks.airbnbUrl ?? null,
      socialLinks: spot.socialLinks ?? null,
      bookingReadyForAgents: spot.verification.bookingVerified,
      permitOrAccreditationId: spot.verification.permitOrAccreditationId ?? null,
      verificationSourceUrl: spot.verification.verificationSourceUrl ?? null,
      verifiedBy: spot.verification.verifiedBy ?? null,
      verification: spot.verification,
    },
  })),
});

export const buildSchemaOrgGraph = (spots: PalawanSpot[]) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'PALAWAN ESCAPE — Verified Palawan Directory, Lagoons & Stays',
  numberOfItems: spots.length,
  itemListElement: spots.map((spot, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    item: {
      '@type':
        spot.category === 'resort' || spot.category === 'eco-lodge'
          ? 'LodgingBusiness'
          : 'TouristAttraction',
      name: spot.name,
      description: spot.description,
      url:
        spot.bookingLinks.officialUrl ||
        `https://www.openstreetmap.org/?mlat=${spot.lat}&mlon=${spot.lng}`,
      ...(spot.verification.permitOrAccreditationId
        ? {
            identifier: {
              '@type': 'PropertyValue',
              propertyID: spot.verification.registryKind,
              value: spot.verification.permitOrAccreditationId,
            },
          }
        : {}),
      ...(spot.verification.verificationSourceUrl
        ? { subjectOf: spot.verification.verificationSourceUrl }
        : {}),
      sameAs: [
        spot.bookingLinks.bookingComUrl,
        spot.bookingLinks.agodaUrl,
        spot.bookingLinks.airbnbUrl,
        spot.socialLinks?.facebookUrl,
        spot.socialLinks?.instagramUrl,
        spot.socialLinks?.tiktokUrl,
      ].filter(Boolean),
      address: {
        '@type': 'PostalAddress',
        addressLocality: spot.hubName,
        addressRegion: 'Palawan',
        addressCountry: 'PH',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: spot.lat,
        longitude: spot.lng,
      },
      ...(isRatingPublishable(spot)
        ? {
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: spot.rating,
              reviewCount: spot.reviewCount,
            },
          }
        : {}),
    },
  })),
});

export const downloadGeoJson = (spots: PalawanSpot[]) => {
  const geojson = buildGeoJsonFeatureCollection(spots);
  triggerDownload(
    'palawan-escape-verified-places.geojson',
    JSON.stringify(geojson, null, 2),
    'application/geo+json;charset=utf-8'
  );
};
