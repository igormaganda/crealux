import { CampaignDeliverable, CampaignItem, ChannelId, SocialConnector } from '../types';
import { SocialGlyphId } from '../components/storefront/SocialEcosystemSection';
import { IMAGES } from '../data/crealuxData';

export interface CampaignVisualPreset {
  id: string;
  label: string;
  url: string;
}

export const CAMPAIGN_VISUAL_PRESETS: CampaignVisualPreset[] = [
  { id: 'serum', label: 'Sérum Baobab', url: IMAGES.campaignSerum },
  { id: 'abidjan', label: 'Boutique Abidjan', url: IMAGES.campaignAbidjan },
  { id: 'korite', label: 'Coffret Korité', url: IMAGES.campaignKorite },
  { id: 'tabaski', label: 'Duo Tabaski', url: IMAGES.campaignTabaski },
  { id: 'beaute', label: 'Rituel beauté', url: IMAGES.beaute },
  { id: 'atelier', label: 'Flat-lay atelier', url: IMAGES.atelierFlatlay },
  { id: 'commerces', label: 'Comptoir boutique', url: IMAGES.commerces },
  { id: 'mode', label: 'Lookbook mode', url: IMAGES.mode },
];

export function getCampaignImage(c: Partial<CampaignItem>): string {
  if (c.imageUrl && c.imageUrl.trim().length > 0) return c.imageUrl;
  const id = (c.id || '').toLowerCase();
  const hay = `${c.name || ''} ${c.objective || ''} ${c.brief || ''}`.toLowerCase();

  if (id === 'cmp-1' || hay.includes('baobab') || hay.includes('sérum') || hay.includes('serum')) {
    return IMAGES.campaignSerum;
  }
  if (id === 'cmp-2' || hay.includes('abidjan') || hay.includes('cocody') || hay.includes('retrait') || hay.includes('livraison')) {
    return IMAGES.campaignAbidjan;
  }
  if (id === 'cmp-3' || hay.includes('korité') || hay.includes('korite') || hay.includes('coffret')) {
    return IMAGES.campaignKorite;
  }
  if (id === 'cmp-4' || hay.includes('tabaski') || hay.includes('tote') || hay.includes('duo')) {
    return IMAGES.campaignTabaski;
  }
  if (hay.includes('mode') || hay.includes('drop') || hay.includes('collection')) {
    return IMAGES.mode;
  }
  if (hay.includes('don') || hay.includes('asso') || hay.includes('école')) {
    return IMAGES.associations;
  }
  return IMAGES.campaignSerum;
}

export const DEFAULT_CAMPAIGN_CHANNELS: ChannelId[] = ['Facebook', 'Instagram', 'TikTok'];

export const ALL_CHANNELS: ChannelId[] = ['Facebook', 'Instagram', 'TikTok', 'LinkedIn'];

export const PLATFORM_SPECS: Record<
  ChannelId,
  {
    label: string;
    short: string;
    glyphId: SocialGlyphId;
    defaultFormat: string;
    promoFormat: string;
    dimensions: string;
    promoDimensions: string;
    dotColor: string;
    softBg: string;
    textColor: string;
    borderColor: string;
  }
> = {
  Facebook: {
    label: 'Facebook',
    short: 'FB',
    glyphId: 'facebook',
    defaultFormat: 'Post carré / Page locale 1:1',
    promoFormat: 'Album promo 1:1 + lien WhatsApp',
    dimensions: '1080 × 1080 px',
    promoDimensions: '1080 × 1080 px (3 visuels)',
    dotColor: '#1877F2',
    softBg: '#EEF5FF',
    textColor: '#1354B0',
    borderColor: '#BDD7FF',
  },
  Instagram: {
    label: 'Instagram',
    short: 'IG',
    glyphId: 'instagram',
    defaultFormat: 'Post portrait 4:5',
    promoFormat: 'Carrousel promo 4:5 · 5 slides',
    dimensions: '1080 × 1350 px',
    promoDimensions: '1080 × 1350 px × 5 slides',
    dotColor: '#DD2A7B',
    softBg: '#FFF0F6',
    textColor: '#A61A5B',
    borderColor: '#F5C1D9',
  },
  TikTok: {
    label: 'TikTok',
    short: 'TT',
    glyphId: 'tiktok',
    defaultFormat: 'Vidéo verticale 9:16 · 30 s',
    promoFormat: 'Vidéo promo 9:16 · Hook + offre',
    dimensions: '1080 × 1920 px',
    promoDimensions: '1080 × 1920 px (9:16)',
    dotColor: '#161618',
    softBg: '#F2EFF4',
    textColor: '#2B1D18',
    borderColor: '#D4C8DB',
  },
  LinkedIn: {
    label: 'LinkedIn',
    short: 'LI',
    glyphId: 'linkedin',
    defaultFormat: 'Post éditorial 4:5',
    promoFormat: 'Carrousel PDF 4:5 · 4 slides',
    dimensions: '1080 × 1350 px',
    promoDimensions: '1080 × 1350 px (PDF)',
    dotColor: '#0A66C2',
    softBg: '#EDF4FC',
    textColor: '#084B8E',
    borderColor: '#BBD6F2',
  },
};

export function buildPromoCarouselSlides(campaignName: string, objective?: string): string[] {
  const shortTitle = campaignName.trim() || 'Offre spéciale';
  const shortObj = objective?.trim() || 'Édition limitée & prix transparent en € / FCFA';
  return [
    `Slide 1 · Accroche : ${shortTitle}`,
    `Slide 2 · Le besoin : Ce que vos clientes attendent pour cette date clé`,
    `Slide 3 · L’offre claire : ${shortObj} (prix affiché = prix payé)`,
    `Slide 4 · Preuve locale : Détails, délais et dispo atelier`,
    `Slide 5 · Action : Écrivez « INFO » sur WhatsApp pour réserver`,
  ];
}

export function buildDeliverablesForCampaign(
  channels: ChannelId[],
  isPromo: boolean,
  campaignName: string,
  objective: string,
  connectors?: SocialConnector[],
  autoPublish?: boolean,
  autoPublishedChannels?: ChannelId[]
): CampaignDeliverable[] {
  const unique = Array.from(new Set(channels));
  return unique.map((ch) => {
    const spec = PLATFORM_SPECS[ch];
    const isIgCarousel = ch === 'Instagram' && isPromo;
    const isLiCarousel = ch === 'LinkedIn' && isPromo;
    const conn = connectors?.find((c) => c.channel === ch);
    const alreadyPublished = autoPublishedChannels?.includes(ch);

    let autoPublishStatus: CampaignDeliverable['autoPublishStatus'] = 'export_manuel';
    let statusNote = 'Export manuel prêt (connecteur non relié).';

    if (alreadyPublished) {
      autoPublishStatus = 'publie_auto';
      statusNote = 'Publié automatiquement sur la page entreprise.';
    } else if (conn?.connected && autoPublish) {
      autoPublishStatus = 'pret_auto';
      statusNote = `Page connectée (${conn.handle}) — envoi auto après validation humaine.`;
    } else if (conn?.connected && !autoPublish) {
      autoPublishStatus = 'export_manuel';
      statusNote = `Page connectée (${conn.handle}) — auto-publication désactivée.`;
    } else if (conn && conn.statusLabel.toLowerCase().includes('attente')) {
      autoPublishStatus = 'en_attente_api';
      statusNote = conn.reason;
    } else if (conn) {
      autoPublishStatus = 'export_manuel';
      statusNote = conn.reason;
    }

    return {
      channel: ch,
      format: isPromo ? spec.promoFormat : spec.defaultFormat,
      dimensions: isPromo ? spec.promoDimensions : spec.dimensions,
      isCarousel: isIgCarousel || isLiCarousel,
      slides: isIgCarousel ? buildPromoCarouselSlides(campaignName, objective) : undefined,
      autoPublishStatus,
      statusNote,
    };
  });
}

export function normalizeCampaign(
  c: CampaignItem,
  connectors?: SocialConnector[]
): CampaignItem {
  const rawChannels = c.channels && c.channels.length > 0 ? c.channels : [c.channel];
  const mergedChannels = Array.from(
    new Set([...rawChannels, ...DEFAULT_CAMPAIGN_CHANNELS])
  ).slice(0, 4);
  const isPromo = Boolean(c.isPromo);
  const autoPublish = c.autoPublish ?? true;
  const deliverables = buildDeliverablesForCampaign(
    mergedChannels,
    isPromo,
    c.name,
    c.objective,
    connectors,
    autoPublish,
    c.autoPublishedChannels
  );

  return {
    ...c,
    channels: mergedChannels,
    isPromo,
    autoPublish,
    deliverables,
    imageUrl: getCampaignImage(c),
    targetMonth: c.targetMonth || c.scheduledAt?.slice(0, 7) || '2027-03',
  };
}

export function getEventChannels(ev: { channel: ChannelId; channels?: ChannelId[] }): ChannelId[] {
  if (ev.channels && ev.channels.length > 0) {
    return Array.from(new Set(ev.channels));
  }
  return [ev.channel];
}

export interface MonthOption {
  key: string; // YYYY-MM
  label: string; // e.g. 'Mars 2027'
  shortLabel: string; // e.g. 'Mars'
  year: number;
  monthIndex: number; // 0-11
  daysInMonth: number;
  startOffsetMonday: number; // 0 = Mon, 6 = Sun
}

const FR_MONTHS = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
];

const FR_MONTHS_SHORT = [
  'Janv.',
  'Févr.',
  'Mars',
  'Avr.',
  'Mai',
  'Juin',
  'Juil.',
  'Août',
  'Sept.',
  'Oct.',
  'Nov.',
  'Déc.',
];

export const MONTHS_2027: MonthOption[] = FR_MONTHS.map((name, idx) => {
  const year = 2027;
  const daysInMonth = new Date(year, idx + 1, 0).getDate();
  const jsDay = new Date(year, idx, 1).getDay(); // 0=Sun..6=Sat
  const startOffsetMonday = (jsDay + 6) % 7; // 0=Mon..6=Sun
  const mm = String(idx + 1).padStart(2, '0');
  return {
    key: `${year}-${mm}`,
    label: `${name} ${year}`,
    shortLabel: FR_MONTHS_SHORT[idx],
    year,
    monthIndex: idx,
    daysInMonth,
    startOffsetMonday,
  };
});

export function getMonthOption(monthKey: string): MonthOption {
  return MONTHS_2027.find((m) => m.key === monthKey) || MONTHS_2027[2]; // Default Mars 2027
}
