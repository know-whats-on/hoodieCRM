export type IntentBand = 'Exploratory' | 'Warming' | 'Active' | 'High Intent' | 'Offer Ready';
export type ConfidenceBand = 'High' | 'Medium' | 'Low';
export type InventoryType = 'On-market' | 'Off-market' | 'Developer stock' | 'Investment';
export type Channel = 'Email' | 'WhatsApp' | 'WeCom' | 'Instagram' | 'Website chat' | 'Phone note' | 'Internal note';

export interface ClientProfile {
  id: string;
  name: string;
  persona: string;
  corridor: string;
  budget: string;
  priorityMarkets: string[];
  channelPreference: string;
  language: 'English' | 'Chinese' | 'Bilingual';
  intentBand: IntentBand;
  adviser: string;
  privacyLevel: 'Standard' | 'Discreet' | 'Director-only';
  consentStatus: 'Granted' | 'Pending' | 'Revoked';
  preferences: string[];
  signals: EngagementSignal[];
  isFictional: true;
}

export interface EngagementSignal {
  id: string;
  label: string;
  source: Channel | 'Website' | 'Campaign' | 'Viewing';
  strength: IntentBand;
  lastUpdated: string;
}

export interface Lead {
  id: string;
  name: string;
  source: Channel | 'Referral' | 'Campaign';
  intentBand: IntentBand;
  nextAction: string;
  owner: string;
  corridor: string;
  isFictional: true;
}

export interface LuxuryProperty {
  id: string;
  name: string;
  displayAddress: string;
  postcode: string;
  state: string;
  market: string;
  type: string;
  inventoryType: InventoryType;
  listingMode: 'Featured home' | 'Off-market' | 'Developer release' | 'International';
  status: 'Available' | 'Private review' | 'Under offer' | 'Briefing ready';
  priceBand: string;
  priceView: string;
  accessTier: 'Team-share' | 'Senior-share' | 'Director-only';
  fitTags: string[];
  features: {
    beds?: number;
    baths?: number;
    parking?: number;
    openSpaces?: number;
  };
  confidentiality: 'Standard' | 'Confidential' | 'Restricted';
  heroImage: string;
  gallery: string[];
  sourceUrl: string;
  sourceLabel: string;
  sourceListingId: string;
  isOffMarket: boolean;
  clubAccessRequired: boolean;
  sourceSyncedAt: string;
  isFictional: true;
}

export interface OpportunityMatch {
  id: string;
  clientId: string;
  propertyId: string;
  category: InventoryType;
  confidence: ConfidenceBand;
  intentBand: IntentBand;
  reasonChips: string[];
  conflicts: string[];
  lastVerified: string;
  outreachDraft: string;
  status: 'Suggested' | 'Briefed' | 'Rejected' | 'Viewed';
}

export interface Deal {
  id: string;
  clientId: string;
  propertyId: string;
  stage:
    | 'Qualified lead'
    | 'Matched to opportunities'
    | 'Private briefing sent'
    | 'Viewing arranged'
    | 'Due diligence'
    | 'Offer discussion'
    | 'Negotiation'
    | 'Contract stage'
    | 'Settlement'
    | 'Post-settlement concierge';
  value: string;
  owner: string;
  blocker: string;
}

export interface ConversationThread {
  id: string;
  clientId: string;
  channel: Channel;
  subject: string;
  summary: string;
  translationRequired: boolean;
  linkedObject: string;
  status: 'Open' | 'Waiting' | 'Resolved';
}

export interface ConciergeRequest {
  id: string;
  clientId: string;
  type: string;
  priority: 'Low' | 'Medium' | 'High' | 'Director';
  status: 'Open' | 'In progress' | 'Completed' | 'Pending approval';
  owner: string;
  partner: string;
}

export interface DeveloperProject {
  id: string;
  name: string;
  market: string;
  completion: string;
  buyerFit: string;
  availableStock: number;
  campaignStatus: 'Draft' | 'Live' | 'Review';
}

export interface IntroducerPartner {
  id: string;
  name: string;
  type: string;
  corridor: string;
  trustLevel: 'New' | 'Established' | 'Preferred';
}

export interface Campaign {
  id: string;
  name: string;
  corridor: string;
  language: 'English' | 'Chinese' | 'Bilingual';
  source: string;
  conversion: string;
  status: 'Draft' | 'Live' | 'Review';
}

export interface KnowledgeSource {
  id: string;
  title: string;
  type: 'Brochure' | 'Market report' | 'SOP' | 'FAQ' | 'Concierge partner' | 'Email template';
  corridor: string;
  confidence: ConfidenceBand;
  indexedAt: string;
}

export interface AiAgent {
  id: string;
  name: string;
  purpose: string;
  status: 'Active' | 'Draft' | 'Attention' | 'Paused';
  channels: string[];
  lastRun: string;
  suggestedActions: string[];
  confidence: ConfidenceBand;
  confidenceReason: string;
  approvalRequired: boolean;
  dataSources: string[];
  exampleOutput: string;
}

export interface ApprovalItem {
  id: string;
  agent: string;
  targetType: string;
  targetId: string;
  output: string;
  confidence: ConfidenceBand;
  sources: string[];
  status: 'Drafted' | 'Approved' | 'Rejected' | 'Escalated';
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  objectType: string;
  objectId: string;
  actor: string;
  createdAt: string;
}

export interface Integration {
  id: string;
  label: string;
  status: 'Connected' | 'Demo connector' | 'Not connected' | 'Attention';
  purpose: string;
  scopes: string[];
  crossBorderCaution?: string;
}

export interface WebsiteSnapshot {
  id: string;
  source: 'Black Diamondz Website CMS';
  capturedAt: string;
  featuredTitle: string;
  offMarketTitle: string;
  propertyCount: number;
  imageCount: number;
  sourceUrl: string;
}

export interface PropertyMedia {
  id: string;
  propertyId: string;
  url: string;
  alt: string;
  sourceUrl: string;
}

export interface ClubEnquiry {
  id: string;
  clientId: string;
  lane: 'Access' | 'Network' | 'Events' | 'Lifestyle';
  request: string;
  status: 'New' | 'Review' | 'Routed' | 'Completed';
  owner: string;
  source: 'Club Diamondz' | 'Website chat' | 'Private referral';
}

export interface SiteSyncLog {
  id: string;
  provider: 'Black Diamondz Website CMS';
  action: string;
  status: 'Completed' | 'Review' | 'Failed';
  records: number;
  createdAt: string;
}

export interface Metric {
  id: string;
  label: string;
  value: string;
  trend: string;
  tone: 'neutral' | 'good' | 'warn' | 'risk';
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  read: boolean;
}

export interface DemoState {
  schemaVersion: number;
  workspace: {
    product: 'Black Diamondz Intelligence Platform';
    organisation: 'Black Diamondz Group';
    user: string;
    role: string;
    isDemoFictional: true;
  };
  sequence: number;
  selectedClientId: string;
  metrics: Metric[];
  clients: ClientProfile[];
  leads: Lead[];
  properties: LuxuryProperty[];
  websiteSnapshot: WebsiteSnapshot;
  propertyMedia: PropertyMedia[];
  clubEnquiries: ClubEnquiry[];
  siteSyncLog: SiteSyncLog[];
  matches: OpportunityMatch[];
  deals: Deal[];
  conversations: ConversationThread[];
  concierge: ConciergeRequest[];
  developerProjects: DeveloperProject[];
  partners: IntroducerPartner[];
  campaigns: Campaign[];
  knowledgeSources: KnowledgeSource[];
  aiAgents: AiAgent[];
  approvals: ApprovalItem[];
  auditLogs: AuditLog[];
  integrations: Integration[];
  notifications: NotificationItem[];
}
