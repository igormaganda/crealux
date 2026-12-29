export type VerticalId = 'beaute' | 'mode' | 'associations' | 'commerces';
export type PackId = 'essentiel' | 'croissance' | 'studio';
export type TimezoneId = 'Africa/Dakar' | 'Africa/Abidjan' | 'Europe/Paris';
export type ChannelId = 'Instagram' | 'TikTok' | 'Facebook' | 'LinkedIn';
export type PostStatus =
  | 'brouillon'
  | 'en_attente'
  | 'valide'
  | 'programme'
  | 'publie'
  | 'echec';

export type ViewDataState = 'populated' | 'empty' | 'error';

export type AppRoute =
  | { zone: 'front'; page: 'home' }
  | { zone: 'front'; page: 'reseaux' }
  | { zone: 'front'; page: 'vertical'; vertical: VerticalId }
  | { zone: 'front'; page: 'registre' }
  | { zone: 'front'; page: 'checkout'; vertical: VerticalId; pack: PackId }
  | { zone: 'auth'; page: 'auth'; mode: 'login' | 'signup'; vertical?: VerticalId }
  | {
      zone: 'member';
      tab:
        | 'dashboard'
        | 'kit'
        | 'marronniers'
        | 'campagnes'
        | 'planning'
        | 'reseaux'
        | 'messagerie'
        | 'abonnement'
        | 'donnees';
    }
  | { zone: 'backoffice'; section: 'staff' | 'admin' }
  | { zone: 'system'; page: 'design-system' };

export interface PlanItem {
  id: string;
  vertical: VerticalId;
  pack: PackId;
  name: string;
  tagline: string;
  priceEur: number;
  priceFcfa: number;
  postsPerMonth: number;
  marronniersIncluded: number;
  channels: number;
  campaigns: number;
  popular?: boolean;
  version: number;
  updatedAt: string;
}

export interface VerticalMeta {
  id: VerticalId;
  label: string;
  monoLabel: string;
  shortPromise: string;
  heroLine1: string;
  heroLine2: string;
  heroSub: string;
  ctaLabel: string;
  image: string;
  sampleCaption: string;
  workflowTabs: {
    id: string;
    label: string;
    title: string;
    channel: ChannelId;
    format: string;
    body: string;
    source: string;
    engine: 'IA' | 'REPLI DÉTERMINISTE';
  }[];
  testimonial: {
    quote: string;
    name: string;
    role: string;
    city: string;
    avatar: string;
  };
  marronniers: {
    date: string;
    title: string;
    source: string;
    country: string;
    channel: ChannelId;
  }[];
  faq: { q: string; a: string }[];
}

export interface BrandAsset {
  id: string;
  name: string;
  type: 'logo' | 'photo';
  sizeLabel: string;
  license: string;
  uploadedAt: string;
  previewUrl?: string;
}

export interface BrandVersion {
  version: number;
  savedAt: string;
  name: string;
  city: string;
  country: string;
  timezone: TimezoneId;
  primaryColor: string;
  secondaryColor: string;
  fontStyle: string;
  tone: string;
  logoMode: 'monogram' | 'upload';
  monogramText: string;
  logoDataUrl?: string;
  note: string;
}

export interface MarronnierPost {
  id: string;
  title: string;
  dateLabel: string;
  source: string;
  channel: ChannelId;
  format: string;
  status: PostStatus;
  caption: string;
  hashtags: string[];
  visualTone: 'terracotta' | 'cream' | 'slate' | 'photo';
  imageUrl?: string;
  scheduledAt?: string;
  timezone?: TimezoneId;
  rejectionReason?: string;
  engine: 'IA' | 'REPLI DÉTERMINISTE';
  validatedBy?: string;
  validatedAt?: string;
}

export interface CampaignDeliverable {
  channel: ChannelId;
  format: string;
  dimensions: string;
  isCarousel?: boolean;
  slides?: string[];
  autoPublishStatus: 'pret_auto' | 'en_attente_api' | 'export_manuel' | 'publie_auto';
  statusNote: string;
}

export interface CampaignItem {
  id: string;
  name: string;
  objective: string;
  brief: string;
  tone: string;
  channel: ChannelId; // Primary channel (backward compatibility)
  channels?: ChannelId[]; // Default: ['Facebook', 'Instagram', 'TikTok']
  isPromo?: boolean; // Automatically adds Instagram Carousel 4:5 (5 slides)
  deliverables?: CampaignDeliverable[];
  autoPublish?: boolean; // Auto-publish on connected company social pages after human validation
  autoPublishedChannels?: ChannelId[];
  orgName?: string;
  targetMonth?: string; // YYYY-MM (e.g., '2027-03')
  status: PostStatus;
  engine: 'IA' | 'REPLI DÉTERMINISTE';
  generatedCopy: string;
  scheduledAt?: string;
  timezone?: TimezoneId;
  rendersCount: number;
  imageUrl?: string;
  createdAt: string;
}

export interface PlanningEvent {
  id: string;
  day: number; // Day of month
  dateIso: string; // YYYY-MM-DD
  title: string;
  channel: ChannelId; // Primary channel (backward compatibility)
  channels?: ChannelId[]; // Multi-platform display in Planning
  isPromo?: boolean; // Marks promo dates (IG Carousel badge)
  autoPublish?: boolean;
  time: string;
  timezone: TimezoneId;
  source: string;
  state: 'suggestion' | 'acceptee' | 'programmee' | 'ecartee';
  isClientEvent?: boolean;
}

export interface SocialConnector {
  channel: ChannelId;
  connected: boolean;
  statusLabel: string;
  reason: string;
  handle: string;
  profileUrl: string;
  lastCheck: string;
}

export interface PaymentRecord {
  id: string;
  date: string;
  amountEur: number;
  amountFcfa: number;
  provider: 'Stripe' | 'Wave' | 'Orange Money';
  status: 'paye' | 'en_attente' | 'echec';
  packLabel: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  detail: string;
}

export interface AdminClientOrg {
  id: string;
  name: string;
  vertical: VerticalId;
  pack: PackId;
  city: string;
  country: string;
  timezone: TimezoneId;
  status: 'actif' | 'onboarding' | 'suspendu';
  quotaUsed: number;
  quotaTotal: number;
  charteVersion: number;
  members: number;
  createdAt: string;
  lastValidation: string;
}

export interface StaffIncident {
  id: string;
  severity: 'haute' | 'moyenne' | 'faible';
  channel: ChannelId | 'Système';
  orgName: string;
  summary: string;
  detail: string;
  openedAt: string;
  status: 'ouvert' | 'en_cours' | 'resolu';
}

export interface NotificationToast {
  id: string;
  message: string;
  tone: 'neutral' | 'live' | 'danger';
}

export interface MessagingSettings {
  whatsappPhone: string;
  whatsappGroupLabel: string;
  telegramHandle: string;
  telegramChannelUrl: string;
  preferredChannel: 'whatsapp' | 'telegram';
  digestDay: string;
  digestTime: string;
  timezone: TimezoneId;
  notifyNewDrafts: boolean;
  notifyReminder48h: boolean;
  notifyValidationReceipt: boolean;
  notifyPublishFailure: boolean;
  notifyWeeklyDigest: boolean;
}

export interface MessageLogEntry {
  id: string;
  channel: 'whatsapp' | 'telegram';
  kind: 'validation' | 'lot' | 'planning' | 'devis' | 'kit' | 'commande';
  recipient: string;
  summary: string;
  createdAt: string;
  mode: 'lien_direct' | 'copie' | 'simulation_commande';
}

export interface PlatformConfig {
  brandName: string;
  supportEmail: string;
  defaultTimezone: TimezoneId;
  foundersOfferEnabled: boolean;
  foundersDiscountPct: number;
  foundersSlotsTotal: number;
  foundersSlotsUsed: number;
  publicSignupsEnabled: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  stripeEnabled: boolean;
  waveEnabled: boolean;
  orangeMoneyEnabled: boolean;
  defaultEngine: 'IA' | 'REPLI DÉTERMINISTE';
  monthlyAiBudgetEur: number;
  humanValidationRequired: boolean;
}

export interface SeoPageConfig {
  id: string;
  routeLabel: string;
  path: string;
  title: string;
  description: string;
  ogImage: string;
  indexable: boolean;
  updatedAt: string;
}

export interface PromoCodeItem {
  id: string;
  code: string;
  discountType: 'percent' | 'fixed_eur';
  discountValue: number;
  targetVertical: 'all' | VerticalId;
  uses: number;
  maxUses: number;
  expiresAt: string;
  active: boolean;
}

export interface RevenueMonthPoint {
  month: string;
  revenueEur: number;
  revenueFcfa: number;
  signups: number;
  churned: number;
}

