import { ItineraryItem, PalawanSpot, TripSettings } from '../types/palawan';

const escapeHtml = (input: string): string =>
  input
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

export const buildOrderedSchedule = (items: ItineraryItem[], spots: PalawanSpot[]) => {
  const spotMap = new Map(spots.map((s) => [s.id, s]));
  return items
    .map((item) => ({
      item,
      spot: spotMap.get(item.spotId),
    }))
    .filter((entry): entry is { item: ItineraryItem; spot: PalawanSpot } => Boolean(entry.spot))
    .sort((a, b) => a.item.day - b.item.day);
};

export const downloadOfflineHtmlItinerary = (
  items: ItineraryItem[],
  spots: PalawanSpot[],
  settings: TripSettings
) => {
  const schedule = buildOrderedSchedule(items, spots);
  const groupedByDay = new Map<number, { item: ItineraryItem; spot: PalawanSpot }[]>();

  schedule.forEach((entry) => {
    const existing = groupedByDay.get(entry.item.day) || [];
    existing.push(entry);
    groupedByDay.set(entry.item.day, existing);
  });

  const dayNumbers = Array.from(groupedByDay.keys()).sort((a, b) => a - b);

  const daySectionsHtml = dayNumbers
    .map((day) => {
      const entries = groupedByDay.get(day) || [];
      const cardsHtml = entries
        .map(({ item, spot }) => {
          const bookingHtml = [
            spot.bookingLinks.officialUrl
              ? `<a href="${escapeHtml(spot.bookingLinks.officialUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(spot.bookingLinks.officialLabel || 'Official Site')}</a>`
              : '',
            spot.bookingLinks.bookingComUrl
              ? `<a href="${escapeHtml(spot.bookingLinks.bookingComUrl)}" target="_blank" rel="noopener noreferrer">Booking.com</a>`
              : '',
            spot.bookingLinks.agodaUrl
              ? `<a href="${escapeHtml(spot.bookingLinks.agodaUrl)}" target="_blank" rel="noopener noreferrer">Agoda</a>`
              : '',
            spot.bookingLinks.airbnbUrl
              ? `<a href="${escapeHtml(spot.bookingLinks.airbnbUrl)}" target="_blank" rel="noopener noreferrer">Airbnb</a>`
              : '',
            spot.socialLinks?.facebookUrl
              ? `<a href="${escapeHtml(spot.socialLinks.facebookUrl)}" target="_blank" rel="noopener noreferrer">Facebook</a>`
              : '',
            spot.socialLinks?.instagramUrl
              ? `<a href="${escapeHtml(spot.socialLinks.instagramUrl)}" target="_blank" rel="noopener noreferrer">Instagram</a>`
              : '',
            spot.socialLinks?.tiktokUrl
              ? `<a href="${escapeHtml(spot.socialLinks.tiktokUrl)}" target="_blank" rel="noopener noreferrer">TikTok</a>`
              : '',
          ]
            .filter(Boolean)
            .join(' ');

          const rateLine = spot.priceUsd
            ? settings.currency === 'PHP'
              ? `From ₱${Math.round(spot.priceUsd * 58).toLocaleString()}/night`
              : `From $${spot.priceUsd.toLocaleString()}/night`
            : spot.feeNote;

          return `
            <article class="card">
              <div class="meta">${escapeHtml(spot.hubName)} &middot; ${escapeHtml(spot.categoryLabel)} &middot; ${spot.rating.toFixed(1)} &#9733;</div>
              <h3>${escapeHtml(spot.name)}</h3>
              <p class="desc">${escapeHtml(spot.description)}</p>
              <div class="grid">
                <div><strong>GPS:</strong> <code>${spot.lat.toFixed(4)}° N, ${spot.lng.toFixed(4)}° E</code></div>
                <div><strong>Best Window:</strong> ${escapeHtml(spot.bestTime)}</div>
                <div><strong>Fees / Rate:</strong> ${escapeHtml(rateLine)}</div>
                <div><strong>Location:</strong> ${escapeHtml(spot.locationLabel)}</div>
              </div>
              ${item.notes ? `<div class="note"><strong>Traveler Note:</strong> ${escapeHtml(item.notes)}</div>` : ''}
              <div class="links">
                <a href="https://www.openstreetmap.org/?mlat=${spot.lat}&mlon=${spot.lng}#map=15/${spot.lat}/${spot.lng}" target="_blank" rel="noopener noreferrer">OpenStreetMap Pin</a>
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
        Dates: <strong>${escapeHtml(settings.startDate)}</strong> to <strong>${escapeHtml(settings.endDate)}</strong>
        &middot; Travelers: <strong>${settings.adults}</strong> ${settings.adults === 1 ? 'adult' : 'adults'}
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

const formatIcsDate = (dateStr: string, dayOffset: number): string => {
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

const escapeIcsText = (text: string): string =>
  text.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

export const downloadIcsCalendar = (
  items: ItineraryItem[],
  spots: PalawanSpot[],
  settings: TripSettings
) => {
  const schedule = buildOrderedSchedule(items, spots);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

  const events = schedule
    .map(({ item, spot }, idx) => {
      const eventDate = formatIcsDate(settings.startDate, Math.max(0, item.day - 1));
      const nextDate = formatIcsDate(settings.startDate, Math.max(1, item.day));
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
        .join('\\n');

      return [
        'BEGIN:VEVENT',
        `UID:palawan-escape-${spot.id}-${idx}@palawanescape.local`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${eventDate}`,
        `DTEND;VALUE=DATE:${nextDate}`,
        `SUMMARY:${escapeIcsText(`Day ${item.day}: ${spot.name} (${spot.hubName})`)}`,
        `LOCATION:${escapeIcsText(spot.locationLabel)}`,
        `GEO:${spot.lat.toFixed(6)};${spot.lng.toFixed(6)}`,
        `DESCRIPTION:${descParts}`,
        'END:VEVENT',
      ].join('\r\n');
    })
    .join('\r\n');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PALAWAN ESCAPE//Offline Itinerary//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    events,
    'END:VCALENDAR',
  ].join('\r\n');

  triggerDownload('palawan-escape-itinerary.ics', ics, 'text/calendar;charset=utf-8');
};

export const buildGeoJsonFeatureCollection = (spots: PalawanSpot[]) => ({
  type: 'FeatureCollection',
  features: spots.map((spot) => ({
    type: 'Feature',
    id: spot.id,
    geometry: {
      type: 'Point',
      coordinates: [spot.lng, spot.lat],
    },
    properties: {
      name: spot.name,
      hub: spot.hubName,
      category: spot.category,
      categoryLabel: spot.categoryLabel,
      location: spot.locationLabel,
      rating: spot.rating,
      reviewCount: spot.reviewCount,
      bestTime: spot.bestTime,
      feeNote: spot.feeNote,
      priceUsd: spot.priceUsd ?? null,
      officialUrl: spot.bookingLinks.officialUrl ?? null,
      bookingComUrl: spot.bookingLinks.bookingComUrl ?? null,
      agodaUrl: spot.bookingLinks.agodaUrl ?? null,
      airbnbUrl: spot.bookingLinks.airbnbUrl ?? null,
      socialLinks: spot.socialLinks ?? null,
      verification: spot.verification,
    },
  })),
});

export const buildSchemaOrgGraph = (spots: PalawanSpot[]) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'PALAWAN ESCAPE — Verified Palawan Beaches, Lagoons & Stays',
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
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: spot.rating,
        reviewCount: spot.reviewCount,
      },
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

