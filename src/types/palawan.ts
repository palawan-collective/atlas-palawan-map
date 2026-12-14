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
