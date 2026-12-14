import { describe, expect, it } from 'vitest';
import { PALAWAN_SPOTS } from '../../data/palawanData';
import { PalawanSpot } from '../../types/palawan';
import { formatNightlyRate } from '../currency';
import { matchesDeterministicQuery, parseQuery } from '../search';

const spot = (overrides: Partial<PalawanSpot>): PalawanSpot => ({
  ...PALAWAN_SPOTS[0],
  ...overrides,
});

describe('parseQuery', () => {
  it('extracts a maximum price and leaves the keyword tokens', () => {
    expect(parseQuery('under 170 resort')).toEqual({
      maxPriceUsd: 170,
      minPriceUsd: null,
      tokens: ['resort'],
    });
  });

  it('supports the dollar sign and several phrasings', () => {
    expect(parseQuery('under $170').maxPriceUsd).toBe(170);
    expect(parseQuery('below 200').maxPriceUsd).toBe(200);
    expect(parseQuery('max 90').maxPriceUsd).toBe(90);
    expect(parseQuery('from 100').minPriceUsd).toBe(100);
  });

  it('treats a plain number as a keyword, not a price', () => {
    expect(parseQuery('170').maxPriceUsd).toBeNull();
    expect(parseQuery('170').tokens).toEqual(['170']);
  });
});

describe('matchesDeterministicQuery', () => {
  const cheapStay = spot({ name: 'Cheap Stay', priceUsd: 80, categoryLabel: 'Eco-Lodge' });
  const priceyStay = spot({ name: 'Pricey Stay', priceUsd: 400, categoryLabel: 'Island Resort' });
  const freeAttraction = spot({ name: 'Free Beach', categoryLabel: 'Beach', priceUsd: undefined });

  it('matches everything for an empty query', () => {
    expect(matchesDeterministicQuery(cheapStay, '')).toBe(true);
    expect(matchesDeterministicQuery(cheapStay, '   ')).toBe(true);
  });

  it('does not treat free attractions as "too expensive"', () => {
    expect(matchesDeterministicQuery(freeAttraction, 'under 50')).toBe(true);
  });

  it('filters paid stays by price', () => {
    expect(matchesDeterministicQuery(cheapStay, 'under 170')).toBe(true);
    expect(matchesDeterministicQuery(priceyStay, 'under 170')).toBe(false);
    expect(matchesDeterministicQuery(priceyStay, 'from 300')).toBe(true);
  });

  it('requires every keyword token to match', () => {
    expect(matchesDeterministicQuery(priceyStay, 'pricey island')).toBe(true);
    expect(matchesDeterministicQuery(priceyStay, 'pricey walrus')).toBe(false);
  });

  it('combines a price cap with keywords', () => {
    expect(matchesDeterministicQuery(cheapStay, 'under 170 eco')).toBe(true);
    expect(matchesDeterministicQuery(priceyStay, 'under 170 resort')).toBe(false);
  });

  it('is case-insensitive', () => {
    expect(matchesDeterministicQuery(priceyStay, 'PRICEY')).toBe(true);
  });
});

describe('formatNightlyRate', () => {
  it('formats USD and PHP from one rate constant', () => {
    expect(formatNightlyRate(180, 'USD')).toBe('$180 / nt');
    expect(formatNightlyRate(180, 'PHP')).toContain('10,440');
    expect(formatNightlyRate(180, 'PHP', 'long')).toMatch(/\/ night$/);
  });

  it('returns null so callers can fall back to fee notes', () => {
    expect(formatNightlyRate(undefined, 'USD')).toBeNull();
    expect(formatNightlyRate(0, 'USD')).toBeNull();
    expect(formatNightlyRate(Number.NaN, 'USD')).toBeNull();
  });
});
