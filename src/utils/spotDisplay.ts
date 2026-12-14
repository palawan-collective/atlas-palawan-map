import { CuratedBadge, OpeningHours, PalawanSpot, PriceTier, SpotLink } from '../types/palawan';

/* -------------------------------------------------------------------------- */
/* Price                                                                      */
/* -------------------------------------------------------------------------- */

const TIER_ORDER: PriceTier[] = ['₱', '₱₱', '₱₱₱', '₱₱₱₱'];

/**
 * Derives a ₱-tier from a nightly USD rate when the admin has not set one.
 * Free attractions get no tier at all.
 */
export function getPriceTier(spot: PalawanSpot): PriceTier | undefined {
  if (spot.priceTier) return spot.priceTier;
  const price = spot.priceUsd;
  if (typeof price !== 'number' || price <= 0) return undefined;
  if (price < 60) return TIER_ORDER[0];
  if (price < 150) return TIER_ORDER[1];
  if (price < 300) return TIER_ORDER[2];
  return TIER_ORDER[3];
}

/* -------------------------------------------------------------------------- */
/* Opening hours & live status                                                */
/* -------------------------------------------------------------------------- */

export type OpenStatus =
  | { state: 'open'; label: string }
  | { state: 'closed'; label: string }
  | { state: 'unknown'; label: string };

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

const toMinutes = (value: string): number | null => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
};

const formatClock = (minutes: number): string => {
  const hours24 = Math.floor(minutes / 60) % 24;
  const mins = minutes % 60;
  const suffix = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(mins).padStart(2, '0')} ${suffix}`;
};

/**
 * Resolves whether a spot is open right now from its weekly `hours`.
 * Returns `unknown` when the spot has no hours and no `bestTime` fallback.
 */
export function getOpenStatus(spot: PalawanSpot, now: Date = new Date()): OpenStatus {
  const hours: OpeningHours | undefined = spot.hours;
  const todayKey = DAY_KEYS[now.getDay()];
  const today = hours?.[todayKey];

  if (hours && today) {
    const openAt = toMinutes(today.open);
    const closeAt = toMinutes(today.close);
    if (openAt !== null && closeAt !== null) {
      const current = now.getHours() * 60 + now.getMinutes();
      const isOpen = current >= openAt && current <= closeAt;
      return {
        state: isOpen ? 'open' : 'closed',
        label: `${isOpen ? 'Open now' : 'Closed'} · ${formatClock(openAt)} – ${formatClock(closeAt)}`,
      };
    }
  }

  if (hours && hours[todayKey] === null) {
    return { state: 'closed', label: 'Closed today' };
  }

  // No structured hours: fall back to the editorial best-time window.
  if (spot.bestTime) {
    return { state: 'unknown', label: `Best time ${spot.bestTime}` };
  }

  return { state: 'unknown', label: 'Hours not listed' };
}

/** Human summary of a spot's hours for the drawer. */
export function describeHours(hours?: OpeningHours): { day: string; value: string }[] {
  if (!hours) return [];
  const labels: Record<(typeof DAY_KEYS)[number], string> = {
    mon: 'Monday',
    tue: 'Tuesday',
    wed: 'Wednesday',
    thu: 'Thursday',
    fri: 'Friday',
    sat: 'Saturday',
    sun: 'Sunday',
  };
  return (Object.keys(labels) as (typeof DAY_KEYS)[number][]).map((key) => {
    const slot = hours[key];
    return {
      day: labels[key],
      value: slot ? `${slot.open} – ${slot.close}` : 'Closed',
    };
  });
}

/* -------------------------------------------------------------------------- */
/* Flexible links                                                             */
/* -------------------------------------------------------------------------- */

const slug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const telHref = (phone: string): string => {
  const digits = phone.replace(/[^\d+]/g, '');
  return `tel:${digits}`;
};

/**
 * Normalises a WhatsApp/Viber/Messenger value into a usable link. Accepts a
 * full URL, a phone number or a bare handle.
 */
export const messageHref = (kind: 'whatsapp' | 'viber' | 'messenger', value: string): string => {
  const trimmed = value.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (kind === 'whatsapp') {
    const digits = trimmed.replace(/\D/g, '');
    return `https://wa.me/${digits}`;
  }
  if (kind === 'viber') {
    return `viber://chat?number=${encodeURIComponent(trimmed.replace(/[^\d+]/g, ''))}`;
  }
  return `https://m.me/${slug(trimmed.replace(/^@/, ''))}`;
};

/**
 * Collects every link a spot exposes into one list: the fixed
 * booking/social fields (legacy) plus any flexible `extraLinks`, contact
 * numbers and messaging handles. Deduplicated by URL.
 */
export function collectSpotLinks(spot: PalawanSpot): SpotLink[] {
  const links: SpotLink[] = [];
  const seen = new Set<string>();

  const push = (link: SpotLink) => {
    if (!link.url || seen.has(link.url)) return;
    seen.add(link.url);
    links.push(link);
  };

  const { bookingLinks, socialLinks, contact } = spot;

  if (bookingLinks.officialUrl) {
    push({
      id: 'official',
      label: bookingLinks.officialLabel || 'Website',
      url: bookingLinks.officialUrl,
      kind: 'website',
    });
  }
  if (bookingLinks.bookingComUrl) {
    push({ id: 'booking', label: 'Booking.com', url: bookingLinks.bookingComUrl, kind: 'booking' });
  }
  if (bookingLinks.agodaUrl) {
    push({ id: 'agoda', label: 'Agoda', url: bookingLinks.agodaUrl, kind: 'booking' });
  }
  if (bookingLinks.airbnbUrl) {
    push({ id: 'airbnb', label: 'Airbnb', url: bookingLinks.airbnbUrl, kind: 'booking' });
  }
  if (socialLinks?.facebookUrl) {
    push({ id: 'facebook', label: 'Facebook', url: socialLinks.facebookUrl, kind: 'facebook' });
  }
  if (socialLinks?.instagramUrl) {
    push({ id: 'instagram', label: 'Instagram', url: socialLinks.instagramUrl, kind: 'instagram' });
  }
  if (socialLinks?.tiktokUrl) {
    push({ id: 'tiktok', label: 'TikTok', url: socialLinks.tiktokUrl, kind: 'tiktok' });
  }
  if (socialLinks?.youtubeUrl) {
    push({ id: 'youtube', label: 'YouTube', url: socialLinks.youtubeUrl, kind: 'youtube' });
  }

  if (contact?.phone) push({ id: 'phone', label: 'Call', url: telHref(contact.phone), kind: 'phone' });
  if (contact?.whatsapp) {
    push({
      id: 'whatsapp',
      label: 'WhatsApp',
      url: messageHref('whatsapp', contact.whatsapp),
      kind: 'whatsapp',
    });
  }
  if (contact?.viber) {
    push({ id: 'viber', label: 'Viber', url: messageHref('viber', contact.viber), kind: 'viber' });
  }
  if (contact?.messenger) {
    push({
      id: 'messenger',
      label: 'Messenger',
      url: messageHref('messenger', contact.messenger),
      kind: 'messenger',
    });
  }
  if (contact?.email) {
    push({ id: 'email', label: 'Email', url: `mailto:${contact.email}`, kind: 'email' });
  }

  (spot.extraLinks ?? []).forEach((link) =>
    push({ ...link, id: link.id || `extra-${slug(link.label)}` })
  );

  return links;
}

/** Links suitable for the compact icon bar (contact + social + website). */
export const collectContactLinks = (spot: PalawanSpot): SpotLink[] =>
  collectSpotLinks(spot).filter((link) =>
    ['website', 'facebook', 'instagram', 'tiktok', 'youtube', 'whatsapp', 'viber', 'messenger', 'phone', 'email'].includes(
      link.kind
    )
  );

/** Booking/OTA links shown in the drawer's booking section. */
export const collectBookingLinks = (spot: PalawanSpot): SpotLink[] =>
  collectSpotLinks(spot).filter((link) => link.kind === 'booking');

export const isStay = (spot: PalawanSpot): boolean =>
  spot.category === 'resort' || spot.category === 'eco-lodge';

/**
 * Primary CTA: stays and tours book, natural attractions get directions.
 * Returns a link config the card/drawer can render directly.
 */
export function getPrimaryAction(spot: PalawanSpot, links: SpotLink[]): {
  label: string;
  url: string;
  kind: 'directions' | 'book';
  external: boolean;
} {
  // Any booking platform link wins — stays book rooms, tours book boats.
  const bookable =
    links.find((l) => l.kind === 'booking') ??
    (isStay(spot) ? links.find((l) => l.kind === 'website') : undefined);
  if (bookable) {
    return {
      label: isStay(spot) ? 'Book now' : 'Book Tour / Boat',
      url: bookable.url,
      kind: 'book',
      external: true,
    };
  }
  return {
    label: 'Directions',
    url: `https://www.openstreetmap.org/?mlat=${spot.lat}&mlon=${spot.lng}#map=15/${spot.lat}/${spot.lng}`,
    kind: 'directions',
    external: true,
  };
}

/* -------------------------------------------------------------------------- */
/* Badges & amenities                                                         */
/* -------------------------------------------------------------------------- */

export function getCuratedBadge(spot: PalawanSpot): CuratedBadge {
  if (spot.curatedBadge) return spot.curatedBadge;
  if (spot.featuredInOffers) return "Editor's Pick";
  if (spot.category === 'lagoon') return 'Hidden Gem';
  return 'Local Favourite';
}

const dedupe = (values: (string | undefined)[]): string[] => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    const label = value?.trim();
    if (!label) continue;
    // Compare on letters/digits only so "Wi-Fi", "wifi" and "Wi Fi" collapse.
    const key = label.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(label);
  }
  return out;
};

/**
 * Amenities for the card's stat chips. Always de-duplicated, and falls back to
 * access mode + highlights only when the record has no explicit amenities.
 */
export const getAmenities = (spot: PalawanSpot): string[] => {
  const source = spot.amenities?.length
    ? spot.amenities
    : dedupe([spot.accessMode, ...spot.highlights.slice(0, 2)]);
  return dedupe(source).slice(0, 3);
};

/**
 * The drawer's "Good to know" list: amenities first, then any highlights that
 * add new information. Never renders the same string twice.
 */
export const getKnowledgeList = (spot: PalawanSpot): string[] =>
  dedupe([...(spot.amenities ?? []), ...spot.highlights]).slice(0, 8);

/** Amenities exactly as authored (no fallback), de-duplicated. */
export const getDeclaredAmenities = (spot: PalawanSpot): string[] =>
  dedupe(spot.amenities ?? []);
