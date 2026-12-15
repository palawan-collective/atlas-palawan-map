import { describe, expect, it } from 'vitest';
import { PALAWAN_SPOTS } from '../../data/palawanData';
import { ItineraryItem, PalawanSpot, TripSettings } from '../../types/palawan';
import {
  buildGeoJsonFeatureCollection,
  buildIcsCalendar,
  buildOrderedSchedule,
  buildSchemaOrgGraph,
  escapeHtml,
  escapeIcsText,
  foldIcsLine,
  formatIcsDate,
  getTripLength,
  isRatingPublishable,
} from '../offlineExports';

const settings: TripSettings = {
  startDate: '2027-02-14',
  endDate: '2027-02-20',
  adults: 2,
  children: 0,
  rooms: 1,
  currency: 'USD',
};

const lagoon = PALAWAN_SPOTS.find((s) => s.category === 'lagoon') as PalawanSpot;
const stay = PALAWAN_SPOTS.find((s) => s.category === 'resort' || s.category === 'eco-lodge') as PalawanSpot;

const items: ItineraryItem[] = [
  { spotId: lagoon.id, day: 2, notes: 'Meet at 7am, bring cash' },
  { spotId: stay.id, day: 1, notes: 'Check in; ask for room 4' },
  { spotId: 'removed-spot', day: 1, notes: 'should be dropped' },
];

describe('schedule building', () => {
  it('orders by day and silently drops unknown spot ids', () => {
    const schedule = buildOrderedSchedule(items, PALAWAN_SPOTS);
    expect(schedule).toHaveLength(2);
    expect(schedule[0].item.day).toBe(1);
    expect(schedule.every((entry) => entry.spot)).toBe(true);
  });
});

describe('escapeHtml', () => {
  it('neutralises every HTML metacharacter', () => {
    expect(escapeHtml(`<img src=x onerror="alert('x')">&`)).toBe(
      '&lt;img src=x onerror=&quot;alert(&#039;x&#039;)&quot;&gt;&amp;'
    );
  });
});

describe('escapeIcsText', () => {
  it('escapes separators and newlines per RFC 5545', () => {
    expect(escapeIcsText('a,b;c\\d\ne')).toBe('a\\,b\\;c\\\\d\\ne');
    expect(escapeIcsText('windows\r\nnewline')).toBe('windows\\nnewline');
  });
});

describe('foldIcsLine', () => {
  it('leaves short lines alone', () => {
    const line = 'SUMMARY:Day 1: Big Lagoon';
    expect(foldIcsLine(line)).toBe(line);
  });

  it('folds long lines at 75 octets with a leading space', () => {
    const line = `DESCRIPTION:${'x'.repeat(300)}`;
    const folded = foldIcsLine(line);
    const physical = folded.split('\r\n');
    expect(physical.length).toBeGreaterThan(1);
    physical.forEach((part, index) => {
      const octets = new TextEncoder().encode(part).length;
      expect(octets).toBeLessThanOrEqual(75);
      if (index > 0) expect(part.startsWith(' ')).toBe(true);
    });
    // Unfolding restores the original content.
    expect(folded.replace(/\r\n /g, '')).toBe(line);
  });

  it('never splits a multi-byte character across lines', () => {
    const line = `SUMMARY:${'₱'.repeat(60)}`;
    const unfolded = foldIcsLine(line).replace(/\r\n /g, '');
    expect(unfolded).toBe(line);
    expect(unfolded).not.toContain('\uFFFD');
  });
});

describe('formatIcsDate / getTripLength', () => {
  it('formats date-only values with day offsets', () => {
    expect(formatIcsDate('2027-02-14', 0)).toBe('20270214');
    expect(formatIcsDate('2027-02-14', 6)).toBe('20270220');
    expect(formatIcsDate('2027-12-31', 1)).toBe('20280101');
  });

  it('counts inclusive trip days and clamps bad input', () => {
    expect(getTripLength(settings)).toBe(7);
    expect(getTripLength({ ...settings, endDate: settings.startDate })).toBe(1);
    expect(getTripLength({ ...settings, startDate: 'nope' })).toBeGreaterThan(0);
  });
});

describe('buildIcsCalendar', () => {
  const calendar = buildIcsCalendar(items, PALAWAN_SPOTS, settings);
  const lines = calendar.split('\r\n');
  const unfolded = calendar.replace(/\r\n /g, '').split('\r\n');

  it('produces a well-formed calendar envelope', () => {
    expect(unfolded[0]).toBe('BEGIN:VCALENDAR');
    expect(unfolded).toContain('VERSION:2.0');
    expect(unfolded.filter((l) => l === 'BEGIN:VEVENT')).toHaveLength(2);
    expect(unfolded.filter((l) => l === 'END:VEVENT')).toHaveLength(2);
    expect(calendar.endsWith('\r\n')).toBe(true);
    expect(calendar).not.toContain('\n\n');
  });

  it('escapes free-text fields instead of emitting raw punctuation', () => {
    const descriptions = unfolded.filter((l) => l.startsWith('DESCRIPTION:'));
    expect(descriptions).toHaveLength(2);
    const noteLine = descriptions.find((l) => l.includes('Meet'));
    expect(noteLine).toContain('Meet at 7am\\, bring cash');
    const stayNote = descriptions.find((l) => l.includes('Check in'));
    expect(stayNote).toContain('Check in\\; ask for room 4');
  });

  it('uses stable UIDs that do not depend on array position', () => {
    const reordered = buildIcsCalendar([...items].reverse(), PALAWAN_SPOTS, settings);
    const uids = (text: string) =>
      text
        .replace(/\r\n /g, '')
        .split('\r\n')
        .filter((l) => l.startsWith('UID:'))
        .sort();
    expect(uids(reordered)).toEqual(uids(calendar));
  });

  it('keeps every physical line within the 75-octet limit', () => {
    lines.filter(Boolean).forEach((line) => {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    });
  });

  it('gives accommodation a multi-day DTEND instead of a single day', () => {
    const nightStay = buildIcsCalendar(
      [
        { spotId: stay.id, day: 1, notes: '' },
        { spotId: stay.id, day: 2, notes: '' },
      ],
      PALAWAN_SPOTS,
      settings
    );
    const unfoldedNight = nightStay.replace(/\r\n /g, '').split('\r\n');
    // Start day 1 (14th) and end after the second night.
    expect(unfoldedNight).toContain('DTSTART;VALUE=DATE:20270214');
    expect(unfoldedNight).toContain('DTEND;VALUE=DATE:20270216');
  });
});

describe('machine-readable exports', () => {
  it('never publishes an unverified rating', () => {
    expect(isRatingPublishable(PALAWAN_SPOTS[0])).toBe(false);
    const graph = buildSchemaOrgGraph(PALAWAN_SPOTS);
    graph.itemListElement.forEach((entry) => {
      expect(entry.item).not.toHaveProperty('aggregateRating');
    });
    const geojson = buildGeoJsonFeatureCollection(PALAWAN_SPOTS);
    geojson.features.forEach((feature) => {
      expect(feature.properties).not.toHaveProperty('rating');
      expect(feature.properties).not.toHaveProperty('reviewCount');
    });
  });

  it('publishes the rating once a source is recorded and verified', () => {
    const verified: PalawanSpot = {
      ...PALAWAN_SPOTS[0],
      reviewCount: 120,
      verification: {
        ...PALAWAN_SPOTS[0].verification,
        ratingSource: 'Google Maps snapshot 2026-11',
        ratingsVerified: true,
      },
    };
    expect(isRatingPublishable(verified)).toBe(true);
    const graph = buildSchemaOrgGraph([verified]);
    expect(graph.itemListElement[0].item).toHaveProperty('aggregateRating');
  });

  it('emits RFC 7946 lon/lat order and valid geometry', () => {
    const geojson = buildGeoJsonFeatureCollection(PALAWAN_SPOTS);
    expect(geojson.type).toBe('FeatureCollection');
    expect(geojson.features).toHaveLength(PALAWAN_SPOTS.length);
    geojson.features.forEach((feature, index) => {
      const spot = PALAWAN_SPOTS[index];
      expect(feature.geometry.type).toBe('Point');
      expect(feature.geometry.coordinates).toEqual([spot.lng, spot.lat]);
      expect(Math.abs(feature.geometry.coordinates[0])).toBeLessThanOrEqual(180);
      expect(Math.abs(feature.geometry.coordinates[1])).toBeLessThanOrEqual(90);
    });
  });

  it('numbers Schema.org list items from 1 without gaps', () => {
    const graph = buildSchemaOrgGraph(PALAWAN_SPOTS);
    expect(graph.itemListElement.map((e) => e.position)).toEqual(
      PALAWAN_SPOTS.map((_, i) => i + 1)
    );
    expect(graph.numberOfItems).toBe(PALAWAN_SPOTS.length);
  });

  it('exports accreditation IDs, audit source links, and agent booking readiness', () => {
    const audited: PalawanSpot = {
      ...stay,
      verification: {
        ...stay.verification,
        registryKind: 'DOT-Accredited Stay',
        bookingVerified: true,
        permitOrAccreditationId: 'DOT-R4B-HTL-2026-019',
        verificationSourceUrl: 'https://tourism.gov.ph/accredited/019',
        verifiedBy: 'DOT MIMAROPA Directory',
      },
    };
    const geojson = buildGeoJsonFeatureCollection([audited]);
    expect(geojson.features[0].properties).toMatchObject({
      bookingReadyForAgents: true,
      permitOrAccreditationId: 'DOT-R4B-HTL-2026-019',
      verificationSourceUrl: 'https://tourism.gov.ph/accredited/019',
      verifiedBy: 'DOT MIMAROPA Directory',
    });

    const graph = buildSchemaOrgGraph([audited]);
    expect(graph.itemListElement[0].item).toMatchObject({
      identifier: {
        '@type': 'PropertyValue',
        propertyID: 'DOT-Accredited Stay',
        value: 'DOT-R4B-HTL-2026-019',
      },
      subjectOf: 'https://tourism.gov.ph/accredited/019',
    });
  });
});
