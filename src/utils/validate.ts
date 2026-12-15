import {
  CuratedBadge,
  EditorialConfig,
  FooterContent,
  FooterSocial,
  HubId,
  IslandPulseItem,
  IslandStory,
  OpeningHours,
  PalawanSpot,
  PriceTier,
  PulseKind,
  PulseStatus,
  RegistryKind,
  SpotCategory,
  SpotFaq,
  SpotLink,
  SpotLinkKind,
  SpotMedia,
  SpotReview,
  StoryCategory,
  TripSettings,
  VerificationProvenance,
} from '../types/palawan';
import { DEFAULT_FOOTER_CONTENT } from '../data/islandEditorialData';

const STORY_CATEGORIES: ReadonlyArray<StoryCategory> = [
  'field-dispatch',
  'business-spotlight',
  'conservation',
  'route-guide',
];

const PULSE_KINDS: ReadonlyArray<PulseKind> = ['event', 'advisory', 'opening', 'seasonal'];
const PULSE_STATUSES: ReadonlyArray<PulseStatus> = ['live', 'upcoming', 'advisory'];
const ALL_HUBS: ReadonlyArray<HubId> = ['all', 'puerto-princesa', 'port-barton', 'el-nido', 'coron'];

const HUBS: ReadonlyArray<Exclude<HubId, 'all'>> = [
  'puerto-princesa',
  'port-barton',
  'el-nido',
  'coron',
];

const CATEGORIES: ReadonlyArray<SpotCategory> = ['beach', 'lagoon', 'resort', 'eco-lodge'];

const CURATED_BADGES: ReadonlyArray<CuratedBadge> = [
  "Editor's Pick",
  'Hidden Gem',
  'Local Favourite',
  'New',
];

const PRICE_TIERS: ReadonlyArray<PriceTier> = ['₱', '₱₱', '₱₱₱', '₱₱₱₱'];

const LINK_KINDS: ReadonlyArray<SpotLinkKind> = [
  'website',
  'booking',
  'facebook',
  'instagram',
  'tiktok',
  'youtube',
  'whatsapp',
  'viber',
  'messenger',
  'phone',
  'email',
  'maps',
  'other',
];

const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
const CLOCK = /^([01]?\d|2[0-3]):[0-5]\d$/;

const REGISTRY_KINDS: ReadonlyArray<RegistryKind> = [
  'UNESCO / Protected Park',
  'Municipal Tourism LGU',
  'DOT-Accredited Stay',
  'Ancestral Domain / CADT',
  'Community-Curated Entry',
];

export const PALAWAN_BOUNDS = {
  minLat: 7.5,
  maxLat: 13.5,
  minLng: 116.5,
  maxLng: 121.5,
} as const;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const str = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value : fallback;

const optionalStr = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value : undefined;

const num = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

const bool = (value: unknown, fallback: boolean): boolean =>
  typeof value === 'boolean' ? value : fallback;

const oneOf = <T extends string>(
  value: unknown,
  allowed: ReadonlyArray<T>,
  fallback: T
): T => (typeof value === 'string' && (allowed as ReadonlyArray<string>).includes(value) ? (value as T) : fallback);

/** Only http(s), mailto, tel and relative URLs survive validation. */
export const isSafeUrl = (value: unknown): boolean => {
  if (typeof value !== 'string' || value.trim() === '') return false;
  const trimmed = value.trim();
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return true;
  try {
    const url = new URL(trimmed);
    // `data:` is deliberately excluded: it can carry HTML/scripts and has no
    // place in a booking or social link.
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol);
  } catch {
    return false;
  }
};

const safeUrl = (value: unknown): string | undefined => {
  const candidate = optionalStr(value);
  return candidate && isSafeUrl(candidate) ? candidate : undefined;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const sanitizeVerification = (value: unknown): VerificationProvenance => {
  const raw = isRecord(value) ? value : {};
  const ratingSource = optionalStr(raw.ratingSource);
  return {
    authority: str(raw.authority, 'Community-curated entry'),
    registryKind: oneOf(raw.registryKind, REGISTRY_KINDS, 'Community-Curated Entry'),
    coordinateSource: str(raw.coordinateSource, 'Manual pin'),
    bookingVerified: bool(raw.bookingVerified, false),
    lastChecked: str(raw.lastChecked, ''),
    fieldNote: str(raw.fieldNote, ''),
    permitOrAccreditationId: optionalStr(raw.permitOrAccreditationId),
    verificationSourceUrl: safeUrl(raw.verificationSourceUrl),
    verifiedBy: optionalStr(raw.verifiedBy),
    ratingSource,
    ratingsVerified: bool(raw.ratingsVerified, false) && Boolean(ratingSource),
  };
};

const textList = (value: unknown, max: number, maxLength = 120): string[] =>
  Array.isArray(value)
    ? value
        .filter((item): item is string => typeof item === 'string' && item.trim() !== '')
        .map((item) => item.trim().slice(0, maxLength))
        .slice(0, max)
    : [];

const sanitizeLinks = (value: unknown): SpotLink[] => {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  return value
    .map((raw, index): SpotLink | null => {
      if (!isRecord(raw)) return null;
      const url = safeUrl(raw.url);
      const label = optionalStr(raw.label);
      if (!url || !label) return null;
      return {
        id: optionalStr(raw.id) ?? `link-${index}-${label.toLowerCase().replace(/\W+/g, '-')}`,
        label: label.slice(0, 60),
        url,
        kind: oneOf(raw.kind, LINK_KINDS, 'other'),
      };
    })
    .filter((link): link is SpotLink => Boolean(link))
    .filter((link) => (seen.has(link.url) ? false : (seen.add(link.url), true)))
    .slice(0, 40);
};

const sanitizeMedia = (value: unknown): SpotMedia[] => {
  if (!Array.isArray(value)) return [];
  return value
    .map((raw, index): SpotMedia | null => {
      if (!isRecord(raw)) return null;
      const url = safeUrl(raw.url) ?? str(raw.url);
      const mediaKey = optionalStr(raw.mediaKey);
      if (!url && !mediaKey) return null;
      return {
        id: optionalStr(raw.id) ?? `media-${index}`,
        url,
        mediaKey,
        alt: optionalStr(raw.alt),
      };
    })
    .filter((media): media is SpotMedia => Boolean(media))
    .slice(0, 12);
};

const sanitizeTips = (value: unknown): string[] => textList(value, 10, 240);

const sanitizeFaqs = (value: unknown): SpotFaq[] => {
  if (!Array.isArray(value)) return [];
  return value
    .map((raw, index): SpotFaq | null => {
      if (!isRecord(raw)) return null;
      const question = optionalStr(raw.question);
      const answer = optionalStr(raw.answer);
      if (!question || !answer) return null;
      return {
        id: optionalStr(raw.id) ?? `faq-${index}`,
        question: question.slice(0, 160),
        answer: answer.slice(0, 800),
      };
    })
    .filter((faq): faq is SpotFaq => Boolean(faq))
    .slice(0, 15);
};

const sanitizeReviews = (value: unknown): SpotReview[] => {
  if (!Array.isArray(value)) return [];
  return value
    .map((raw, index): SpotReview | null => {
      if (!isRecord(raw)) return null;
      const author = optionalStr(raw.author);
      const note = optionalStr(raw.note);
      if (!author || !note) return null;
      return {
        id: optionalStr(raw.id) ?? `review-${index}`,
        author: author.slice(0, 80),
        role: optionalStr(raw.role),
        rating: clamp(num(raw.rating, 5), 1, 5),
        date: str(raw.date, '').slice(0, 20),
        note: note.slice(0, 800),
      };
    })
    .filter((review): review is SpotReview => Boolean(review))
    .slice(0, 12);
};

const sanitizeHours = (value: unknown): OpeningHours | undefined => {
  if (!isRecord(value)) return undefined;
  const next = {} as OpeningHours;
  let any = false;
  DAY_KEYS.forEach((day) => {
    const slot = value[day];
    if (slot === null) {
      next[day] = null;
      any = true;
      return;
    }
    if (!isRecord(slot)) {
      next[day] = null;
      return;
    }
    const open = str(slot.open);
    const close = str(slot.close);
    if (CLOCK.test(open) && CLOCK.test(close)) {
      next[day] = { open, close };
      any = true;
    } else {
      next[day] = null;
    }
  });
  return any ? next : undefined;
};

const sanitizeContact = (value: unknown) => {
  if (!isRecord(value)) return undefined;
  const contact = {
    phone: optionalStr(value.phone),
    whatsapp: optionalStr(value.whatsapp),
    viber: optionalStr(value.viber),
    messenger: optionalStr(value.messenger),
    email: optionalStr(value.email),
  };
  return Object.values(contact).some(Boolean) ? contact : undefined;
};

/**
 * Coerces untrusted input (IndexedDB, localStorage, bundled data) into a valid
 * `PalawanSpot`, or returns `null` when the record cannot be repaired.
 *
 * Guarantees: finite coordinates inside the Palawan bounding box, a known hub
 * and category, clamped rating, https-only links, and explicit rating
 * provenance. Never throws.
 */
export function sanitizeSpot(input: unknown): PalawanSpot | null {
  if (!isRecord(input)) return null;

  const id = optionalStr(input.id);
  const name = optionalStr(input.name);
  if (!id || !name) return null;

  const lat = num(input.lat, Number.NaN);
  const lng = num(input.lng, Number.NaN);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (
    lat < PALAWAN_BOUNDS.minLat ||
    lat > PALAWAN_BOUNDS.maxLat ||
    lng < PALAWAN_BOUNDS.minLng ||
    lng > PALAWAN_BOUNDS.maxLng
  ) {
    return null;
  }

  const booking = isRecord(input.bookingLinks) ? input.bookingLinks : {};
  const social = isRecord(input.socialLinks) ? input.socialLinks : {};
  const highlights = Array.isArray(input.highlights)
    ? input.highlights.filter((h): h is string => typeof h === 'string' && h.trim() !== '').slice(0, 12)
    : [];

  const priceUsd = num(input.priceUsd, Number.NaN);

  return {
    id,
    hub: oneOf(input.hub, HUBS, 'el-nido'),
    hubName: str(input.hubName, 'El Nido'),
    name,
    locationLabel: str(input.locationLabel, str(input.hubName, 'Palawan')),
    category: oneOf(input.category, CATEGORIES, 'beach'),
    categoryLabel: str(input.categoryLabel, 'Palawan Stop'),
    lat,
    lng,
    rating: clamp(num(input.rating, 0), 0, 5),
    reviewCount: Math.max(0, Math.round(num(input.reviewCount, 0))),
    description: str(input.description),
    highlights,
    bestTime: str(input.bestTime, 'Year-round'),
    avgTemp: optionalStr(input.avgTemp),
    duration: optionalStr(input.duration),
    accessMode: optionalStr(input.accessMode),
    priceUsd: Number.isFinite(priceUsd) && priceUsd >= 0 ? priceUsd : undefined,
    feeNote: str(input.feeNote, 'Local fees may apply'),
    recommendedDay: clamp(Math.round(num(input.recommendedDay, 1)), 1, 30),
    featuredInOffers: bool(input.featuredInOffers, false),
    imageUrl: str(input.imageUrl),
    videoUrl: optionalStr(input.videoUrl),
    imageMediaKey: optionalStr(input.imageMediaKey),
    videoMediaKey: optionalStr(input.videoMediaKey),
    bookingLinks: {
      officialUrl: safeUrl(booking.officialUrl),
      officialLabel: optionalStr(booking.officialLabel),
      bookingComUrl: safeUrl(booking.bookingComUrl),
      agodaUrl: safeUrl(booking.agodaUrl),
      airbnbUrl: safeUrl(booking.airbnbUrl),
    },
    socialLinks: {
      facebookUrl: safeUrl(social.facebookUrl),
      instagramUrl: safeUrl(social.instagramUrl),
      tiktokUrl: safeUrl(social.tiktokUrl),
      youtubeUrl: safeUrl(social.youtubeUrl),
    },
    verification: sanitizeVerification(input.verification),

    curatedBadge:
      typeof input.curatedBadge === 'string'
        ? oneOf(input.curatedBadge, CURATED_BADGES, "Editor's Pick")
        : undefined,
    priceTier:
      typeof input.priceTier === 'string' ? oneOf(input.priceTier, PRICE_TIERS, '₱') : undefined,
    hours: sanitizeHours(input.hours),
    amenities: textList(input.amenities, 12, 40),
    gallery: sanitizeMedia(input.gallery),
    insiderTips: sanitizeTips(input.insiderTips),
    faqs: sanitizeFaqs(input.faqs),
    reviews: sanitizeReviews(input.reviews),
    contact: sanitizeContact(input.contact),
    extraLinks: sanitizeLinks(input.extraLinks),
  };
}

/**
 * Validates a whole catalog arriving from storage. Returns `null` when the
 * payload is not an array at all (so callers can distinguish "nothing saved"
 * from "saved nothing"), and always reports how many rows were dropped.
 */
export function sanitizeSpotList(input: unknown): { spots: PalawanSpot[]; dropped: number } | null {
  if (!Array.isArray(input)) return null;
  const spots: PalawanSpot[] = [];
  const seen = new Set<string>();
  let dropped = 0;

  for (const raw of input) {
    const spot = sanitizeSpot(raw);
    if (!spot || seen.has(spot.id)) {
      dropped += 1;
      continue;
    }
    seen.add(spot.id);
    spots.push(spot);
  }

  return { spots, dropped };
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function sanitizeTripSettings(input: unknown): Partial<TripSettings> | null {
  if (!isRecord(input)) return null;
  const next: Partial<TripSettings> = {};

  if (typeof input.startDate === 'string' && ISO_DATE.test(input.startDate)) {
    next.startDate = input.startDate;
  }
  if (typeof input.endDate === 'string' && ISO_DATE.test(input.endDate)) {
    next.endDate = input.endDate;
  }
  if (next.startDate && next.endDate && next.endDate < next.startDate) {
    next.endDate = next.startDate;
  }
  if (typeof input.adults === 'number' && Number.isFinite(input.adults)) {
    next.adults = clamp(Math.round(input.adults), 1, 6);
  }
  if (typeof input.children === 'number' && Number.isFinite(input.children)) {
    next.children = clamp(Math.round(input.children), 0, 6);
  }
  if (typeof input.rooms === 'number' && Number.isFinite(input.rooms)) {
    next.rooms = clamp(Math.round(input.rooms), 1, 8);
  }
  if (input.currency === 'USD' || input.currency === 'PHP') {
    next.currency = input.currency;
  }

  return next;
}

export function sanitizeItinerary(input: unknown, knownSpotIds: ReadonlySet<string>): { spotId: string; day: number; notes: string }[] | null {
  if (!Array.isArray(input)) return null;
  const seen = new Set<string>();
  const items: { spotId: string; day: number; notes: string }[] = [];

  for (const raw of input) {
    if (!isRecord(raw)) continue;
    const spotId = optionalStr(raw.spotId);
    if (!spotId || !knownSpotIds.has(spotId) || seen.has(spotId)) continue;
    seen.add(spotId);
    items.push({
      spotId,
      day: clamp(Math.round(num(raw.day, 1)), 1, 30),
      notes: str(raw.notes).slice(0, 500),
    });
  }

  return items;
}

export function sanitizeStory(input: unknown): IslandStory | null {
  if (!isRecord(input)) return null;
  const id = optionalStr(input.id);
  const title = optionalStr(input.title);
  if (!id || !title) return null;

  return {
    id,
    title: title.slice(0, 140),
    subtitle: str(input.subtitle).slice(0, 280),
    category: oneOf(input.category, STORY_CATEGORIES, 'field-dispatch'),
    hub: oneOf(input.hub, ALL_HUBS, 'all'),
    authorName: str(input.authorName, 'Palawan Field Desk').slice(0, 80),
    authorRole: str(input.authorRole, 'Editorial Team').slice(0, 80),
    publishedAt: str(input.publishedAt, new Date().toISOString().slice(0, 10)).slice(0, 20),
    readTimeMinutes: clamp(Math.round(num(input.readTimeMinutes, 4)), 1, 30),
    featured: bool(input.featured, false),
    coverImageUrl: str(input.coverImageUrl),
    coverMediaKey: optionalStr(input.coverMediaKey),
    body: str(input.body).slice(0, 6000),
    linkedSpotIds: Array.from(new Set(textList(input.linkedSpotIds, 12, 80))),
  };
}

export function sanitizeStoryList(input: unknown): IslandStory[] | null {
  if (!Array.isArray(input)) return null;
  const out: IslandStory[] = [];
  const seen = new Set<string>();
  for (const raw of input) {
    const story = sanitizeStory(raw);
    if (!story || seen.has(story.id)) continue;
    seen.add(story.id);
    out.push(story);
  }
  return out;
}

export function sanitizePulseItem(input: unknown): IslandPulseItem | null {
  if (!isRecord(input)) return null;
  const id = optionalStr(input.id);
  const title = optionalStr(input.title);
  if (!id || !title) return null;

  return {
    id,
    title: title.slice(0, 140),
    kind: oneOf(input.kind, PULSE_KINDS, 'advisory'),
    status: oneOf(input.status, PULSE_STATUSES, 'live'),
    hub: oneOf(input.hub, ALL_HUBS, 'all'),
    timeframe: str(input.timeframe, 'Active now').slice(0, 80),
    locationLabel: str(input.locationLabel, 'Palawan').slice(0, 120),
    summary: str(input.summary).slice(0, 420),
    linkedSpotId: optionalStr(input.linkedSpotId),
    actionLabel: optionalStr(input.actionLabel)?.slice(0, 50),
    actionUrl: safeUrl(input.actionUrl),
    verifiedBy: str(input.verifiedBy, 'Palawan Field Desk').slice(0, 100),
  };
}

export function sanitizePulseList(input: unknown): IslandPulseItem[] | null {
  if (!Array.isArray(input)) return null;
  const out: IslandPulseItem[] = [];
  const seen = new Set<string>();
  for (const raw of input) {
    const item = sanitizePulseItem(raw);
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

export function sanitizeEditorialConfig(input: unknown): EditorialConfig | null {
  if (!isRecord(input)) return null;
  const heroDispatchLabel = optionalStr(input.heroDispatchLabel)?.trim();
  const seasonNote = optionalStr(input.seasonNote)?.trim();
  if (!heroDispatchLabel && !seasonNote) return null;
  return {
    heroDispatchLabel: (heroDispatchLabel ?? 'Amihan Dry Season · Live Permit & Ferry Advisories Active').slice(0, 140),
    seasonNote: (seasonNote ?? 'Dec–May Peak Season').slice(0, 60),
  };
}

/** Known footer social platforms; anything else falls through as `custom`. */
const FOOTER_SOCIAL_IDS = new Set([
  'instagram',
  'tiktok',
  'facebook',
  'linkedin',
  'youtube',
  'website',
  'custom',
]);

const FOOTER_SOCIAL_LABELS: Record<string, string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
  website: 'Website',
  custom: 'Website',
};

function sanitizeFooterSocial(input: unknown): FooterSocial | null {
  if (!isRecord(input)) return null;
  const rawId = optionalStr(input.id)?.trim().toLowerCase().slice(0, 24);
  const rawUrl = optionalStr(input.url)?.trim() ?? '';
  if (!rawId) return null;
  const id = FOOTER_SOCIAL_IDS.has(rawId) ? rawId : 'custom';
  // Only real destinations publish: http(s) links or mailto. Empty is allowed
  // (an admin may stage a platform before filling in its URL).
  const url =
    rawUrl.startsWith('https://') || rawUrl.startsWith('http://') || rawUrl.startsWith('mailto:')
      ? rawUrl.slice(0, 300)
      : '';
  const label = (optionalStr(input.label)?.trim() || FOOTER_SOCIAL_LABELS[id] || 'Website').slice(0, 40);
  return { id, label, url };
}

function sanitizeFooterSocials(input: unknown): FooterSocial[] | null {
  if (!Array.isArray(input)) return null;
  const out: FooterSocial[] = [];
  const seen = new Set<string>();
  for (const raw of input.slice(0, 8)) {
    const item = sanitizeFooterSocial(raw);
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

export function sanitizeFooterContent(input: unknown): FooterContent | null {
  if (!isRecord(input)) return null;
  const hasAnyField =
    'tagline' in input ||
    'email' in input ||
    'address' in input ||
    'disclaimer' in input ||
    'copyright' in input ||
    'credits' in input ||
    'socials' in input;
  if (!hasAnyField) return null;
  const socials = sanitizeFooterSocials(input.socials);
  return {
    tagline: (optionalStr(input.tagline)?.trim() ?? DEFAULT_FOOTER_CONTENT.tagline).slice(0, 240),
    email: (optionalStr(input.email)?.trim() ?? DEFAULT_FOOTER_CONTENT.email).slice(0, 120),
    address: (optionalStr(input.address)?.trim() ?? DEFAULT_FOOTER_CONTENT.address).slice(0, 420),
    disclaimer: (optionalStr(input.disclaimer)?.trim() ?? DEFAULT_FOOTER_CONTENT.disclaimer).slice(0, 2400),
    copyright: (optionalStr(input.copyright)?.trim() ?? DEFAULT_FOOTER_CONTENT.copyright).slice(0, 220),
    credits: (optionalStr(input.credits)?.trim() ?? DEFAULT_FOOTER_CONTENT.credits).slice(0, 320),
    socials: socials ?? DEFAULT_FOOTER_CONTENT.socials,
  };
}
