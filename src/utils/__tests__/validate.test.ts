import { describe, expect, it } from 'vitest';
import { PALAWAN_SPOTS, PALAWAN_HUBS } from '../../data/palawanData';
import { sanitizeItinerary, sanitizeSpot, sanitizeSpotList, sanitizeTripSettings } from '../validate';

const sample = PALAWAN_SPOTS[0];

describe('sanitizeSpot', () => {
  it('accepts a well-formed bundled spot unchanged in the important fields', () => {
    const result = sanitizeSpot(sample);
    expect(result).not.toBeNull();
    expect(result?.id).toBe(sample.id);
    expect(result?.lat).toBe(sample.lat);
    expect(result?.lng).toBe(sample.lng);
    expect(result?.hub).toBe(sample.hub);
  });

  it('rejects records without an id, name or usable coordinates', () => {
    expect(sanitizeSpot(null)).toBeNull();
    expect(sanitizeSpot({})).toBeNull();
    expect(sanitizeSpot({ ...sample, id: '' })).toBeNull();
    expect(sanitizeSpot({ ...sample, name: '   ' })).toBeNull();
    expect(sanitizeSpot({ ...sample, lat: Number.NaN })).toBeNull();
    expect(sanitizeSpot({ ...sample, lng: 'lots' })).toBeNull();
  });

  it('rejects coordinates outside the Palawan bounding box', () => {
    expect(sanitizeSpot({ ...sample, lat: 51.5, lng: -0.12 })).toBeNull();
    expect(sanitizeSpot({ ...sample, lat: 9.97, lng: 180 })).toBeNull();
  });

  it('repairs out-of-range or missing numbers instead of throwing', () => {
    const result = sanitizeSpot({ ...sample, rating: 42, reviewCount: -5, recommendedDay: 0 });
    expect(result?.rating).toBe(5);
    expect(result?.reviewCount).toBe(0);
    expect(result?.recommendedDay).toBe(1);
  });

  it('drops unsafe links but keeps https ones', () => {
    const result = sanitizeSpot({
      ...sample,
      bookingLinks: {
        officialUrl: 'javascript:alert(1)',
        bookingComUrl: 'https://www.booking.com/hotel/ph/example.html',
      },
      socialLinks: { facebookUrl: 'data:text/html;base64,PHNjcmlwdD4=' },
    });
    expect(result?.bookingLinks.officialUrl).toBeUndefined();
    expect(result?.bookingLinks.bookingComUrl).toBe(
      'https://www.booking.com/hotel/ph/example.html'
    );
    expect(result?.socialLinks?.facebookUrl).toBeUndefined();
  });

  it('never leaves verification flags truthy without a rating source', () => {
    const result = sanitizeSpot({
      ...sample,
      verification: { ...sample.verification, ratingsVerified: true, ratingSource: undefined },
    });
    expect(result?.verification.ratingsVerified).toBe(false);
  });

  it('falls back to a community-curated registry kind', () => {
    const result = sanitizeSpot({
      ...sample,
      verification: { ...sample.verification, registryKind: 'Made Up Registry' },
    });
    expect(result?.verification.registryKind).toBe('Community-Curated Entry');
  });
});

describe('sanitizeSpotList', () => {
  it('distinguishes "nothing saved" from "saved nothing"', () => {
    expect(sanitizeSpotList(undefined)).toBeNull();
    expect(sanitizeSpotList('nope')).toBeNull();
    expect(sanitizeSpotList([])).toEqual({ spots: [], dropped: 0 });
  });

  it('drops invalid rows, duplicate ids and reports the count', () => {
    // One valid row is kept; two duplicates and one malformed row are dropped.
    const result = sanitizeSpotList([sample, { ...sample }, { id: 'broken' }, sample]);
    expect(result?.dropped).toBe(3);
    expect(result?.spots).toHaveLength(1);
  });
});

describe('sanitizeTripSettings', () => {
  it('keeps valid values and clamps counts', () => {
    const result = sanitizeTripSettings({
      startDate: '2027-02-14',
      endDate: '2027-02-20',
      adults: 99,
      children: -2,
      rooms: 0,
      currency: 'PHP',
    });
    expect(result).toMatchObject({
      startDate: '2027-02-14',
      endDate: '2027-02-20',
      adults: 6,
      children: 0,
      rooms: 1,
      currency: 'PHP',
    });
  });

  it('ignores malformed dates and unknown currencies', () => {
    const result = sanitizeTripSettings({ startDate: '14/02/2027', currency: 'EUR' });
    expect(result?.startDate).toBeUndefined();
    expect(result?.currency).toBeUndefined();
  });

  it('keeps the end date after the start date', () => {
    const result = sanitizeTripSettings({ startDate: '2027-02-20', endDate: '2027-02-14' });
    expect(result?.endDate).toBe('2027-02-20');
  });
});

describe('sanitizeItinerary', () => {
  const known = new Set(PALAWAN_SPOTS.map((s) => s.id));

  it('drops unknown spots, duplicates and clamps days', () => {
    const result = sanitizeItinerary(
      [
        { spotId: 'en-big-lagoon', day: 3, notes: 'early' },
        { spotId: 'en-big-lagoon', day: 4, notes: 'dupe' },
        { spotId: 'does-not-exist', day: 1, notes: '' },
        { spotId: 'cr-kayangan-lake', day: 99, notes: 'x'.repeat(900) },
      ],
      known
    );
    expect(result).toHaveLength(2);
    expect(result?.[0]).toMatchObject({ spotId: 'en-big-lagoon', day: 3 });
    expect(result?.[1].day).toBe(30);
    expect(result?.[1].notes).toHaveLength(500);
  });

  it('returns null when the stored value is not an array', () => {
    expect(sanitizeItinerary({ nope: true }, known)).toBeNull();
  });
});

describe('bundled catalog integrity', () => {
  it('has unique ids and valid coordinates for every spot', () => {
    const ids = PALAWAN_SPOTS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    PALAWAN_SPOTS.forEach((spot) => {
      expect(sanitizeSpot(spot), `spot ${spot.id} should validate`).not.toBeNull();
    });
  });

  it('only references hubs that exist', () => {
    const hubIds = new Set(PALAWAN_HUBS.map((h) => h.id));
    PALAWAN_SPOTS.forEach((spot) => expect(hubIds.has(spot.hub)).toBe(true));
  });

  it('marks editorial ratings as unverified', () => {
    PALAWAN_SPOTS.forEach((spot) => {
      expect(spot.verification.ratingSource).toBeTruthy();
      expect(spot.verification.ratingsVerified).toBe(false);
    });
  });
});
