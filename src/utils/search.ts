import { PalawanSpot } from '../types/palawan';

/** Matches `under 170`, `under $170`, `below 170`, `max 170`, `<=170`. */
const MAX_PRICE_PATTERN = /(?:\bunder|\bbelow|\bmax|\bup\s+to|<=)\s*\$?\s*(\d+)/i;

/** Matches `$120` / `120 usd` style minimums, used for "from 120". */
const MIN_PRICE_PATTERN = /(?:\bover|\babove|\bfrom|\bmin|>=)\s*\$?\s*(\d+)/i;

const normalise = (value: string): string => value.trim().toLowerCase();

const buildHaystack = (spot: PalawanSpot): string =>
  [
    spot.name,
    spot.hubName,
    spot.locationLabel,
    spot.category,
    spot.categoryLabel,
    spot.description,
    spot.bestTime,
    spot.duration ?? '',
    spot.accessMode ?? '',
    spot.feeNote,
    spot.verification.authority,
    spot.verification.registryKind,
    ...spot.highlights,
  ]
    .join(' ')
    .toLowerCase();

export interface ParsedQuery {
  maxPriceUsd: number | null;
  minPriceUsd: number | null;
  tokens: string[];
}

/**
 * Splits a free-text query into price constraints and keyword tokens.
 * Price constraints only apply to spots that have a `priceUsd`; free
 * attractions (no nightly rate) are never excluded by a price filter.
 */
export function parseQuery(rawQuery: string): ParsedQuery {
  let remaining = normalise(rawQuery);
  let maxPriceUsd: number | null = null;
  let minPriceUsd: number | null = null;

  const maxMatch = remaining.match(MAX_PRICE_PATTERN);
  if (maxMatch) {
    maxPriceUsd = Number(maxMatch[1]);
    remaining = remaining.replace(maxMatch[0], ' ').trim();
  }

  const minMatch = remaining.match(MIN_PRICE_PATTERN);
  if (minMatch) {
    minPriceUsd = Number(minMatch[1]);
    remaining = remaining.replace(minMatch[0], ' ').trim();
  }

  const tokens = remaining.split(/[\s,]+/).filter(Boolean);
  return { maxPriceUsd, minPriceUsd, tokens };
}

/**
 * Deterministic, dependency-free search over a spot's searchable fields.
 * An empty query matches everything.
 */
export function matchesDeterministicQuery(spot: PalawanSpot, rawQuery: string): boolean {
  const { maxPriceUsd, minPriceUsd, tokens } = parseQuery(rawQuery);

  if (maxPriceUsd !== null && typeof spot.priceUsd === 'number' && spot.priceUsd > maxPriceUsd) {
    return false;
  }
  if (minPriceUsd !== null && typeof spot.priceUsd === 'number' && spot.priceUsd < minPriceUsd) {
    return false;
  }

  if (tokens.length === 0) return true;

  const haystack = buildHaystack(spot);
  return tokens.every((token) => haystack.includes(token));
}
