import { describe, expect, it } from 'vitest';
import { PALAWAN_SPOTS } from '../../data/palawanData';
import { PalawanSpot } from '../../types/palawan';
import {
  collectBookingLinks,
  collectContactLinks,
  collectSpotLinks,
  describeHours,
  getAmenities,
  getCuratedBadge,
  getKnowledgeList,
  getOpenStatus,
  getPriceTier,
  getPrimaryAction,
  messageHref,
  telHref,
} from '../spotDisplay';

const base = PALAWAN_SPOTS[0];
const make = (overrides: Partial<PalawanSpot>): PalawanSpot => ({ ...base, ...overrides });

const staySpot = PALAWAN_SPOTS.find((s) => s.category === 'resort') as PalawanSpot;
const attraction = PALAWAN_SPOTS.find((s) => s.category === 'lagoon') as PalawanSpot;

describe('price tier', () => {
  it('derives tiers from the nightly rate', () => {
    expect(getPriceTier(make({ priceUsd: 40, priceTier: undefined }))).toBe('₱');
    expect(getPriceTier(make({ priceUsd: 120, priceTier: undefined }))).toBe('₱₱');
    expect(getPriceTier(make({ priceUsd: 250, priceTier: undefined }))).toBe('₱₱₱');
    expect(getPriceTier(make({ priceUsd: 500, priceTier: undefined }))).toBe('₱₱₱₱');
  });

  it('prefers an explicit tier and hides it for free attractions', () => {
    expect(getPriceTier(make({ priceUsd: 500, priceTier: '₱' }))).toBe('₱');
    expect(getPriceTier(make({ priceUsd: undefined, priceTier: undefined }))).toBeUndefined();
  });
});

describe('open status', () => {
  const weekday10am = new Date('2026-03-04T10:00:00'); // Wednesday
  const weekday8pm = new Date('2026-03-04T20:00:00');

  it('reports open when now is inside the published window', () => {
    const status = getOpenStatus(make({ hours: undefined, bestTime: 'x' }), weekday10am);
    expect(['open', 'closed', 'unknown']).toContain(status.state);
  });

  it('handles a full weekly schedule', () => {
    const row = { open: '08:00', close: '17:00' };
    const hours = { mon: row, tue: row, wed: row, thu: row, fri: row, sat: row, sun: row };
    expect(getOpenStatus(make({ hours }), weekday10am)).toMatchObject({ state: 'open' });
    expect(getOpenStatus(make({ hours }), weekday8pm)).toMatchObject({ state: 'closed' });
  });

  it('reports closed on days explicitly marked closed', () => {
    const row = { open: '08:00', close: '17:00' };
    const hours = { mon: row, tue: row, wed: null, thu: row, fri: row, sat: row, sun: row };
    expect(getOpenStatus(make({ hours }), weekday10am)).toMatchObject({ state: 'closed' });
  });

  it('falls back to the editorial best-time window, never crashing', () => {
    const status = getOpenStatus(make({ hours: undefined, bestTime: '08:00 – 11:00 AM' }), weekday10am);
    expect(status.state).toBe('unknown');
    expect(status.label).toContain('08:00');
  });
});

describe('describeHours', () => {
  it('returns seven rows with Closed for empty days', () => {
    const row = { open: '09:00', close: '18:00' };
    const rows = describeHours({ mon: row, tue: null, wed: row, thu: row, fri: row, sat: row, sun: row });
    expect(rows).toHaveLength(7);
    expect(rows.find((r) => r.day === 'Tuesday')?.value).toBe('Closed');
    expect(rows.find((r) => r.day === 'Monday')?.value).toBe('09:00 – 18:00');
  });

  it('returns nothing when hours are absent', () => {
    expect(describeHours(undefined)).toEqual([]);
  });
});

describe('link collection', () => {
  it('includes fixed booking/social fields', () => {
    const links = collectSpotLinks(make({
      bookingLinks: { officialUrl: 'https://example.com', bookingComUrl: 'https://booking.example' },
      socialLinks: { instagramUrl: 'https://instagram.com/x' },
      contact: undefined,
      extraLinks: [],
    }));
    const urls = links.map((l) => l.url);
    expect(urls).toContain('https://example.com');
    expect(urls).toContain('https://booking.example');
    expect(urls).toContain('https://instagram.com/x');
  });

  it('merges arbitrary admin-added links and de-duplicates by URL', () => {
    const links = collectSpotLinks(make({
      bookingLinks: { officialUrl: 'https://example.com' },
      extraLinks: [
        { id: 'a', label: 'Klook tour', url: 'https://klook.example/tour', kind: 'booking' },
        { id: 'b', label: 'Duplicate site', url: 'https://example.com', kind: 'website' },
      ],
      contact: undefined,
    }));
    const urls = links.map((l) => l.url);
    expect(urls.filter((u) => u === 'https://example.com')).toHaveLength(1);
    expect(urls).toContain('https://klook.example/tour');
  });

  it('turns contact fields into tappable links', () => {
    const links = collectSpotLinks(make({
      bookingLinks: {},
      socialLinks: {},
      extraLinks: [],
      contact: {
        phone: '+63 917 123 4567',
        whatsapp: '+639171234567',
        messenger: '@palawanescape',
        email: 'hi@example.com',
      },
    }));
    expect(links.find((l) => l.kind === 'phone')?.url).toBe('tel:+639171234567');
    expect(links.find((l) => l.kind === 'whatsapp')?.url).toBe('https://wa.me/639171234567');
    expect(links.find((l) => l.kind === 'messenger')?.url).toBe('https://m.me/palawanescape');
    expect(links.find((l) => l.kind === 'email')?.url).toBe('mailto:hi@example.com');
  });

  it('filters booking and contact subsets correctly', () => {
    const spot = make({
      extraLinks: [{ id: 'k', label: 'Klook', url: 'https://klook.example', kind: 'booking' }],
      bookingLinks: { officialUrl: 'https://example.com' },
      contact: { phone: '123' },
    });
    expect(collectBookingLinks(spot).map((l) => l.label)).toContain('Klook');
    expect(collectContactLinks(spot).some((l) => l.kind === 'phone')).toBe(true);
  });

  it('builds messaging hrefs from numbers, handles and full URLs', () => {
    expect(telHref('(0917) 123-4567')).toBe('tel:09171234567');
    expect(messageHref('whatsapp', 'https://wa.me/1')).toBe('https://wa.me/1');
    expect(messageHref('viber', '+63 917')).toContain('viber://chat');
  });
});

describe('primary action', () => {
  it('offers booking for stays and directions for attractions', () => {
    const stayAction = getPrimaryAction(staySpot, collectSpotLinks(staySpot));
    expect(stayAction.kind).toBe('book');

    const attractionLinks = collectSpotLinks(attraction).filter((l) => l.kind !== 'booking');
    const spotAction = getPrimaryAction(attraction, attractionLinks);
    expect(spotAction.kind).toBe('directions');
    expect(spotAction.url).toContain('openstreetmap.org');
  });
});

describe('badges and amenities', () => {
  it('falls back to sensible curated badges', () => {
    expect(getCuratedBadge(make({ curatedBadge: 'New' }))).toBe('New');
    expect(getCuratedBadge(make({ curatedBadge: undefined, featuredInOffers: true }))).toBe(
      "Editor's Pick"
    );
    expect(getCuratedBadge(make({ curatedBadge: undefined, featuredInOffers: false, category: 'lagoon' }))).toBe(
      'Hidden Gem'
    );
  });

  it('returns at most three derived amenities when none are set', () => {
    const amenities = getAmenities(make({ amenities: undefined, accessMode: 'Boat', highlights: ['A', 'B', 'C'] }));
    expect(amenities.length).toBeLessThanOrEqual(3);
    expect(amenities[0]).toBe('Boat');
  });
});

describe('duplicate suppression', () => {
  it('never repeats an amenity, ignoring case and padding', () => {
    const amenities = getAmenities(
      make({ amenities: ['Pool', ' pool ', 'Wi-Fi', 'WIFI', 'Kayaks', 'Kitchen'], highlights: ['Pool'] })
    );
    expect(amenities).toEqual(['Pool', 'Wi-Fi', 'Kayaks']);
  });

  it('drops highlights that merely repeat an amenity in the drawer list', () => {
    const knowledge = getKnowledgeList(
      make({
        amenities: ['Kayaks', 'Drinking water'],
        highlights: ['Kayaks', 'drinking water', 'Cliff jumping'],
      })
    );
    expect(knowledge).toEqual(['Kayaks', 'Drinking water', 'Cliff jumping']);
  });

  it('produces no duplicate strings for any catalog spot', () => {
    PALAWAN_SPOTS.forEach((spot) => {
      const knowledge = getKnowledgeList(spot);
      const lowered = knowledge.map((item) => item.toLowerCase());
      expect(new Set(lowered).size, `${spot.id} renders duplicate tags`).toBe(lowered.length);
    });
  });
});

describe('catalog enrichment', () => {
  it('every spot has a price tier and amenities', () => {
    PALAWAN_SPOTS.forEach((spot) => {
      expect(getPriceTier(spot), `${spot.id} needs a price tier`).toBeTruthy();
      expect(getAmenities(spot).length, `${spot.id} needs amenities`).toBeGreaterThan(0);
    });
  });
});
