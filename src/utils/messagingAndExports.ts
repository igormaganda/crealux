import {
  BrandVersion,
  MarronnierPost,
  MessagingSettings,
  PlanningEvent,
  TimezoneId,
} from '../types';
import { TIMEZONE_LABELS } from '../data/crealuxData';
import {
  PRINT_SPECS,
  PrintRenderOptions,
  PrintSupportId,
  buildBatOverviewSvg,
  buildPrintReadySvg,
  hexToCmyk,
} from './printFileGenerator';

export const DEFAULT_MESSAGING_SETTINGS: MessagingSettings = {
  whatsappPhone: '+221 77 412 88 90',
  whatsappGroupLabel: 'Validation Atelier Karité · Studio',
  telegramHandle: 'atelierkarite_dakar',
  telegramChannelUrl: 'https://t.me/atelierkarite_dakar',
  preferredChannel: 'whatsapp',
  digestDay: 'Lundi',
  digestTime: '09:00',
  timezone: 'Africa/Dakar',
  notifyNewDrafts: true,
  notifyReminder48h: true,
  notifyValidationReceipt: true,
  notifyPublishFailure: true,
  notifyWeeklyDigest: true,
};

export function sanitizePhoneDigits(phone: string): string {
  return (phone || '').replace(/[^\d]/g, '');
}

export function sanitizeTelegramHandle(handle: string): string {
  return (handle || '').replace(/^@/, '').replace(/[^a-zA-Z0-9_]/g, '').trim();
}

export function buildWhatsAppUrl(phone: string, text: string): string {
  const digits = sanitizePhoneDigits(phone);
  const encoded = encodeURIComponent(text);
  return digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export function buildTelegramShareUrl(text: string, url = 'https://crealux.studio'): string {
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}

export function buildTelegramDirectUrl(handle: string): string {
  const clean = sanitizeTelegramHandle(handle);
  return clean ? `https://t.me/${clean}` : 'https://t.me/';
}

export function formatPostValidationMessage(
  post: MarronnierPost,
  brand: BrandVersion,
  shortRef?: string
): string {
  const ref = shortRef || post.id.toUpperCase();
  const tz = post.timezone ? TIMEZONE_LABELS[post.timezone] : TIMEZONE_LABELS[brand.timezone];
  return [
    `[CRÉALUX · VALIDATION REQUISE]`,
    `Marque : ${brand.name} (v${brand.version})`,
    `Réf. : ${ref}`,
    `Post : ${post.title}`,
    `Canal : ${post.channel} · ${post.format}`,
    `Date cible : ${post.scheduledAt || post.dateLabel} (${tz})`,
    `Source : ${post.source}`,
    `Moteur : ${post.engine}`,
    ``,
    `Légende proposée :`,
    post.caption,
    ``,
    post.hashtags.join(' '),
    ``,
    `Répondez simplement :`,
    `• VALIDE ${ref}`,
    `• MODIF ${ref} + votre consigne`,
  ].join('\n');
}

export function formatBatchValidationMessage(
  posts: MarronnierPost[],
  brand: BrandVersion
): string {
  const pending = posts.filter((p) => p.status === 'en_attente' || p.status === 'brouillon');
  if (pending.length === 0) {
    return [
      `[CRÉALUX · RÉCAPITULATIF]`,
      `Marque : ${brand.name} (${brand.city})`,
      `Aucune publication en attente de validation pour le moment.`,
      `Fuseau : ${TIMEZONE_LABELS[brand.timezone]}`,
    ].join('\n');
  }

  const lines = pending.slice(0, 6).map((p, idx) => {
    const code = `P${idx + 1}`;
    return `${code} · [${p.channel}] ${p.title} (${p.dateLabel}) — ${p.engine}`;
  });

  return [
    `[CRÉALUX · ${pending.length} POST(S) À VALIDER]`,
    `Marque : ${brand.name} (Charte v${brand.version})`,
    `Fuseau : ${TIMEZONE_LABELS[brand.timezone]}`,
    ``,
    ...lines,
    pending.length > 6 ? `... et ${pending.length - 6} autre(s) visuel(s) dans votre espace.` : '',
    ``,
    `Réponses rapides :`,
    `• VALIDE P1 (ou VALIDE TOUT)`,
    `• MODIF P1 + ce que vous souhaitez ajuster`,
  ]
    .filter((line, i, arr) => !(line === '' && arr[i - 1] === ''))
    .join('\n');
}

export function formatPlanningDigestMessage(
  events: PlanningEvent[],
  brand: BrandVersion
): string {
  const active = events
    .filter((e) => e.state !== 'ecartee')
    .sort((a, b) => a.dateIso.localeCompare(b.dateIso))
    .slice(0, 10);

  const lines = active.map((e) => {
    const chList = e.channels && e.channels.length ? e.channels.join(', ') : e.channel;
    const promo = e.isPromo ? ' [PROMO · CARROUSEL IG]' : '';
    return `• ${e.dateIso} ${e.time} (${chList})${promo} — ${e.title} [${e.state}] · Source : ${e.source}`;
  });

  return [
    `[CRÉALUX · PLANNING ÉDITORIAL 2027]`,
    `Marque : ${brand.name} · ${brand.city}`,
    `Fuseau : ${TIMEZONE_LABELS[brand.timezone]}`,
    ``,
    ...(lines.length ? lines : ['Aucune échéance active sur la période.']),
    ``,
    `Export calendrier (.ics) disponible dans votre espace Créalux.`,
  ].join('\n');
}

export function formatKitSummaryMessage(brand: BrandVersion): string {
  const pCmyk = hexToCmyk(brand.primaryColor);
  const sCmyk = hexToCmyk(brand.secondaryColor);
  return [
    `[CRÉALUX · KIT DE MARQUE v${brand.version}]`,
    `Marque : ${brand.name} (${brand.city}, ${brand.country})`,
    `Fuseau : ${TIMEZONE_LABELS[brand.timezone]}`,
    `Couleur principale : ${brand.primaryColor.toUpperCase()} (${pCmyk.formatted})`,
    `Couleur secondaire : ${brand.secondaryColor.toUpperCase()} (${sCmyk.formatted})`,
    `Typographie : ${brand.fontStyle}`,
    `Ton éditorial : ${brand.tone}`,
    `Note : ${brand.note}`,
  ].join('\n');
}

export type QuoteCity = 'Dakar' | 'Abidjan' | 'Ouagadougou' | 'Paris';

export interface PrintQuoteItem {
  id: PrintSupportId;
  qty: number;
}

export interface PrintQuoteBreakdown {
  city: QuoteCity;
  colorwayLabel: string;
  currencyNote: string;
  lines: {
    id: PrintSupportId;
    label: string;
    qty: number;
    unitEur: number;
    unitFcfa: number;
    totalEur: number;
    totalFcfa: number;
  }[];
  totalEur: number;
  totalFcfa: number;
  estimatedLeadTime: string;
}

const BASE_UNIT_EUR: Record<PrintSupportId, number> = {
  totebag: 4.8,
  tshirt: 11.5,
  casquette: 7.2,
  kakemono: 58.0,
};

const CITY_FACTOR: Record<QuoteCity, { factor: number; leadTime: string }> = {
  Dakar: { factor: 0.92, leadTime: '3 à 5 jours ouvrés' },
  Abidjan: { factor: 0.96, leadTime: '4 à 6 jours ouvrés' },
  Ouagadougou: { factor: 0.9, leadTime: '5 à 7 jours ouvrés' },
  Paris: { factor: 1.15, leadTime: '4 à 7 jours ouvrés' },
};

const FCFA_PER_EUR = 655.957;

export function calculatePrintQuote(
  items: PrintQuoteItem[],
  city: QuoteCity,
  colorwayLabel: string
): PrintQuoteBreakdown {
  const meta = CITY_FACTOR[city];
  const lines = items
    .filter((i) => i.qty > 0)
    .map((item) => {
      const volumeDiscount = item.qty >= 50 ? 0.84 : item.qty >= 20 ? 0.91 : 1;
      const unitEur = Math.round(BASE_UNIT_EUR[item.id] * meta.factor * volumeDiscount * 10) / 10;
      const totalEur = Math.round(unitEur * item.qty);
      const unitFcfa = Math.round((unitEur * FCFA_PER_EUR) / 100) * 100;
      const totalFcfa = Math.round((totalEur * FCFA_PER_EUR) / 100) * 100;
      return {
        id: item.id,
        label: PRINT_SPECS[item.id].label,
        qty: item.qty,
        unitEur,
        unitFcfa,
        totalEur,
        totalFcfa,
      };
    });

  const totalEur = lines.reduce((sum, l) => sum + l.totalEur, 0);
  const totalFcfa = lines.reduce((sum, l) => sum + l.totalFcfa, 0);

  return {
    city,
    colorwayLabel,
    currencyNote: 'Estimation indicative atelier partenaire (hors livraison). 1 € ≈ 656 FCFA.',
    lines,
    totalEur,
    totalFcfa,
    estimatedLeadTime: meta.leadTime,
  };
}

export function formatPrintQuoteMessage(
  brand: BrandVersion,
  quote: PrintQuoteBreakdown
): string {
  const itemLines = quote.lines.map(
    (l) =>
      `• ${l.qty} × ${l.label} — ${l.totalEur} € / ${l.totalFcfa.toLocaleString('fr-FR')} FCFA`
  );
  return [
    `[CRÉALUX · DEMANDE DE BAT & IMPRESSION]`,
    `Marque : ${brand.name} (Charte v${brand.version})`,
    `Atelier cible : ${quote.city}`,
    `Finition textile : ${quote.colorwayLabel}`,
    `Encre principale : ${brand.primaryColor.toUpperCase()} (${hexToCmyk(brand.primaryColor).formatted})`,
    ``,
    ...itemLines,
    ``,
    `Total estimé : ${quote.totalEur} € / ${quote.totalFcfa.toLocaleString('fr-FR')} FCFA`,
    `Délai indicatif : ${quote.estimatedLeadTime}`,
    ``,
    quote.currencyNote,
    `Merci de confirmer la disponibilité stock et le BAT physique avant tirage.`,
  ].join('\n');
}

export const DETERMINISTIC_CAPTION_VARIANTS: ((post: MarronnierPost, brandName: string) => string)[] = [
  (post, brandName) =>
    `${post.title} — ${brandName} vous accompagne pour cette date clé (${post.dateLabel}). Passez en boutique ou écrivez-nous sur WhatsApp pour réserver votre sélection locale.`,
  (post, brandName) =>
    `À l’approche de ${post.dateLabel}, l’équipe ${brandName} a préparé un rendez-vous dédié à notre communauté. Enregistrez ce post et partagez-le à vos proches !`,
  (post, brandName) =>
    `Focus ${post.channel} · ${post.title}. Chez ${brandName}, chaque édition célèbre notre savoir-faire local avec exigence et simplicité. Lien et commandes en bio.`,
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function getTzOffsetHours(tz: TimezoneId): number {
  // Mars 2027: Europe/Paris is CET (+1) until last Sunday (28 mars); Dakar & Abidjan are GMT (+0)
  return tz === 'Europe/Paris' ? 1 : 0;
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function buildIcsCalendar(events: PlanningEvent[], brandName: string): string {
  const active = events.filter((e) => e.state !== 'ecartee');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';

  const vevents = active.map((ev) => {
    const [y, m, d] = ev.dateIso.split('-').map(Number);
    const [hh, mm] = (ev.time || '09:00').split(':').map(Number);
    const offset = getTzOffsetHours(ev.timezone);
    const startUtc = new Date(Date.UTC(y || 2027, (m || 3) - 1, d || 1, (hh || 9) - offset, mm || 0));
    const endUtc = new Date(startUtc.getTime() + 45 * 60 * 1000);
    const fmt = (dt: Date) =>
      `${dt.getUTCFullYear()}${pad2(dt.getUTCMonth() + 1)}${pad2(dt.getUTCDate())}T${pad2(dt.getUTCHours())}${pad2(dt.getUTCMinutes())}00Z`;

    return [
      'BEGIN:VEVENT',
      `UID:${ev.id}@crealux.studio`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${fmt(startUtc)}`,
      `DTEND:${fmt(endUtc)}`,
      `SUMMARY:${escapeIcsText(`[${ev.channel}] ${ev.title} — ${brandName}`)}`,
      `DESCRIPTION:${escapeIcsText(`Statut: ${ev.state} | Fuseau local: ${TIMEZONE_LABELS[ev.timezone]} | Source: ${ev.source}`)}`,
      `STATUS:${ev.state === 'programmee' ? 'CONFIRMED' : 'TENTATIVE'}`,
      'END:VEVENT',
    ].join('\r\n');
  });

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Crealux Studio//Planning Editorial//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(`Créalux — ${brandName} (Mars 2027)`)}`,
    ...vevents,
    'END:VCALENDAR',
  ].join('\r\n');
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function triggerIcsDownload(events: PlanningEvent[], brandName: string): void {
  const slug = brandName.toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'marque';
  const ics = buildIcsCalendar(events, brandName);
  triggerBlobDownload(
    new Blob([ics], { type: 'text/calendar;charset=utf-8' }),
    `crealux-${slug}-planning-mars-2027.ics`
  );
}

// --- Zero-dependency uncompressed (STORE) ZIP builder ---
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export interface ZipEntry {
  path: string;
  content: string;
}

export function buildZipBlob(entries: ZipEntry[]): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.path);
    const dataBytes = encoder.encode(entry.content);
    const sum = crc32(dataBytes);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8 flag
    lv.setUint16(8, 0, true); // STORE (no compression)
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5421, true);
    lv.setUint32(14, sum, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, sum, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    localParts.push(localHeader, dataBytes);
    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const allParts = [...localParts, ...centralParts, eocd];
  const merged = new Uint8Array(allParts.reduce((s, p) => s + p.length, 0));
  let pos = 0;
  for (const part of allParts) {
    merged.set(part, pos);
    pos += part.length;
  }
  return new Blob([merged], { type: 'application/zip' });
}

export function triggerMonthlyPackZip(params: {
  brand: BrandVersion;
  posts: MarronnierPost[];
  events: PlanningEvent[];
  settings?: MessagingSettings;
  printOptions?: PrintRenderOptions;
}): void {
  const { brand, posts, events, settings, printOptions } = params;
  const slug =
    brand.name.toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'marque';

  const supports: PrintSupportId[] = ['totebag', 'tshirt', 'casquette', 'kakemono'];
  const entries: ZipEntry[] = supports.map((id) => ({
    path: `01-imprimeur/${PRINT_SPECS[id].fileSlug}-v${brand.version}.svg`,
    content: buildPrintReadySvg(id, brand, printOptions),
  }));

  entries.push({
    path: `01-imprimeur/planche-BAT-4-supports-v${brand.version}.svg`,
    content: buildBatOverviewSvg(brand, printOptions),
  });

  const pCmyk = hexToCmyk(brand.primaryColor);
  const sCmyk = hexToCmyk(brand.secondaryColor);
  entries.push({
    path: `01-imprimeur/fiche-imprimeur-v${brand.version}.txt`,
    content: [
      `CRÉALUX STUDIO — FICHE TECHNIQUE IMPRIMEUR`,
      `Marque : ${brand.name} (Charte v${brand.version})`,
      `Ville : ${brand.city}, ${brand.country}`,
      `Couleur principale : ${brand.primaryColor.toUpperCase()} (${pCmyk.formatted})`,
      `Couleur secondaire : ${brand.secondaryColor.toUpperCase()} (${sCmyk.formatted})`,
      ``,
      ...supports.map((id) => {
        const s = PRINT_SPECS[id];
        return `• ${s.label} — ${s.dimensionsMm} (fond perdu ${s.bleedMm}) | ${s.technique} | ${s.printerTip}`;
      }),
    ].join('\n'),
  });

  const postsTxt = posts
    .map((p, idx) =>
      [
        `=== POST ${idx + 1} (${p.status.toUpperCase()}) ===`,
        `Titre : ${p.title}`,
        `Canal : ${p.channel} · ${p.format}`,
        `Date : ${p.scheduledAt || p.dateLabel} (${p.timezone ? TIMEZONE_LABELS[p.timezone] : TIMEZONE_LABELS[brand.timezone]})`,
        `Source : ${p.source} | Moteur : ${p.engine}`,
        p.caption,
        p.hashtags.join(' '),
      ].join('\n')
    )
    .join('\n\n');

  entries.push({
    path: '02-publications/marronniers-export.txt',
    content: postsTxt,
  });

  entries.push({
    path: '02-publications/marronniers-export.json',
    content: JSON.stringify(posts, null, 2),
  });

  entries.push({
    path: '03-planning/planning-mars-2027.ics',
    content: buildIcsCalendar(events, brand.name),
  });

  entries.push({
    path: '04-whatsapp-telegram/modeles-messages.txt',
    content: [
      `=== LOT EN ATTENTE DE VALIDATION ===`,
      formatBatchValidationMessage(posts, brand),
      ``,
      `=== PLANNING DU MOIS ===`,
      formatPlanningDigestMessage(events, brand),
      ``,
      `=== SYNTHÈSE KIT DE MARQUE ===`,
      formatKitSummaryMessage(brand),
      ``,
      settings
        ? `Contact WhatsApp configuré : ${settings.whatsappPhone}\nContact Telegram configuré : @${sanitizeTelegramHandle(settings.telegramHandle)}`
        : '',
    ].join('\n'),
  });

  entries.push({
    path: 'LISEZMOI.txt',
    content: [
      `PACK MENSUEL CRÉALUX STUDIO`,
      `Marque : ${brand.name} (Charte v${brand.version})`,
      `Généré le : ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`,
      ``,
      `Contenu :`,
      `• 01-imprimeur/ : 4 fichiers SVG prêts atelier + planche BAT + fiche CMJN`,
      `• 02-publications/ : textes et métadonnées de vos marronniers`,
      `• 03-planning/ : fichier .ics compatible Google/Apple/Outlook Calendar`,
      `• 04-whatsapp-telegram/ : messages prêts à copier/envoyer à votre client`,
    ].join('\n'),
  });

  const zipBlob = buildZipBlob(entries);
  triggerBlobDownload(zipBlob, `crealux-pack-${slug}-v${brand.version}.zip`);
}
