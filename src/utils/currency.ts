import { Currency } from '../types/palawan';

/**
 * Indicative PHP-per-USD rate used to display nightly rates in pesos.
 *
 * This is a presentation-only conversion for a guide — it is not a live FX
 * feed. Change it here and every surface (cards, modal, atlas, offline export)
 * updates together.
 */
export const USD_TO_PHP = 58;

const LOCALE = 'en-PH';

interface FormatRateOptions {
  /** Suffix shown after the amount, e.g. "nt" (per night) or "night". */
  suffix?: string;
  /** Short form ("₱3,480 / nt") vs long form ("₱3,480 / night"). */
  style?: 'short' | 'long';
}

/**
 * Formats a nightly USD rate into the active display currency.
 * Returns `null` for missing or invalid amounts so callers can fall back to
 * the free-text `feeNote`.
 */
export function formatRate(
  priceUsd: number | undefined,
  currency: Currency,
  options: FormatRateOptions = {}
): string | null {
  if (typeof priceUsd !== 'number' || !Number.isFinite(priceUsd) || priceUsd <= 0) {
    return null;
  }

  const { suffix, style = 'short' } = options;
  const amount = currency === 'PHP' ? priceUsd * USD_TO_PHP : priceUsd;
  const currencyCode = currency === 'PHP' ? 'PHP' : 'USD';

  const formatted = new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits: 0,
  }).format(amount);

  if (!suffix) return formatted;
  return style === 'long' ? `${formatted} / ${suffix}` : `${formatted} / ${suffix}`;
}

/** Convenience wrapper for the common "per night" case. */
export function formatNightlyRate(
  priceUsd: number | undefined,
  currency: Currency,
  style: 'short' | 'long' = 'short'
): string | null {
  return formatRate(priceUsd, currency, {
    suffix: style === 'short' ? 'nt' : 'night',
    style,
  });
}

/** Formats a plain count with thousands separators. */
export const formatCount = (value: number): string =>
  new Intl.NumberFormat(LOCALE).format(Number.isFinite(value) ? value : 0);
