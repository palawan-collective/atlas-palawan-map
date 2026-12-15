export type HubId = 'all' | 'puerto-princesa' | 'port-barton' | 'el-nido' | 'coron';

export type SpotCategory = 'beach' | 'lagoon' | 'resort' | 'eco-lodge';

export type FilterTab = 'all' | SpotCategory;

export type Currency = 'USD' | 'PHP';

export type MapLayerStyle = 'street' | 'satellite' | 'dark';

/**
 * Latitude/longitude pair in **geographic order** (lat first).
 * MapLibre wants lng-first, so convert explicitly with `toLngLat()`.
 */
export type LatLng = readonly [lat: number, lng: number];

/** Longitude/latitude pair in **MapLibre order** (lng first). */
export type LngLat = readonly [lng: number, lat: number];

export const toLngLat = ([lat, lng]: LatLng): LngLat => [lng, lat];

export type CuratedBadge = "Editor's Pick" | 'Hidden Gem' | 'Local Favourite' | 'New';

export type PriceTier = '₱' | '₱₱' | '₱₱₱' | '₱₱₱₱';

/** Where a flexible link points, so the UI can pick the right icon. */
export type SpotLinkKind =
  | 'website'
  | 'booking'
  | 'facebook'
  | 'instagram'
  | 'tiktok'
  | 'youtube'
  | 'whatsapp'
  | 'viber'
  | 'messenger'
  | 'phone'
  | 'email'
  | 'maps'
  | 'other';

/**
 * A single flexible link attached to a spot. Admins can add any number of
 * these, so new booking platforms or contact channels never require a schema
 * change.
 */
export interface SpotLink {
  id: string;
  label: string;
  url: string;
  kind: SpotLinkKind;
}

export interface SpotContact {
  phone?: string;
  whatsapp?: string;
  viber?: string;
  messenger?: string;
  email?: string;
}

/** A single gallery image; `mediaKey` points at the IndexedDB media store. */
export interface SpotMedia {
  id: string;
  url: string;
  mediaKey?: string;
  alt?: string;
}

export interface SpotReview {
  id: string;
  author: string;
  role?: string;
  rating: number;
  date: string;
  note: string;
}

export interface SpotFaq {
  id: string;
  question: string;
  answer: string;
}

/** Static weekly opening hours; `null` means closed that day. */
export type OpeningHours = Record<
  'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun',
  { open: string; close: string } | null
>;

export interface BookingLinks {
  officialUrl?: string;
  officialLabel?: string;
  bookingComUrl?: string;
  agodaUrl?: string;
  airbnbUrl?: string;
}

export interface SocialLinks {
  facebookUrl?: string;
  instagramUrl?: string;
  tiktokUrl?: string;
  youtubeUrl?: string;
}

export type RegistryKind =
  | 'UNESCO / Protected Park'
  | 'Municipal Tourism LGU'
  | 'DOT-Accredited Stay'
  | 'Ancestral Domain / CADT'
  | 'Community-Curated Entry';

export interface VerificationProvenance {
  authority: string;
  registryKind: RegistryKind;
  coordinateSource: string;
  bookingVerified: boolean;
  lastChecked: string;
  fieldNote: string;
  /** Official DOT accreditation, LGU permit, or UNESCO parcel ID for human/agent verification. */
  permitOrAccreditationId?: string;
  /** Direct official registry or source URL where humans and agents can confirm legitimacy. */
  verificationSourceUrl?: string;
  /** Human editor or field inspector who completed the audit. */
  verifiedBy?: string;
  /**
   * Where `rating` / `reviewCount` came from. When this is absent the figures
   * are treated as an editorial assessment and are **withheld** from all
   * machine-readable exports (Schema.org `aggregateRating`, GeoJSON).
   */
  ratingSource?: string;
  /** True only when the rating and review count were checked against `ratingSource`. */
  ratingsVerified?: boolean;
}

export interface PalawanHub {
  id: Exclude<HubId, 'all'>;
  name: string;
  subtitle: string;
  regionTag: string;
  center: LatLng;
  zoom: number;
  summary: string;
  accessTip: string;
  bestMonths: string;
  officialTourismUrl: string;
  imageUrl: string;
  fallbackTheme: SpotCategory;
}

export interface PalawanSpot {
  id: string;
  hub: Exclude<HubId, 'all'>;
  hubName: string;
  name: string;
  locationLabel: string;
  category: SpotCategory;
  categoryLabel: string;
  /** Latitude in decimal degrees. */
  lat: number;
  /** Longitude in decimal degrees. */
  lng: number;
  /** Editorial score, 1–5. Only exportable as aggregateRating when verified. */
  rating: number;
  /** Editorial review volume. Only exportable when `ratingsVerified`. */
  reviewCount: number;
  description: string;
  highlights: string[];
  bestTime: string;
  avgTemp?: string;
  duration?: string;
  accessMode?: string;
  priceUsd?: number;
  feeNote: string;
  recommendedDay: number;
  featuredInOffers?: boolean;

  /* ---- Card & drawer presentation (all optional, safe defaults) ---- */
  /** Curated highlight badge shown on the hero image. */
  curatedBadge?: CuratedBadge;
  /** ₱ … ₱₱₱₱ price tier shown next to the rating. */
  priceTier?: PriceTier;
  /** Weekly hours; drives the live "Open now / Closed" status. */
  hours?: OpeningHours;
  /** Short amenity labels, e.g. "Beachfront", "Boat Dock". */
  amenities?: string[];
  /** Up to N extra gallery images shown in the detail drawer. */
  gallery?: SpotMedia[];
  /** Editorial "insider tips" bullets. */
  insiderTips?: string[];
  faqs?: SpotFaq[];
  reviews?: SpotReview[];
  contact?: SpotContact;
  /** Flexible extra links (direct bookings, Klook, YouTube, Viber, …). */
  extraLinks?: SpotLink[];
  /**
   * Either an absolute/relative URL, an inline `data:` URL kept for backwards
   * compatibility, or an IndexedDB media key written by the media store.
   */
  imageUrl: string;
  videoUrl?: string;
  /** IndexedDB media key for the uploaded photo, when one exists. */
  imageMediaKey?: string;
  /** IndexedDB media key for the uploaded video, when one exists. */
  videoMediaKey?: string;
  bookingLinks: BookingLinks;
  socialLinks?: SocialLinks;
  verification: VerificationProvenance;
}

export type StoryCategory =
  | 'field-dispatch'
  | 'business-spotlight'
  | 'conservation'
  | 'route-guide';

export interface IslandStory {
  id: string;
  title: string;
  subtitle: string;
  category: StoryCategory;
  hub: HubId;
  authorName: string;
  authorRole: string;
  publishedAt: string;
  readTimeMinutes: number;
  featured: boolean;
  coverImageUrl: string;
  coverMediaKey?: string;
  body: string;
  linkedSpotIds: string[];
}

export type PulseKind = 'event' | 'advisory' | 'opening' | 'seasonal';

export type PulseStatus = 'live' | 'upcoming' | 'advisory';

export interface IslandPulseItem {
  id: string;
  title: string;
  kind: PulseKind;
  status: PulseStatus;
  hub: HubId;
  timeframe: string;
  locationLabel: string;
  summary: string;
  linkedSpotId?: string;
  actionLabel?: string;
  actionUrl?: string;
  verifiedBy: string;
}

export interface EditorialConfig {
  heroDispatchLabel: string;
  seasonNote: string;
}

/** One social destination shown in the site footer. Empty `url` hides it. */
export interface FooterSocial {
  /** Platform key: instagram | tiktok | facebook | linkedin | youtube | website | custom */
  id: string;
  label: string;
  url: string;
}

/** Everything in the site footer — edited through the admin Footer & Legal tab. */
export interface FooterContent {
  tagline: string;
  email: string;
  address: string;
  disclaimer: string;
  copyright: string;
  credits: string;
  socials: FooterSocial[];
}

export interface ItineraryItem {
  spotId: string;
  day: number;
  notes: string;
}

export interface TripSettings {
  startDate: string;
  endDate: string;
  adults: number;
  children: number;
  rooms: number;
  currency: Currency;
}
