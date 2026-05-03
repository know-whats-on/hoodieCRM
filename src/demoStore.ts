import type {
  AiAgent,
  ApprovalItem,
  AuditLog,
  Channel,
  ConfidenceBand,
  ConciergeRequest,
  ConversationThread,
  Deal,
  DemoState,
  DeveloperProject,
  Integration,
  IntentBand,
  KnowledgeSource,
  Lead,
  LuxuryProperty,
  Metric,
  NotificationItem,
  OpportunityMatch,
  ClientProfile,
  Campaign,
  IntroducerPartner,
  WebsiteSnapshot,
  PropertyMedia,
  ClubEnquiry,
  SiteSyncLog,
} from './types';

export const STORAGE_KEY = 'black_diamondz_intelligence_demo_state_v1';
export const STATE_SCHEMA_VERSION = 2;

const actor = 'director.office@blackdiamondz.example';

function now() {
  return new Date().toISOString();
}

function id(prefix: string, sequence: number) {
  return `${prefix}-${String(sequence).padStart(4, '0')}`;
}

const clients: ClientProfile[] = [
  ['C001', 'Aurelia Chen', 'Family-office principal buyer', 'China-Sydney', '$18m-$28m', ['Point Piper', 'Vaucluse', 'Double Bay'], 'WeCom + email', 'Chinese', 'Offer Ready', 'Monika Tu', 'Director-only', 'Pending', ['Waterfront', 'School access', 'Private entry']],
  ['C002', 'Elias Mercer', 'Founder buying primary residence', 'Sydney local', '$9m-$14m', ['Bellevue Hill', 'Rose Bay', 'Mosman'], 'WhatsApp + phone', 'English', 'High Intent', 'Ava Sterling', 'Discreet', 'Granted', ['Harbour view', 'Garage', 'Walkable village']],
  ['C003', 'Linh Cao', 'Investor acquiring two luxury apartments', 'Singapore-Sydney', '$6m-$10m', ['Barangaroo', 'Double Bay'], 'Email', 'English', 'Active', 'Luca Moretti', 'Standard', 'Granted', ['Yield', 'New build', 'Low maintenance']],
  ['C004', 'Matteo Rossi', 'International lifestyle buyer', 'Europe-Byron', '$8m-$12m', ['Byron Bay', 'Noosa'], 'WhatsApp', 'English', 'Warming', 'Ava Sterling', 'Discreet', 'Granted', ['Lifestyle estate', 'Guest pavilion', 'Wellness']],
  ['C005', 'Serena Wu', 'School-driven family relocation', 'Hong Kong-Sydney', '$12m-$18m', ['Bellevue Hill', 'Mosman', 'Rose Bay'], 'WeCom', 'Chinese', 'Active', 'Maya Lin', 'Director-only', 'Pending', ['Schools', 'Five bedrooms', 'Quiet street']],
  ['C006', 'Noah Hale', 'Developer-aligned investment buyer', 'Australia', '$15m-$22m', ['Barangaroo', 'Southbank'], 'Email', 'English', 'Warming', 'Luca Moretti', 'Standard', 'Granted', ['Developer stock', 'Capital growth', 'Waterfront']],
  ['C007', 'Iris Bennett', 'Downsizer into prestige apartment', 'Sydney local', '$7m-$11m', ['Double Bay', 'Barangaroo'], 'Email + phone', 'English', 'Active', 'Ava Sterling', 'Standard', 'Granted', ['Lift access', 'Concierge', 'Village retail']],
  ['C008', 'Victor Shen', 'Offshore investor seeking yield + lifestyle', 'China-Melbourne', '$8m-$13m', ['Toorak', 'Southbank', 'Brighton'], 'WeCom', 'Bilingual', 'Warming', 'Maya Lin', 'Discreet', 'Pending', ['Yield', 'Education corridor', 'Prestige suburb']],
  ['C009', 'Maya Al-Fayeed', 'UAE private client', 'Dubai-Australia', '$10m-$17m', ['Vaucluse', 'Hope Island'], 'WhatsApp', 'English', 'High Intent', 'Monika Tu', 'Director-only', 'Granted', ['Marina', 'Security', 'Airport access']],
  ['C010', 'Owen Clarke', 'Entrepreneur seeking trophy penthouse', 'Australia', '$14m-$20m', ['Barangaroo', 'Main Beach'], 'WhatsApp', 'English', 'Offer Ready', 'Ava Sterling', 'Discreet', 'Granted', ['Penthouse', 'Entertaining', 'Views']],
  ['C011', 'Priya Narang', 'Family office adviser', 'India-Sydney', '$20m-$35m', ['Point Piper', 'Vaucluse'], 'Email', 'English', 'High Intent', 'Monika Tu', 'Director-only', 'Granted', ['Compound', 'Privacy', 'Harbourfront']],
  ['C012', 'Ethan Park', 'Medical specialist relocating', 'Seoul-Sydney', '$5m-$8m', ['Rose Bay', 'Mosman'], 'Email', 'English', 'Active', 'Luca Moretti', 'Standard', 'Granted', ['Hospital access', 'Schools', 'Family home']],
  ['C013', 'Sienna Vale', 'Investor seeking branded residence', 'London-Sydney', '$9m-$14m', ['Barangaroo', 'Double Bay'], 'WhatsApp', 'English', 'Warming', 'Ava Sterling', 'Discreet', 'Granted', ['Brand residence', 'Concierge', 'Pied-a-terre']],
  ['C014', 'Hugo Laurent', 'Holiday-home buyer', 'Europe-Gold Coast', '$6m-$9m', ['Hope Island', 'Main Beach'], 'WhatsApp', 'English', 'Active', 'Luca Moretti', 'Standard', 'Granted', ['Holiday home', 'Golf', 'Marina']],
  ['C015', 'Yuna Mori', 'Art-focused luxury buyer', 'Tokyo-Melbourne', '$7m-$12m', ['Toorak', 'Armadale'], 'Email', 'Bilingual', 'Exploratory', 'Maya Lin', 'Standard', 'Pending', ['Gallery walls', 'Heritage', 'Garden']],
  ['C016', 'Gideon Hart', 'Upgrade buyer + marina requirement', 'Sydney', '$13m-$19m', ['Point Piper', 'Rose Bay'], 'Phone + WhatsApp', 'English', 'High Intent', 'Monika Tu', 'Discreet', 'Granted', ['Marina berth', 'Deepwater', 'Privacy']],
  ['C017', 'Celeste Ng', 'Education + relocation buyer', 'China-Sydney', '$10m-$16m', ['Bellevue Hill', 'Mosman'], 'WeCom', 'Chinese', 'Active', 'Maya Lin', 'Director-only', 'Pending', ['Schools', 'Temporary accommodation', 'Mandarin support']],
  ['C018', 'Marcus Dale', 'Yield-first investor', 'Australia', '$5m-$9m', ['Southbank', 'Brisbane riverfront'], 'Email', 'English', 'Warming', 'Luca Moretti', 'Standard', 'Granted', ['Yield', 'Tax structure', 'River views']],
  ['C019', 'Helena Vu', 'Post-settlement concierge-heavy client', 'Singapore-Sydney', '$11m-$15m', ['Double Bay', 'Barangaroo'], 'WhatsApp', 'English', 'Active', 'Ava Sterling', 'Discreet', 'Granted', ['Interior design', 'School intro', 'Banking']],
  ['C020', 'Adrian Solis', 'Offshore family buyer', 'USA-Australia', '$15m-$24m', ['Vaucluse', 'Byron Bay'], 'Email + phone', 'English', 'High Intent', 'Monika Tu', 'Director-only', 'Granted', ['Estate', 'Guest house', 'Privacy']],
].map(([id, name, persona, corridor, budget, markets, channelPreference, language, intentBand, adviser, privacyLevel, consentStatus, preferences], index) => ({
  id,
  name,
  persona,
  corridor,
  budget,
  priorityMarkets: markets,
  channelPreference,
  language,
  intentBand,
  adviser,
  privacyLevel,
  consentStatus,
  preferences,
  isFictional: true,
  signals: [
    { id: `${id}-S1`, label: index % 2 ? 'Requested private viewing window' : 'Opened discreet shortlist twice this week', source: index % 3 ? 'Website' : 'WeCom', strength: intentBand, lastUpdated: 'Today' },
    { id: `${id}-S2`, label: index % 4 ? 'Asked for school, FIRB, or concierge detail' : 'Director briefing requested', source: index % 2 ? 'Email' : 'WhatsApp', strength: intentBand, lastUpdated: 'Yesterday' },
  ],
})) as ClientProfile[];

const leads: Lead[] = [
  ['L001', 'Chloe Ren', 'Website chat', 'Active', 'Send private shortlist', 'Maya Lin', 'China-Sydney'],
  ['L002', 'Daniel Orr', 'Instagram', 'Warming', 'Director review', 'Ava Sterling', 'Sydney local'],
  ['L003', 'Sophie Khan', 'WhatsApp', 'High Intent', 'Arrange viewing', 'Luca Moretti', 'Sydney local'],
  ['L004', 'Aaron Hu', 'WeCom', 'Active', 'Relocation briefing', 'Maya Lin', 'China-Sydney'],
  ['L005', 'Bianca Lee', 'Website chat', 'Warming', 'Match to Southbank projects', 'Luca Moretti', 'Singapore-Melbourne'],
  ['L006', 'Marcus Zhou', 'Email', 'Active', 'Send compliance-approved FAQ', 'Maya Lin', 'China-Australia'],
  ['L007', 'Isla Ford', 'Referral', 'High Intent', 'Build buyer profile', 'Monika Tu', 'Sydney local'],
  ['L008', 'Leo Hartmann', 'Campaign', 'Exploratory', 'Send market briefing', 'Ava Sterling', 'London-Sydney'],
  ['L009', 'Grace Sun', 'Website chat', 'Active', 'Draft WhatsApp follow-up', 'Ava Sterling', 'Sydney local'],
  ['L010', 'Oliver Wei', 'WeCom', 'Warming', 'Suggest shortlist', 'Maya Lin', 'China-Sydney'],
  ['L011', 'Jana Morris', 'Website chat', 'Exploratory', 'Assign concierge owner', 'Ava Sterling', 'USA-Australia'],
  ['L012', 'Theo Patel', 'Website chat', 'Active', 'Match unit inventory', 'Luca Moretti', 'Australia'],
  ['L013', 'Elodie Chan', 'Email', 'High Intent', 'Confirm private tour', 'Maya Lin', 'Hong Kong-Sydney'],
  ['L014', 'Samir Wallace', 'Instagram', 'Exploratory', 'Enrich and qualify', 'Ava Sterling', 'Sydney local'],
  ['L015', 'Mei Calder', 'WhatsApp', 'Offer Ready', 'Prepare briefing', 'Monika Tu', 'Singapore-Sydney'],
].map(([id, name, source, intentBand, nextAction, owner, corridor]) => ({
  id,
  name,
  source: source as Lead['source'],
  intentBand: intentBand as IntentBand,
  nextAction,
  owner,
  corridor,
  isFictional: true,
}));

const image = (index: number) => `/site-assets/black-diamondz-${String(index).padStart(2, '0')}.jpg`;

function property(input: Omit<LuxuryProperty, 'isFictional'>): LuxuryProperty {
  return { ...input, isFictional: true };
}

const properties: LuxuryProperty[] = [
  property({
    id: 'P001',
    name: 'A World-Class Harbour Residence - Iconic Views, Unrivalled Position',
    displayAddress: '13 Queens Avenue',
    postcode: '2030',
    state: 'NSW',
    market: 'Vaucluse',
    type: 'House',
    inventoryType: 'On-market',
    listingMode: 'Featured home',
    status: 'Available',
    priceBand: '$40m-$48m',
    priceView: 'Expressions of Interest closing 4th June',
    accessTier: 'Senior-share',
    fitTags: ['Opera House views', 'Harbour Bridge', 'Private cul-de-sac'],
    features: { beds: 5, baths: 4, openSpaces: 4 },
    confidentiality: 'Confidential',
    heroImage: image(1),
    gallery: [image(1), image(2), image(3)],
    sourceUrl: 'https://www.blackdiamondz.com/',
    sourceLabel: 'Black Diamondz Featured Homes',
    sourceListingId: 'BDZ-1289',
    isOffMarket: false,
    clubAccessRequired: false,
    sourceSyncedAt: 'Today',
  }),
  property({
    id: 'P002',
    name: 'One Sydney Harbour | Rare North-Facing Residence',
    displayAddress: '61C/2 Watermans Quay',
    postcode: '2000',
    state: 'NSW',
    market: 'Barangaroo',
    type: 'Apartment',
    inventoryType: 'On-market',
    listingMode: 'Featured home',
    status: 'Briefing ready',
    priceBand: '$10m-$12m',
    priceView: 'For Sale',
    accessTier: 'Team-share',
    fitTags: ['One Sydney Harbour', 'North-facing', 'Opera House views'],
    features: { beds: 3, baths: 3, openSpaces: 2 },
    confidentiality: 'Standard',
    heroImage: image(4),
    gallery: [image(4), image(5), image(6)],
    sourceUrl: 'https://www.blackdiamondz.com/',
    sourceLabel: 'Black Diamondz Website CMS',
    sourceListingId: 'BDZ-1329',
    isOffMarket: false,
    clubAccessRequired: false,
    sourceSyncedAt: 'Today',
  }),
  property({
    id: 'P003',
    name: 'A grand California-inspired mega mansion',
    displayAddress: '2620-2622 Virginia Drive',
    postcode: '4212',
    state: 'QLD',
    market: 'Hope Island',
    type: 'House',
    inventoryType: 'On-market',
    listingMode: 'Featured home',
    status: 'Available',
    priceBand: '$14m-$22m',
    priceView: 'Contact Agent',
    accessTier: 'Team-share',
    fitTags: ['FIRB approved', '24-hour security estate', '12-car basement'],
    features: { beds: 7, baths: 7, parking: 12 },
    confidentiality: 'Standard',
    heroImage: image(5),
    gallery: [image(5), image(6), image(7)],
    sourceUrl: 'https://www.blackdiamondz.com/',
    sourceLabel: 'Black Diamondz Website CMS',
    sourceListingId: 'BDZ-1295',
    isOffMarket: false,
    clubAccessRequired: false,
    sourceSyncedAt: 'Today',
  }),
  property({
    id: 'P004',
    name: 'A Rare Generational Estate',
    displayAddress: 'Exclusive listing',
    postcode: '',
    state: 'NSW',
    market: 'Point Piper',
    type: 'House',
    inventoryType: 'Off-market',
    listingMode: 'Off-market',
    status: 'Private review',
    priceBand: 'Director brief only',
    priceView: 'Club Diamondz access required',
    accessTier: 'Director-only',
    fitTags: ['Exclusive listing', 'Point Piper', 'Generational estate'],
    features: { beds: 6, baths: 6, openSpaces: 4 },
    confidentiality: 'Restricted',
    heroImage: image(8),
    gallery: [image(8), image(1), image(2)],
    sourceUrl: 'https://www.blackdiamondz.com/',
    sourceLabel: 'Black Diamondz Off-Market',
    sourceListingId: 'BDZ-OFF-1325',
    isOffMarket: true,
    clubAccessRequired: true,
    sourceSyncedAt: 'Today',
  }),
  property({
    id: 'P005',
    name: 'Rare North-Facing Triple Lot: The Ultimate Deep Waterfront Estate',
    displayAddress: 'Exclusive listing',
    postcode: '',
    state: 'NSW',
    market: 'Cammeray',
    type: 'House',
    inventoryType: 'Off-market',
    listingMode: 'Off-market',
    status: 'Private review',
    priceBand: 'Director brief only',
    priceView: 'Members-only opportunity',
    accessTier: 'Director-only',
    fitTags: ['Deep waterfront', 'North-facing', 'Triple lot'],
    features: { beds: 6, baths: 5, openSpaces: 5 },
    confidentiality: 'Restricted',
    heroImage: image(2),
    gallery: [image(2), image(3), image(4)],
    sourceUrl: 'https://www.blackdiamondz.com/',
    sourceLabel: 'Black Diamondz Off-Market',
    sourceListingId: 'BDZ-OFF-1308',
    isOffMarket: true,
    clubAccessRequired: true,
    sourceSyncedAt: 'Today',
  }),
  property({
    id: 'P006',
    name: 'Beachside Bliss',
    displayAddress: 'Exclusive listing',
    postcode: '',
    state: 'NSW',
    market: 'Merewether',
    type: 'House',
    inventoryType: 'Off-market',
    listingMode: 'Off-market',
    status: 'Briefing ready',
    priceBand: 'Private guide',
    priceView: 'Login required',
    accessTier: 'Senior-share',
    fitTags: ['Beachside', 'Lifestyle', 'Club Diamondz'],
    features: { beds: 5, baths: 4, openSpaces: 2 },
    confidentiality: 'Confidential',
    heroImage: image(3),
    gallery: [image(3), image(4), image(5)],
    sourceUrl: 'https://www.blackdiamondz.com/',
    sourceLabel: 'Black Diamondz Off-Market',
    sourceListingId: 'BDZ-OFF-988',
    isOffMarket: true,
    clubAccessRequired: true,
    sourceSyncedAt: 'Today',
  }),
  property({
    id: 'P007',
    name: 'A Once-In-A-Generation Opportunity In Chiswick',
    displayAddress: 'Exclusive listing',
    postcode: '',
    state: 'NSW',
    market: 'Chiswick',
    type: 'House',
    inventoryType: 'Off-market',
    listingMode: 'Off-market',
    status: 'Private review',
    priceBand: 'Private guide',
    priceView: 'Club Diamondz access required',
    accessTier: 'Director-only',
    fitTags: ['Once-in-a-generation', 'Waterfront corridor', 'Discreet access'],
    features: { beds: 5, baths: 4, openSpaces: 3 },
    confidentiality: 'Restricted',
    heroImage: image(6),
    gallery: [image(6), image(7), image(8)],
    sourceUrl: 'https://www.blackdiamondz.com/',
    sourceLabel: 'Black Diamondz Off-Market',
    sourceListingId: 'BDZ-OFF-1264',
    isOffMarket: true,
    clubAccessRequired: true,
    sourceSyncedAt: 'Today',
  }),
  property({
    id: 'P008',
    name: 'Aureate Quay Residences',
    displayAddress: 'Barangaroo private release',
    postcode: '2000',
    state: 'NSW',
    market: 'Barangaroo',
    type: 'Developer release',
    inventoryType: 'Developer stock',
    listingMode: 'Developer release',
    status: 'Briefing ready',
    priceBand: '$7m-$16m',
    priceView: 'Private release',
    accessTier: 'Team-share',
    fitTags: ['Developer stock', 'International buyers', 'Concierge residence'],
    features: { beds: 3, baths: 3, openSpaces: 2 },
    confidentiality: 'Standard',
    heroImage: image(7),
    gallery: [image(7), image(8), image(1)],
    sourceUrl: 'https://www.blackdiamondz.com/',
    sourceLabel: 'Black Diamondz Developer Stock',
    sourceListingId: 'BDZ-DEV-001',
    isOffMarket: false,
    clubAccessRequired: false,
    sourceSyncedAt: 'Today',
  }),
  ...([
    ['P009', 'Bellevue Atelier', 'Bellevue Hill', 'Apartment', 'On-market', 'Featured home', 'Available', '$9m-$12m', 'Team-share', ['School zone', 'Boutique'], 'Standard'],
    ['P010', 'Mosman Cove Villa', 'Mosman', 'House', 'On-market', 'Featured home', 'Available', '$13m-$17m', 'Team-share', ['Family', 'Harbour', 'Schools'], 'Standard'],
    ['P011', 'Rose Bay Marina House', 'Rose Bay', 'House', 'On-market', 'Featured home', 'Private review', '$15m-$18m', 'Senior-share', ['Marina', 'Deepwater'], 'Confidential'],
    ['P012', 'Tamarama Edge House', 'Tamarama', 'House', 'On-market', 'Featured home', 'Available', '$16m-$20m', 'Team-share', ['Coastal', 'Architectural'], 'Standard'],
    ['P013', 'Byron Coast Retreat', 'Byron Bay', 'Estate', 'On-market', 'Featured home', 'Available', '$12m-$15m', 'Senior-share', ['Wellness', 'Guest pavilion'], 'Standard'],
    ['P014', 'Toorak Garden Residence', 'Toorak', 'House', 'On-market', 'Featured home', 'Available', '$14m-$18m', 'Team-share', ['Garden', 'Prestige'], 'Standard'],
    ['P015', 'South Yarra Sky Villa', 'South Yarra', 'Apartment', 'On-market', 'Featured home', 'Available', '$8m-$10m', 'Team-share', ['Apartment', 'Melbourne'], 'Standard'],
    ['P016', 'Brisbane Riverfront Penthouse', 'New Farm', 'Penthouse', 'Investment', 'Featured home', 'Available', '$6m-$8m', 'Team-share', ['Riverfront', 'Yield'], 'Standard'],
    ['P017', 'Noosa Headland House', 'Noosa Heads', 'House', 'On-market', 'Featured home', 'Available', '$10m-$14m', 'Team-share', ['Lifestyle', 'Coastal'], 'Standard'],
    ['P018', 'Hamilton Horizon Villa', 'Hamilton Island', 'Villa', 'On-market', 'Featured home', 'Available', '$9m-$12m', 'Team-share', ['Island', 'Holiday'], 'Standard'],
    ['P019', 'Secret Garden Estate', 'Vaucluse', 'Estate', 'Off-market', 'Off-market', 'Private review', '$22m-$28m', 'Director-only', ['Off-market', 'Compound'], 'Restricted'],
    ['P020', 'Harbourline Penthouse', 'Barangaroo', 'Penthouse', 'Off-market', 'Off-market', 'Briefing ready', '$17m-$21m', 'Senior-share', ['Off-market', 'Penthouse'], 'Confidential'],
    ['P021', 'Bellevue Compound', 'Bellevue Hill', 'Compound', 'Off-market', 'Off-market', 'Private review', '$18m-$25m', 'Director-only', ['Off-market', 'Schools'], 'Restricted'],
    ['P022', 'Mayfair Place Sydney', 'CBD fringe', 'Developer release', 'Developer stock', 'Developer release', 'Briefing ready', '$6m-$12m', 'Team-share', ['Developer stock', 'Pied-a-terre'], 'Standard'],
    ['P023', 'Marina Signature', 'Hope Island', 'Developer release', 'Developer stock', 'Developer release', 'Available', '$5m-$10m', 'Team-share', ['Marina', 'Golf'], 'Standard'],
    ['P024', 'Pacific Crown Residences', 'Gold Coast', 'Penthouse', 'Developer stock', 'Developer release', 'Available', '$8m-$14m', 'Team-share', ['Offshore prestige buyers', 'Views'], 'Standard'],
    ['P025', 'Carlton House Collection', 'Melbourne', 'Apartment', 'Investment', 'Featured home', 'Available', '$5m-$9m', 'Team-share', ['Art buyers', 'Yield'], 'Standard'],
  ] satisfies Array<[
    string,
    string,
    string,
    string,
    LuxuryProperty['inventoryType'],
    LuxuryProperty['listingMode'],
    LuxuryProperty['status'],
    string,
    LuxuryProperty['accessTier'],
    string[],
    LuxuryProperty['confidentiality'],
  ]>).map(([id, name, market, type, inventoryType, listingMode, status, priceBand, accessTier, fitTags, confidentiality], index) => property({
    id,
    name,
    displayAddress: name,
    postcode: '',
    state: ['Byron Bay', 'Noosa Heads', 'Hamilton Island', 'Hope Island', 'Gold Coast'].includes(market as string) ? 'QLD' : ['Toorak', 'South Yarra', 'Melbourne'].includes(market as string) ? 'VIC' : 'NSW',
    market,
    type,
    inventoryType: inventoryType as LuxuryProperty['inventoryType'],
    listingMode: listingMode as LuxuryProperty['listingMode'],
    status: status as LuxuryProperty['status'],
    priceBand,
    priceView: inventoryType === 'Off-market' ? 'Club Diamondz access required' : 'Contact Agent',
    accessTier: accessTier as LuxuryProperty['accessTier'],
    fitTags: fitTags as string[],
    features: { beds: 4 + (index % 3), baths: 3 + (index % 2), openSpaces: 2 + (index % 4) },
    confidentiality: confidentiality as LuxuryProperty['confidentiality'],
    heroImage: image((index % 8) + 1),
    gallery: [image((index % 8) + 1), image(((index + 1) % 8) + 1), image(((index + 2) % 8) + 1)],
    sourceUrl: 'https://www.blackdiamondz.com/',
    sourceLabel: inventoryType === 'Off-market' ? 'Black Diamondz Off-Market' : 'Black Diamondz Website CMS',
    sourceListingId: `BDZ-SEED-${id}`,
    isOffMarket: inventoryType === 'Off-market',
    clubAccessRequired: inventoryType === 'Off-market',
    sourceSyncedAt: 'Today',
  })),
];

const websiteSnapshot: WebsiteSnapshot = {
  id: 'BDZ-WEB-2026-05-03',
  source: 'Black Diamondz Website CMS',
  capturedAt: '2026-05-03',
  featuredTitle: 'Featured Homes in Australia',
  offMarketTitle: 'Off-Market Properties Only Available on Black Diamondz',
  propertyCount: properties.length,
  imageCount: 8,
  sourceUrl: 'https://www.blackdiamondz.com/',
};

const propertyMedia: PropertyMedia[] = properties.flatMap((item) =>
  item.gallery.map((url, index) => ({
    id: `MEDIA-${item.id}-${index + 1}`,
    propertyId: item.id,
    url,
    alt: `${item.name} image ${index + 1}`,
    sourceUrl: item.sourceUrl,
  })),
);

const clubEnquiries: ClubEnquiry[] = [
  { id: 'CLUB-001', clientId: 'C001', lane: 'Access', request: 'Request access to director-only Point Piper off-market estate.', status: 'Review', owner: 'Monika Tu', source: 'Club Diamondz' },
  { id: 'CLUB-002', clientId: 'C009', lane: 'Network', request: 'Needs legal, banking, and private wealth introductions before viewing.', status: 'Routed', owner: 'Concierge Desk', source: 'Private referral' },
  { id: 'CLUB-003', clientId: 'C019', lane: 'Events', request: 'Invite to harbour private preview and developer stock evening.', status: 'New', owner: 'Ava Sterling', source: 'Website chat' },
  { id: 'CLUB-004', clientId: 'C020', lane: 'Lifestyle', request: 'Relocation, wellness, and post-settlement lifestyle support.', status: 'New', owner: 'Concierge Desk', source: 'Club Diamondz' },
];

const siteSyncLog: SiteSyncLog[] = [
  { id: 'SYNC-001', provider: 'Black Diamondz Website CMS', action: 'website_snapshot_loaded', status: 'Completed', records: properties.length, createdAt: 'Today' },
];

const developerProjects: DeveloperProject[] = [
  ['D001', 'Aureate Quay Residences', 'Barangaroo', '2027', 'International downsizers', 18, 'Review'],
  ['D002', 'Bellevue Collection', 'Bellevue Hill', '2028', 'School-driven families', 11, 'Draft'],
  ['D003', 'Southbank Private Residences', 'Melbourne', '2027', 'Investors + lifestyle buyers', 27, 'Live'],
  ['D004', 'Harbour Atelier', 'Double Bay', '2028', 'Boutique prestige apartment buyers', 9, 'Review'],
  ['D005', 'Marina Signature', 'Hope Island', '2027', 'Boats / golfers / holiday-home buyers', 16, 'Live'],
  ['D006', 'River Gallery Residences', 'Brisbane', '2027', 'Yield + lifestyle investors', 22, 'Live'],
  ['D007', 'Pacific Crown Residences', 'Gold Coast', '2028', 'Offshore prestige buyers', 15, 'Draft'],
  ['D008', 'Mayfair Place Sydney', 'CBD fringe', '2026', 'International pied-a-terre buyers', 7, 'Review'],
  ['D009', 'Carlton House Collection', 'Melbourne', '2027', 'Younger wealth / art buyers', 12, 'Draft'],
  ['D010', 'Byron Sand Dunes Villas', 'Byron Bay', '2028', 'Wellness and second-home buyers', 8, 'Review'],
].map(([id, name, market, completion, buyerFit, availableStock, campaignStatus]) => ({
  id, name, market, completion, buyerFit, availableStock, campaignStatus,
})) as DeveloperProject[];

const propertyIds = properties.map((property) => property.id);

const matches: OpportunityMatch[] = clients.flatMap((client, clientIndex) =>
  propertyIds.slice(clientIndex % 5, (clientIndex % 5) + 4).map((propertyId, matchIndex) => {
    const property = properties.find((item) => item.id === propertyId) || properties[0];
    return {
      id: `M-${client.id}-${propertyId}`,
      clientId: client.id,
      propertyId,
      category: property.inventoryType,
      confidence: matchIndex === 0 ? 'High' : matchIndex === 1 ? 'Medium' : 'Low',
      intentBand: client.intentBand,
      reasonChips: [property.market, property.fitTags[0], client.preferences[0], client.corridor],
      conflicts: matchIndex === 2 ? ['Price band needs adviser confirmation'] : [],
      lastVerified: 'Today',
      outreachDraft: `Suggested private briefing for ${property.name}. Draft only: confirm consent and adviser approval before sending.`,
      status: matchIndex === 0 ? 'Suggested' : 'Viewed',
    };
  }),
);

const deals: Deal[] = [
  ['DP001', 'C001', 'P021', 'Private briefing sent', '$27m', 'Monika Tu', 'Awaiting director-approved disclosure list'],
  ['DP002', 'C005', 'P004', 'Viewing arranged', '$10.5m', 'Maya Lin', 'School tour timing'],
  ['DP003', 'C003', 'P006', 'Due diligence', '$11.8m', 'Luca Moretti', 'Body corporate pack'],
  ['DP004', 'C010', 'P023', 'Offer discussion', '$19m', 'Ava Sterling', 'Vendor privacy rule'],
  ['DP005', 'C008', 'P025', 'Qualified lead', '$9.2m', 'Maya Lin', 'Cross-border compliance FAQ'],
  ['DP006', 'C014', 'P012', 'Negotiation', '$8.6m', 'Luca Moretti', 'Settlement terms'],
  ['DP007', 'C019', 'P005', 'Contract stage', '$7.4m', 'Ava Sterling', 'Interior design intro consent'],
  ['DP008', 'C020', 'P010', 'Matched to opportunities', '$13.2m', 'Monika Tu', 'Byron viewing schedule'],
  ['DP009', 'C016', 'P008', 'Settlement', '$16.7m', 'Monika Tu', 'Marina berth due diligence'],
  ['DP010', 'C011', 'P022', 'Due diligence', '$23m', 'Monika Tu', 'Off-market evidence pack approval'],
].map(([id, clientId, propertyId, stage, value, owner, blocker]) => ({ id, clientId, propertyId, stage, value, owner, blocker })) as Deal[];

const concierge: ConciergeRequest[] = [
  ['CR001', 'C001', 'Airport arrival and harbour tour', 'Director', 'Open', 'Harbourline Relocation'],
  ['CR002', 'C005', 'Schooling shortlist', 'High', 'In progress', 'Pacific Education Advisory'],
  ['CR003', 'C003', 'Banking / FX introduction', 'High', 'Open', 'Meridian Wealth Circle'],
  ['CR004', 'C019', 'Interior design referral', 'Medium', 'Completed', 'Atelier Design Circle'],
  ['CR005', 'C009', 'Legal/accounting introduction', 'High', 'In progress', 'Jade Gate Legal Advisory'],
  ['CR006', 'C010', 'Private viewing transport', 'Medium', 'Open', 'Harbourline Relocation'],
  ['CR007', 'C017', 'Temporary accommodation', 'High', 'In progress', 'Harbourline Relocation'],
  ['CR008', 'C020', 'Relocation concierge', 'High', 'Open', 'Harbourline Relocation'],
  ['CR009', 'C016', 'Marina / berth enquiry', 'High', 'Open', 'Atlas Capital Introductions'],
  ['CR010', 'C014', 'Settlement gifting', 'Low', 'Pending approval', 'Atelier Design Circle'],
  ['CR011', 'C008', 'Due diligence document collection', 'Medium', 'In progress', 'Jade Gate Legal Advisory'],
  ['CR012', 'C002', 'Property management handoff', 'Medium', 'Completed', 'Black Diamondz PM'],
].map(([id, clientId, type, priority, status, partner]) => ({ id, clientId, type, priority, status, owner: 'Concierge Desk', partner })) as ConciergeRequest[];

const partners: IntroducerPartner[] = [
  ['R001', 'Eastern Harbour Private Office', 'Family office', 'Sydney / HK', 'Preferred'],
  ['R002', 'Jade Gate Legal Advisory', 'Legal', 'China / Australia', 'Established'],
  ['R003', 'Meridian Wealth Circle', 'Wealth adviser', 'Singapore / Australia', 'Preferred'],
  ['R004', 'Atlas Capital Introductions', 'Finance', 'UAE / Australia', 'Established'],
  ['R005', 'Harbourline Relocation', 'Relocation', 'Global', 'Preferred'],
  ['R006', 'Atelier Design Circle', 'Design', 'Sydney', 'Established'],
  ['R007', 'Pacific Education Advisory', 'Education', 'China / Australia', 'Preferred'],
  ['R008', 'Sovereign Developer Network', 'Developer introducer', 'Australia', 'New'],
].map(([id, name, type, corridor, trustLevel]) => ({ id, name, type, corridor, trustLevel })) as IntroducerPartner[];

const channels: Channel[] = ['Email', 'WhatsApp', 'WeCom', 'Instagram', 'Website chat', 'Phone note'];
const conversations: ConversationThread[] = Array.from({ length: 48 }, (_, index) => {
  const client = clients[index % clients.length];
  const channel = channels[index % channels.length];
  return {
    id: `TH-${String(index + 1).padStart(3, '0')}`,
    clientId: client.id,
    channel,
    subject: `${client.name} ${channel} preference update`,
    summary: `${client.persona} discussed ${client.preferences[index % client.preferences.length].toLowerCase()} and next steps for ${client.priorityMarkets[0]}.`,
    translationRequired: channel === 'WeCom',
    linkedObject: index % 3 === 0 ? 'Matching Engine' : index % 3 === 1 ? 'Deal Pipeline' : 'Concierge',
    status: index % 5 === 0 ? 'Waiting' : 'Open',
  };
});

const campaigns: Campaign[] = [
  ['CAM001', 'Sydney Harbour Private Briefing', 'China-Sydney', 'Chinese', 'Website', '18%', 'Live'],
  ['CAM002', 'London to Sydney Branded Residences', 'London-Sydney', 'English', 'Campaign', '9%', 'Review'],
  ['CAM003', 'Dubai to Australia Lifestyle Corridor', 'UAE-Australia', 'English', 'WhatsApp', '14%', 'Live'],
  ['CAM004', 'Developer Stock Preview', 'Singapore-Australia', 'Bilingual', 'Email', '12%', 'Draft'],
  ['CAM005', 'Off-market Harbour Collection', 'Sydney local', 'English', 'Referral', '22%', 'Review'],
].map(([id, name, corridor, language, source, conversion, status]) => ({ id, name, corridor, language, source, conversion, status })) as Campaign[];

const knowledgeSources: KnowledgeSource[] = [
  ['KB001', 'Sydney Harbour private briefing SOP', 'SOP', 'Sydney', 'High', 'Today'],
  ['KB002', 'Chinese buyer FAQ: privacy and FIRB', 'FAQ', 'China-Sydney', 'High', 'Today'],
  ['KB003', 'Barangaroo developer stock brochure', 'Brochure', 'Sydney', 'Medium', 'Yesterday'],
  ['KB004', 'Luxury market corridor report Q2', 'Market report', 'Global', 'High', 'Yesterday'],
  ['KB005', 'Concierge partner handoff rules', 'Concierge partner', 'Global', 'High', 'Today'],
  ['KB006', 'Director briefing email template', 'Email template', 'Sydney', 'High', 'Today'],
].map(([id, title, type, corridor, confidence, indexedAt]) => ({ id, title, type, corridor, confidence, indexedAt })) as KnowledgeSource[];

const agentNames: Array<[string, string, string[]]> = [
  ['Website Concierge Agent', 'Converts website visitors into enriched leads.', ['Website', 'CRM']],
  ['Email Intelligence Agent', 'Summarises email threads and drafts source-backed replies.', ['Email', 'CRM']],
  ['WeChat Relationship Agent', 'Translates and maintains Chinese-market relationship continuity.', ['WeCom', 'Knowledge Base']],
  ['WhatsApp Follow-up Agent', 'Drafts high-touch follow-ups and reminders.', ['WhatsApp', 'Calendar']],
  ['Social Media Lead Agent', 'Ingests Instagram and social enquiries.', ['Instagram', 'Campaigns']],
  ['Client Profile Enrichment Agent', 'Suggests profile updates from conversations and behaviour.', ['CRM', 'Conversations']],
  ['Buyer Intent Detection Agent', 'Maintains explainable intent bands and reason chips.', ['Signals', 'CRM']],
  ['Luxury Property Matching Agent', 'Matches buyers to on-market opportunities.', ['CRM', 'Inventory']],
  ['Off-Market Opportunity Agent', 'Suggests discreet candidates for restricted assets.', ['Off-market', 'CRM']],
  ['Developer Stock Matching Agent', 'Matches buyers to projects and unsold units.', ['Developer stock', 'CRM']],
  ['Investment Opportunity Agent', 'Compares investor preferences to yield and growth inventory.', ['Investor profiles', 'Inventory']],
  ['Deal Flow Automation Agent', 'Keeps deals moving through stage nudges and next actions.', ['Deals', 'Tasks']],
  ['Concierge Operations Agent', 'Routes lifestyle requests and partner handoffs.', ['Concierge', 'Partners']],
  ['Director Briefing Agent', 'Produces morning and pre-meeting briefing packs.', ['CRM', 'Deals', 'Reports']],
  ['Campaign Intelligence Agent', 'Summarises channel performance and source quality.', ['Campaigns', 'Social']],
  ['CRM Hygiene Agent', 'Finds duplicates, stale records, and missing fields.', ['CRM']],
  ['Compliance and Consent Guardrail Agent', 'Blocks risky AI and data usage.', ['Privacy', 'Audit']],
  ['Knowledge Base / RAG Agent', 'Answers only from approved source material.', ['Knowledge Base']],
];

const aiAgents: AiAgent[] = agentNames.map(([name, purpose, channels], index) => ({
  id: `AG-${String(index + 1).padStart(3, '0')}`,
  name,
  purpose,
  status: index % 7 === 0 ? 'Attention' : 'Active',
  channels,
  lastRun: index % 3 ? 'Today' : 'Yesterday',
  suggestedActions: ['Review sourced draft', 'Open linked record', 'Confirm approval path'],
  confidence: index % 4 === 0 ? 'Medium' : 'High',
  confidenceReason: index % 4 === 0 ? 'Needs adviser confirmation on one source.' : 'All required source records were present.',
  approvalRequired: !['Buyer Intent Detection Agent', 'Campaign Intelligence Agent', 'Knowledge Base / RAG Agent'].includes(name),
  dataSources: channels,
  exampleOutput: `${name} prepared a source-backed suggestion and held it for human review.`,
}));

const approvals: ApprovalItem[] = Array.from({ length: 36 }, (_, index) => {
  const client = clients[index % clients.length];
  const agent = aiAgents[index % aiAgents.length];
  return {
    id: `APR-${String(index + 1).padStart(3, '0')}`,
    agent: agent.name,
    targetType: index % 2 ? 'client' : 'match',
    targetId: index % 2 ? client.id : matches[index % matches.length].id,
    output: `Draft for ${client.name}: private, source-backed follow-up held for adviser approval. No message has been sent.`,
    confidence: index % 5 === 0 ? 'Medium' : 'High',
    sources: ['Client profile', 'Conversation thread', 'Approved knowledge source'],
    status: index % 6 === 0 ? 'Approved' : 'Drafted',
    createdAt: 'Today',
  };
});

const integrations: Integration[] = [
  ['Black Diamondz Website CMS', 'Connected', 'Featured homes, off-market previews, Club Diamondz enquiries, and property media snapshot', ['properties:read', 'media:read', 'club_enquiries:read']],
  ['Website forms / chat', 'Connected', 'Primary lead capture and concierge entry', ['lead:create', 'chat:read']],
  ['Email', 'Connected', 'Adviser and shared inbox intelligence', ['messages:read', 'approved_sends:write']],
  ['WhatsApp Business', 'Demo connector', 'High-touch follow-up drafts and delivery status simulation', ['messages:read', 'approved_sends:write']],
  ['WeCom / WeChat path', 'Demo connector', 'Chinese-market relationship continuity', ['messages:read', 'translation:write'], 'Cross-border connector requires legal review before live activation.'],
  ['Instagram messaging', 'Demo connector', 'Social lead capture and attribution', ['messages:read', 'campaign:read']],
  ['Calendar', 'Connected', 'Private viewing and director briefing scheduling', ['events:read', 'events:write']],
  ['REA / Domain', 'Demo connector', 'Listing and enquiry source monitoring', ['listings:read', 'leads:read']],
  ['Developer stock feeds', 'Demo connector', 'Project and unit availability import', ['stock:read']],
  ['Document storage', 'Connected', 'Brochures, due diligence, and consented packs', ['files:read', 'files:write']],
  ['Vector database', 'Demo connector', 'Private RAG retrieval over approved sources', ['embeddings:read']],
].map(([label, status, purpose, scopes, crossBorderCaution], index) => ({
  id: `INT-${String(index + 1).padStart(3, '0')}`,
  label,
  status,
  purpose,
  scopes,
  crossBorderCaution,
})) as Integration[];

const metrics: Metric[] = [
  { id: 'm1', label: 'Club Diamondz access requests', value: '4', trend: 'Access, Network, Events, Lifestyle', tone: 'warn' },
  { id: 'm2', label: 'Featured inventory value', value: '$156m+', trend: 'website snapshot loaded', tone: 'good' },
  { id: 'm3', label: 'Off-market matches', value: '28', trend: 'director-only review', tone: 'warn' },
  { id: 'm4', label: 'AI approvals pending', value: '30', trend: '0 sent automatically', tone: 'neutral' },
  { id: 'm5', label: 'Concierge completion', value: '67%', trend: '4 exceptions', tone: 'warn' },
  { id: 'm6', label: 'Campaign conversion', value: '14%', trend: 'Harbour campaign leading', tone: 'good' },
  { id: 'm7', label: 'Average response time', value: '11m', trend: 'premium SLA met', tone: 'good' },
  { id: 'm8', label: 'Audit coverage', value: '100%', trend: 'sensitive actions logged', tone: 'good' },
  { id: 'm9', label: 'Developer stock matches', value: '42', trend: '6 ready for briefing', tone: 'neutral' },
  { id: 'm10', label: 'Settlement pipeline', value: '$40.8m', trend: '2 deals inside 30 days', tone: 'good' },
];

export function createInitialState(): DemoState {
  return {
    schemaVersion: STATE_SCHEMA_VERSION,
    workspace: {
      product: 'Black Diamondz Intelligence Platform',
      organisation: 'Black Diamondz Group',
      user: actor,
      role: 'Director Office',
      isDemoFictional: true,
    },
    sequence: 1000,
    selectedClientId: 'C001',
    metrics,
    clients,
    leads,
    properties,
    websiteSnapshot,
    propertyMedia,
    clubEnquiries,
    siteSyncLog,
    matches,
    deals,
    conversations,
    concierge,
    developerProjects,
    partners,
    campaigns,
    knowledgeSources,
    aiAgents,
    approvals,
    integrations,
    notifications: [
      { id: 'N001', title: 'Director briefing ready', body: 'Aurelia Chen has a director-only shortlist awaiting review.', read: false },
      { id: 'N002', title: 'Consent pending', body: 'Off-market evidence share requires approval before outreach.', read: false },
    ],
    auditLogs: [
      { id: 'AUD-001', action: 'workspace_seeded', objectType: 'workspace', objectId: 'black-diamondz', actor, createdAt: now() },
      { id: 'AUD-002', action: 'approval_queue_opened', objectType: 'ai_approval', objectId: 'APR-001', actor, createdAt: now() },
    ],
  };
}

export function loadState(): DemoState {
  const fallback = createInitialState();
  if (typeof window === 'undefined') return fallback;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return fallback;
    const parsed = JSON.parse(stored) as Partial<DemoState>;
    if (parsed.schemaVersion !== STATE_SCHEMA_VERSION) return fallback;
    if (!parsed.websiteSnapshot?.featuredTitle) return fallback;
    if (!parsed.properties?.every((property) => property.heroImage && property.displayAddress)) return fallback;
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

export function saveState(state: DemoState) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState(): DemoState {
  if (typeof window !== 'undefined') window.localStorage.removeItem(STORAGE_KEY);
  return createInitialState();
}

export function audit(state: DemoState, action: string, objectType: string, objectId: string): DemoState {
  const nextSequence = state.sequence + 1;
  const log: AuditLog = {
    id: id('AUD', nextSequence),
    action,
    objectType,
    objectId,
    actor: state.workspace.user,
    createdAt: now(),
  };
  return {
    ...state,
    sequence: nextSequence,
    auditLogs: [log, ...state.auditLogs].slice(0, 100),
  };
}

export function addNotification(state: DemoState, title: string, body: string): DemoState {
  const nextSequence = state.sequence + 1;
  const notification: NotificationItem = { id: id('N', nextSequence), title, body, read: false };
  return {
    ...state,
    sequence: nextSequence,
    notifications: [notification, ...state.notifications].slice(0, 20),
  };
}

export function addApproval(
  state: DemoState,
  agent: string,
  targetType: string,
  targetId: string,
  output: string,
  sources: string[],
): DemoState {
  const nextSequence = state.sequence + 1;
  const approval: ApprovalItem = {
    id: id('APR', nextSequence),
    agent,
    targetType,
    targetId,
    output,
    confidence: 'High',
    sources,
    status: 'Drafted',
    createdAt: 'Just now',
  };
  return addNotification(audit({
    ...state,
    sequence: nextSequence,
    approvals: [approval, ...state.approvals],
  }, 'ai_draft_created', targetType, targetId), 'Draft waiting for approval', `${agent} created a source-backed draft.`);
}

export function updateApproval(state: DemoState, approvalId: string, status: ApprovalItem['status']): DemoState {
  const next = {
    ...state,
    approvals: state.approvals.map((approval) => approval.id === approvalId ? { ...approval, status } : approval),
  };
  return addNotification(audit(next, `ai_draft_${status.toLowerCase()}`, 'ai_approval', approvalId), `Draft ${status.toLowerCase()}`, 'The approval queue and audit log were updated.');
}

export function simulateSend(state: DemoState, objectType: string, objectId: string): DemoState {
  return addNotification(audit(state, 'simulated_external_send', objectType, objectId), 'Send simulated', 'No external system was contacted.');
}

export function simulateExport(state: DemoState, objectType: string, objectId: string): DemoState {
  return addNotification(audit(state, 'simulated_export_created', objectType, objectId), 'Export simulated', 'A local audit record was created.');
}

export function simulateWebsiteSync(state: DemoState): DemoState {
  const nextSequence = state.sequence + 1;
  const sync: SiteSyncLog = {
    id: id('SYNC', nextSequence),
    provider: 'Black Diamondz Website CMS',
    action: 'website_cms_sync_simulated',
    status: 'Completed',
    records: state.properties.length + state.clubEnquiries.length,
    createdAt: now(),
  };
  return addNotification(audit({
    ...state,
    sequence: nextSequence,
    siteSyncLog: [sync, ...state.siteSyncLog].slice(0, 20),
    websiteSnapshot: {
      ...state.websiteSnapshot,
      capturedAt: 'Just now',
      propertyCount: state.properties.length,
      imageCount: state.propertyMedia.length,
    },
  }, 'website_cms_sync_simulated', 'integration', 'Black Diamondz Website CMS'), 'Website CMS sync simulated', 'Featured homes, off-market previews, media, and Club Diamondz enquiries refreshed locally.');
}

export function simulateAllClientOutreach(state: DemoState): DemoState {
  const confidenceRank: Record<ConfidenceBand, number> = { High: 0, Medium: 1, Low: 2 };
  let nextSequence = state.sequence;
  const createdApprovals: ApprovalItem[] = [];
  const createdAuditLogs: AuditLog[] = [];

  state.clients.forEach((client) => {
    const bestMatch = [...state.matches]
      .filter((match) => match.clientId === client.id)
      .sort((a, b) => confidenceRank[a.confidence] - confidenceRank[b.confidence])[0];
    if (!bestMatch) return;

    const property = state.properties.find((item) => item.id === bestMatch.propertyId);
    nextSequence += 1;
    createdApprovals.push({
      id: id('APR', nextSequence),
      agent: 'Luxury Property Matching Agent',
      targetType: 'match',
      targetId: bestMatch.id,
      output: `Draft for ${client.name}: introduce ${property?.name || 'the matched private asset'} as a source-backed opportunity. Confirm consent, adviser approval, and audience before any external share.`,
      confidence: bestMatch.confidence,
      sources: ['Client profile', 'Property inventory', 'Engagement signals'],
      status: 'Drafted',
      createdAt: 'Just now',
    });
    createdAuditLogs.push({
      id: id('AUD', nextSequence),
      action: 'ai_draft_created',
      objectType: 'match',
      objectId: bestMatch.id,
      actor: state.workspace.user,
      createdAt: now(),
    });
  });

  return addNotification(audit({
    ...state,
    sequence: nextSequence,
    approvals: [...createdApprovals, ...state.approvals],
    auditLogs: [...createdAuditLogs, ...state.auditLogs].slice(0, 150),
  }, 'all_client_outreach_simulated', 'matching_engine', 'all-clients'), 'All-client outreach drafted', `${createdApprovals.length} outreach drafts are waiting for human approval. No external sends were made.`);
}

export function nextDealStage(stage: Deal['stage']): Deal['stage'] {
  const stages: Deal['stage'][] = [
    'Qualified lead',
    'Matched to opportunities',
    'Private briefing sent',
    'Viewing arranged',
    'Due diligence',
    'Offer discussion',
    'Negotiation',
    'Contract stage',
    'Settlement',
    'Post-settlement concierge',
  ];
  return stages[Math.min(stages.indexOf(stage) + 1, stages.length - 1)];
}
