export type HubId = 'all' | 'puerto-princesa' | 'port-barton' | 'el-nido' | 'coron';

export type SpotCategory = 'beach' | 'lagoon' | 'resort' | 'eco-lodge';

export type FilterTab = 'all' | SpotCategory;

export type Currency = 'USD' | 'PHP';

export type MapLayerStyle = 'street' | 'satellite' | 'dark';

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

export interface VerificationProvenance {
  authority: string;
  registryKind: 'UNESCO / Protected Park' | 'Municipal Tourism LGU' | 'DOT-Accredited Stay' | 'Ancestral Domain / CADT';
  coordinateSource: string;
  bookingVerified: boolean;
  lastChecked: string;
  fieldNote: string;
}

export interface PalawanHub {
  id: Exclude<HubId, 'all'>;
  name: string;
  subtitle: string;
  regionTag: string;
  center: [number, number];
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
  lat: number;
  lng: number;
  rating: number;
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
  imageUrl: string;
  videoUrl?: string;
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
