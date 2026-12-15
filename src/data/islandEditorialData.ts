import { EditorialConfig, FooterContent, IslandPulseItem, IslandStory } from '../types/palawan';

const media = (file: string) => `${import.meta.env.BASE_URL}media/${file}`;

const wikiImg = (filename: string, width = 1100) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}?width=${width}`;

export const DEFAULT_EDITORIAL_CONFIG: EditorialConfig = {
  heroDispatchLabel: 'Amihan Dry Season · Live Permit & Ferry Advisories Active',
  seasonNote: 'Dec–May Peak Season',
};

export const DEFAULT_FOOTER_CONTENT: FooterContent = {
  tagline:
    'The verified island guide to Palawan — curated stays, lagoons, and dive sites with GPS coordinates and direct booking links.',
  email: 'agent@merqato.digital',
  address:
    'South National Highway (near ACE Medical Center / Purok Kapatiran), Barangay San Pedro, Puerto Princesa City, Palawan Island 5300, Philippines',
  disclaimer:
    'Palawan Escape is an independent travel guide, not affiliated with, endorsed by, or sponsored by any government tourism agency. Listings, prices, availability, and conditions change — always verify directly with operators before booking or travel. GPS coordinates and editorial content are provided for general information only; outdoor activities carry inherent risk — follow local authorities and operator guidance. External booking links lead to third-party sites whose own terms and privacy policies apply; we do not process payments and are not responsible for their content.',
  copyright: '© 2026 MerQato Digital. Palawan Escape. All rights reserved.',
  credits: 'Maps © OpenStreetMap contributors · Tiles by CARTO / OpenFreeMap · Schema.org data export',
  socials: [
    { id: 'instagram', label: 'Instagram', url: '' },
    { id: 'tiktok', label: 'TikTok', url: '' },
    { id: 'facebook', label: 'Facebook', url: '' },
    { id: 'linkedin', label: 'LinkedIn', url: '' },
    { id: 'website', label: 'MerQato Digital', url: 'https://merqato.digital' },
  ],
};

export const DEFAULT_ISLAND_STORIES: IslandStory[] = [
  {
    id: 'story-bacuit-dawn-patrol',
    title: 'Dawn Patrol in Bacuit Bay: Timing Big Lagoon Before the Outriggers',
    subtitle:
      'How staying inside Lio or Miniloc—and securing your QR Eco-Tourism pass the afternoon before—turns crowded limestone corridors back into silent emerald water.',
    category: 'route-guide',
    hub: 'el-nido',
    authorName: 'Palawan Field Desk',
    authorRole: 'Marine Route Editors',
    publishedAt: '2026-12-10',
    readTimeMinutes: 4,
    featured: true,
    coverImageUrl: media('hero-el-nido-169-v2.jpg'),
    body: [
      'Between 09:30 and 11:30 AM, dozens of group bangkas converge on the sandy sill guarding Big Lagoon. Yet two hours earlier—just as the Amihan breeze settles across Miniloc’s western cliffs—the same limestone amphitheater reflects only kingfishers and the occasional sea kayak.',
      'To claim that quiet window legally and sustainably, purchase your ₱400 El Nido Eco-Tourism Development Fee (ETDF) pass at the Municipal Tourism desk or through a DOT-accredited operator the evening before departure, and carry a waterproof QR copy alongside Small Lagoon or Cadlao kayak slot reservations.',
      'Pair the morning paddle with a late-afternoon overland transfer north to Nacpan Beach or an overnight base at Seda Lio so you skip congested town-center departures altogether.',
    ].join('\n\n'),
    linkedSpotIds: ['en-big-lagoon', 'en-small-lagoon', 'en-nacpan-beach', 'en-seda-lio'],
  },
  {
    id: 'story-port-barton-slow-coast',
    title: 'Port Barton & San Vicente: Inside Palawan’s Community-Led Coastal Directory',
    subtitle:
      'No high-rise chains, zero paved boardwalks—just family-run beach cottages, seagrass turtle shelves, and 14 kilometers of uninterrupted Long Beach.',
    category: 'business-spotlight',
    hub: 'port-barton',
    authorName: 'Mara Villanueva',
    authorRole: 'West Coast Correspondent',
    publishedAt: '2026-12-08',
    readTimeMinutes: 5,
    featured: true,
    coverImageUrl: wikiImg('Port Barton, Village, Palawan, Philippines.jpg', 1000),
    body: [
      'Halfway between Puerto Princesa and El Nido lies San Vicente’s quiet coastal pocket. Unlike busier archipelago hubs, Port Barton’s hospitality operators remain predominantly small-scale: solar-assisted eco-lodges tucked beside marine sanctuaries and long-standing village cottages right on Itaytay Bay.',
      'Our directory cross-checks every Port Barton stay and Tour A island-hopping operator directly against the Municipal Tourism Office of San Vicente and DOT Region IV-B rosters so travelers can verify official WhatsApp numbers, direct rates, and turtle sanctuary etiquette before stepping aboard.',
      'Spend at least two nights split between Secret Paradise’s turtle bay and a sunset cycle down Long Beach toward Kemdeng.',
    ].join('\n\n'),
    linkedSpotIds: ['pb-secret-paradise', 'pb-german-island', 'pb-white-beach', 'pb-long-beach'],
  },
  {
    id: 'story-coron-calamianes-lakes',
    title: 'Thermoclines & Ancestral Waters: Respecting Coron’s Tagbanua Managed Lakes',
    subtitle:
      'Every wooden boardwalk at Kayangan Lake and Twin Lagoons is stewarded by the Tagbanua Ancestral Domain—here is how direct permits fund reef conservation.',
    category: 'conservation',
    hub: 'coron',
    authorName: 'Rafael Dizon',
    authorRole: 'Conservation & Provenance Lead',
    publishedAt: '2026-12-04',
    readTimeMinutes: 4,
    featured: true,
    coverImageUrl: media('hero-coron-169-v2.jpg'),
    body: [
      'Beneath the vertical marble needles of Coron Island, brackish karst lakes sit protected under CADT ancestral domain governance. The entrance fees paid at Kayangan Lake, Twin Lagoons, and Barracuda Lake go directly toward mooring buoys that prevent anchor damage and daily reef patrol boats.',
      'When booking private boats or island resorts across Busuanga and Bulalacao Island, check the Verified Registry entry for CADT or DOT-Accredited status—verified listings link straight to the resort’s direct desk alongside authorized booking platforms.',
      'Life vests remain mandatory for non-certified swimmers inside Kayangan’s emerald basin, and drone flights require prior clearance from the Tagbanua Council.',
    ].join('\n\n'),
    linkedSpotIds: ['cr-kayangan-lake', 'cr-twin-lagoons', 'cr-barracuda-lake', 'cr-two-seasons'],
  },
  {
    id: 'story-sabang-unesco-corridor',
    title: 'From Sabang Wharf to Honda Bay: Building a Low-Stress Puerto Princesa Gateway',
    subtitle:
      'How to lock in your Underground River cave permit early, stay steps from the wharf, and catch afternoon surf breaks along Nagtabon Coast.',
    category: 'field-dispatch',
    hub: 'puerto-princesa',
    authorName: 'Palawan Field Desk',
    authorRole: 'Logistics & Transit Team',
    publishedAt: '2026-11-29',
    readTimeMinutes: 3,
    featured: false,
    coverImageUrl: wikiImg(
      'Puerto Princesa Subterranean Park, limestone rock formations and tropical trees, central Palawan, Philippines.jpg',
      1000
    ),
    body: [
      'Most travelers sprint past Puerto Princesa straight toward El Nido—missing both a UNESCO World Heritage subterranean river system and Palawan’s cleanest mainland surf bay at Nagtabon.',
      'Staying overnight near Sabang Wharf lets you board the very first 08:30 AM paddle boat into the limestone cavern before day-trippers arrive from the city center, then drive back via Honda Bay for an afternoon sandbar stop.',
    ].join('\n\n'),
    linkedSpotIds: ['pps-underground-river', 'pps-sheridan-resort', 'pps-nagtabon-beach'],
  },
];

export const DEFAULT_ISLAND_PULSE: IslandPulseItem[] = [
  {
    id: 'pulse-elnido-etdf-online',
    title: 'El Nido Digital ETDF & Lagoon Slot Dispatch Open',
    kind: 'advisory',
    status: 'live',
    hub: 'el-nido',
    timeframe: 'Active Daily · 06:30–17:00',
    locationLabel: 'Corong-Corong & Town Wharf, El Nido',
    summary:
      'Show your ₱400 Eco-Tourism Development Fee receipt at Big Lagoon and Small Lagoon boarding gates; kayak slots remain capped per tide window.',
    linkedSpotId: 'en-big-lagoon',
    actionLabel: 'Inspect Big Lagoon Pass',
    verifiedBy: 'El Nido Municipal Tourism Office',
  },
  {
    id: 'pulse-amihan-ferry-window',
    title: 'Amihan Calm-Sea Window on El Nido ↔ Coron Fast Ferries',
    kind: 'seasonal',
    status: 'live',
    hub: 'coron',
    timeframe: 'Dec–May Dry Season',
    locationLabel: 'El Nido Pier ↔ Coron Town Port',
    summary:
      'Morning fast-craft crossings (approx. 3.5–4 hrs) are running on regular dry-season schedules; book 72 hrs ahead during peak holiday weeks.',
    linkedSpotId: 'cr-kayangan-lake',
    actionLabel: 'Explore Coron Map',
    verifiedBy: 'Philippine Coast Guard Palawan',
  },
  {
    id: 'pulse-port-barton-turtle-reef',
    title: 'Peak Seagrass Grazing Season at German Island Sanctuary',
    kind: 'seasonal',
    status: 'live',
    hub: 'port-barton',
    timeframe: '08:30–11:30 Morning Tide',
    locationLabel: 'Inaladelan / German Island, Port Barton',
    summary:
      'Green sea turtles are active over shallow eastern seagrass beds; keep 3 meters distance and use mineral reef-safe sunscreen only.',
    linkedSpotId: 'pb-german-island',
    actionLabel: 'View Turtle Sanctuary',
    verifiedBy: 'San Vicente Marine Guard',
  },
  {
    id: 'pulse-sabang-permit-slots',
    title: 'Underground River Advance Permit Desk (Morning 08:30 Quota)',
    kind: 'event',
    status: 'upcoming',
    hub: 'puerto-princesa',
    timeframe: 'Book 48 hrs prior · Sabang Wharf',
    locationLabel: 'Puerto Princesa Subterranean River NP',
    summary:
      'Daily visitor caps apply inside the cavern; bring government ID and settle municipal park + audio-guide fees at the Sabang Booking Office.',
    linkedSpotId: 'pps-underground-river',
    actionLabel: 'Check Cave Permits',
    verifiedBy: 'PPSRNP Protected Area Management',
  },
];
