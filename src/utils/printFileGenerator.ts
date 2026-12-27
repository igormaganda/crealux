import { BrandVersion } from '../types';

export type PrintSupportId = 'totebag' | 'tshirt' | 'casquette' | 'kakemono';

export interface PrintSpec {
  id: PrintSupportId;
  label: string;
  technique: string;
  dimensionsMm: string;
  bleedMm: string;
  viewBoxWidth: number;
  viewBoxHeight: number;
  safeInset: number;
  bleedInset: number;
  colorSpace: string;
  notes: string;
  fileSlug: string;
  printerTip: string;
}

export const PRINT_SPECS: Record<PrintSupportId, PrintSpec> = {
  totebag: {
    id: 'totebag',
    label: 'Tote bag',
    technique: 'Sérigraphie 1–2 couleurs ou DTF',
    dimensionsMm: '240 × 280 mm',
    bleedMm: '10 mm',
    viewBoxWidth: 260,
    viewBoxHeight: 300,
    safeInset: 24,
    bleedInset: 10,
    colorSpace: 'CMJN / Pantone',
    notes: 'Coton écru 280 g · zone d’impression centrée face avant',
    fileSlug: 'tote-bag-240x280mm',
    printerTip: 'Privilégier une encre mate à l’eau sur toile écrue.',
  },
  tshirt: {
    id: 'tshirt',
    label: 'T-shirt',
    technique: 'Broderie cœur 9 cm ou sérigraphie dos',
    dimensionsMm: '280 × 350 mm',
    bleedMm: '10 mm',
    viewBoxWidth: 300,
    viewBoxHeight: 370,
    safeInset: 26,
    bleedInset: 10,
    colorSpace: 'CMJN · 300 DPI',
    notes: 'Coton épais crème · marges couture respectées',
    fileSlug: 't-shirt-280x350mm',
    printerTip: 'Position poitrine : 20 cm sous l’épaule, centré cœur gauche ou face.',
  },
  casquette: {
    id: 'casquette',
    label: 'Casquette',
    technique: 'Broderie plate ou 3D',
    dimensionsMm: '100 × 55 mm',
    bleedMm: '5 mm',
    viewBoxWidth: 220,
    viewBoxHeight: 130,
    safeInset: 16,
    bleedInset: 8,
    colorSpace: 'Fil Pantone / Vectoriel',
    notes: 'Éviter les traits < 1,2 mm pour une broderie nette',
    fileSlug: 'casquette-100x55mm',
    printerTip: 'Vectorisation DST/PES recommandée par l’atelier de broderie.',
  },
  kakemono: {
    id: 'kakemono',
    label: 'Kakémono',
    technique: 'Impression numérique bâche mate',
    dimensionsMm: '850 × 2000 mm',
    bleedMm: '30 mm',
    viewBoxWidth: 240,
    viewBoxHeight: 520,
    safeInset: 22,
    bleedInset: 10,
    colorSpace: 'CMJN · Échelle 1:4',
    notes: 'Laisser 150 mm libres en bas pour l’enrouleur aluminium',
    fileSlug: 'kakemono-850x2000mm',
    printerTip: 'Bâche PVC 440 g mate anti-reflets pour boutique & showroom.',
  },
};

export interface CmykValues {
  c: number;
  m: number;
  y: number;
  k: number;
  formatted: string;
}

export function hexToCmyk(hex: string): CmykValues {
  const clean = (hex || '#2B1D18').replace('#', '').trim();
  const full = clean.length === 3
    ? clean.split('').map((ch) => ch + ch).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  const r = ((num >> 16) & 255) / 255;
  const g = ((num >> 8) & 255) / 255;
  const b = (num & 255) / 255;

  const k = 1 - Math.max(r, g, b);
  if (k >= 0.999) {
    return { c: 0, m: 0, y: 0, k: 100, formatted: 'C0 M0 J0 N100' };
  }
  const c = Math.round(((1 - r - k) / (1 - k)) * 100);
  const m = Math.round(((1 - g - k) / (1 - k)) * 100);
  const y = Math.round(((1 - b - k) / (1 - k)) * 100);
  const kk = Math.round(k * 100);
  return { c, m, y, k: kk, formatted: `C${c} M${m} J${y} N${kk}` };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getFontFamily(fontStyle: string): string {
  if (fontStyle.toLowerCase().includes('classique')) {
    return 'Georgia, "Times New Roman", serif';
  }
  return '"Bricolage Grotesque", "Geist", "Helvetica Neue", Arial, sans-serif';
}

function getBrandSlug(brand: BrandVersion): string {
  return (brand.name || 'marque').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'marque';
}

export interface PrintRenderOptions {
  showGuides?: boolean;
  inkOverride?: string;
  lockup?: 'mark' | 'full';
}

function buildSupportInnerArtwork(
  supportId: PrintSupportId,
  brand: BrandVersion,
  options?: PrintRenderOptions
): string {
  const spec = PRINT_SPECS[supportId];
  const W = spec.viewBoxWidth;
  const H = spec.viewBoxHeight;
  const b = spec.bleedInset;
  const s = spec.safeInset;
  const showGuides = options?.showGuides ?? true;
  const lockup = options?.lockup ?? 'full';
  const primary = options?.inkOverride || brand.primaryColor || '#2B1D18';
  const secondary = brand.secondaryColor || '#C8430F';
  const primaryCmyk = hexToCmyk(primary);
  const secondaryCmyk = hexToCmyk(secondary);
  const font = getFontFamily(brand.fontStyle || '');
  const monogram = escapeXml(
    (brand.monogramText || brand.name.slice(0, 2) || 'CX').slice(0, 2).toUpperCase()
  );
  const brandName = escapeXml(brand.name || 'Ma Marque');
  const city = escapeXml((brand.city || 'Dakar').toUpperCase());
  const country = escapeXml((brand.country || '').toUpperCase());
  const cx = W / 2;
  const hasUploadedLogo = brand.logoMode === 'upload' && Boolean(brand.logoDataUrl);

  const cropMarks = showGuides
    ? `
    <g stroke="#6B5A52" stroke-width="0.65" fill="none">
      <line x1="${b}" y1="0" x2="${b}" y2="${Math.max(b - 2, 2)}" />
      <line x1="0" y1="${b}" x2="${Math.max(b - 2, 2)}" y2="${b}" />
      <line x1="${W - b}" y1="0" x2="${W - b}" y2="${Math.max(b - 2, 2)}" />
      <line x1="${W}" y1="${b}" x2="${W - Math.max(b - 2, 2)}" y2="${b}" />
      <line x1="${b}" y1="${H}" x2="${b}" y2="${H - Math.max(b - 2, 2)}" />
      <line x1="0" y1="${H - b}" x2="${Math.max(b - 2, 2)}" y2="${H - b}" />
      <line x1="${W - b}" y1="${H}" x2="${W - b}" y2="${H - Math.max(b - 2, 2)}" />
      <line x1="${W}" y1="${H - b}" x2="${W - Math.max(b - 2, 2)}" y2="${H - b}" />
      <rect x="${s}" y="${s}" width="${W - s * 2}" height="${H - s * 2}" stroke="#C8430F" stroke-dasharray="4 3" stroke-width="0.55" opacity="0.72" />
      <rect x="${b}" y="${b}" width="${W - b * 2}" height="${H - b * 2}" stroke="#A8A29E" stroke-width="0.45" opacity="0.85" />
    </g>`
    : '';

  const specFooter = showGuides
    ? `
    <g font-family="ui-monospace, Menlo, monospace" font-size="6.1" fill="#5A534C">
      <text x="${s}" y="${H - 3.5}">${escapeXml(spec.label.toUpperCase())} · ${escapeXml(spec.dimensionsMm)} · ${escapeXml(spec.colorSpace)} · v${brand.version}</text>
    </g>`
    : '';

  const bg = supportId === 'kakemono' ? '#FBF5EE' : '#FFFFFF';
  let artwork = '';

  if (supportId === 'kakemono') {
    artwork = `
      <rect x="${b}" y="${b}" width="${W - b * 2}" height="${H - b * 2}" fill="#FBF5EE" />
      <rect x="${b}" y="${b}" width="${W - b * 2}" height="${H * 0.42}" fill="${primary}" />
      <path d="M ${b} ${H * 0.36} L ${W - b} ${H * 0.27} L ${W - b} ${H * 0.42} L ${b} ${H * 0.42} Z" fill="${secondary}" opacity="0.92" />
      <circle cx="${W - 54}" cy="${H * 0.14}" r="24" fill="${secondary}" opacity="0.85" />
      <rect x="${s + 8}" y="${H * 0.49}" width="36" height="3" fill="${secondary}" />

      ${
        hasUploadedLogo && brand.logoDataUrl
          ? `<rect x="${cx - 40}" y="52" width="80" height="80" rx="14" fill="#FFFFFF" />
             <image href="${brand.logoDataUrl}" x="${cx - 32}" y="60" width="64" height="64" preserveAspectRatio="xMidYMid meet" />`
          : `<g>
               <rect x="${cx - 28}" y="64" width="56" height="56" rx="12" fill="#FBF5EE" />
               <text x="${cx}" y="100" text-anchor="middle" font-family="${font}" font-size="22" font-weight="700" fill="${primary}" letter-spacing="1">${monogram}</text>
             </g>`
      }

      <text x="${cx}" y="156" text-anchor="middle" font-family="${font}" font-size="16" font-weight="700" fill="#FBF5EE" letter-spacing="1.2">${brandName.toUpperCase()}</text>
      <text x="${cx}" y="174" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="7.6" fill="#FBF5EE" opacity="0.9" letter-spacing="1.8">${city}${country ? ` · ${country}` : ''}</text>

      <text x="${s + 8}" y="${H * 0.56}" font-family="${font}" font-size="15" font-weight="700" fill="${primary}">Votre marque,</text>
      <text x="${s + 8}" y="${H * 0.60}" font-family="${font}" font-size="15" font-weight="700" fill="${primary}">en grand format.</text>
      <text x="${s + 8}" y="${H * 0.65}" font-family="${font}" font-size="8.6" fill="#5A534C">${escapeXml((brand.tone || 'Studio & savoir-faire local').slice(0, 34))}</text>

      <g transform="translate(${s + 8}, ${H * 0.72})">
        <rect x="0" y="0" width="16" height="16" rx="3" fill="${primary}" />
        <text x="22" y="7" font-family="ui-monospace, Menlo, monospace" font-size="6" fill="#2B1D18">${escapeXml(primary.toUpperCase())}</text>
        <text x="22" y="14" font-family="ui-monospace, Menlo, monospace" font-size="5.2" fill="#6B5A52">${primaryCmyk.formatted}</text>
        <rect x="0" y="24" width="16" height="16" rx="3" fill="${secondary}" />
        <text x="22" y="31" font-family="ui-monospace, Menlo, monospace" font-size="6" fill="#2B1D18">${escapeXml(secondary.toUpperCase())}</text>
        <text x="22" y="38" font-family="ui-monospace, Menlo, monospace" font-size="5.2" fill="#6B5A52">${secondaryCmyk.formatted}</text>
      </g>

      ${
        showGuides
          ? `<rect x="${b}" y="${H - 58}" width="${W - b * 2}" height="48" fill="#EFEAE1" stroke="#A8A29E" stroke-dasharray="3 2" stroke-width="0.55" />
             <text x="${cx}" y="${H - 35}" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="6.4" fill="#5A534C">ZONE ENROULEUR 150 MM</text>
             <text x="${cx}" y="${H - 25}" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="5.5" fill="#7A6960">NE PAS PLACER DE TEXTE CRITIQUE</text>`
          : ''
      }
    `;
  } else if (supportId === 'casquette') {
    artwork = `
      <g transform="translate(${cx}, ${H / 2 - 4})">
        ${
          hasUploadedLogo && brand.logoDataUrl
            ? `<image href="${brand.logoDataUrl}" x="-28" y="-28" width="56" height="56" preserveAspectRatio="xMidYMid meet" />`
            : `<rect x="-26" y="-26" width="52" height="52" rx="11" fill="${primary}" />
               <text x="0" y="9" text-anchor="middle" font-family="${font}" font-size="22" font-weight="700" fill="#FBF5EE" letter-spacing="1">${monogram}</text>`
        }
        ${
          lockup === 'full'
            ? `<text x="0" y="38" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="7.4" fill="${primary}" letter-spacing="2">${city}</text>`
            : ''
        }
      </g>
      ${
        showGuides
          ? `<g transform="translate(${s}, ${H - 22})">
               <rect x="0" y="0" width="9" height="9" rx="2" fill="${primary}" />
               <text x="13" y="7" font-family="ui-monospace, Menlo, monospace" font-size="5.5" fill="#5A534C">${escapeXml(primary.toUpperCase())} (${primaryCmyk.formatted})</text>
             </g>`
          : ''
      }
    `;
  } else {
    const cy = H * 0.43;
    artwork = `
      <g>
        ${
          hasUploadedLogo && brand.logoDataUrl
            ? `<image href="${brand.logoDataUrl}" x="${cx - 48}" y="${cy - 54}" width="96" height="96" preserveAspectRatio="xMidYMid meet" />`
            : `<rect x="${cx - 42}" y="${cy - 48}" width="84" height="84" rx="16" fill="${primary}" />
               <rect x="${cx - 33}" y="${cy - 39}" width="66" height="66" rx="11" fill="none" stroke="${secondary}" stroke-width="1.8" />
               <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-family="${font}" font-size="31" font-weight="700" fill="#FBF5EE" letter-spacing="1.5">${monogram}</text>`
        }
        ${
          lockup === 'full'
            ? `
              <line x1="${cx - 26}" y1="${cy + 50}" x2="${cx + 26}" y2="${cy + 50}" stroke="${secondary}" stroke-width="1.8" />
              <text x="${cx}" y="${cy + 74}" text-anchor="middle" font-family="${font}" font-size="18" font-weight="700" fill="${primary}" letter-spacing="2">${brandName.toUpperCase()}</text>
              <text x="${cx}" y="${cy + 91}" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="8.2" fill="#5A534C" letter-spacing="2.2">${city}${country ? ` · ${country}` : ''}</text>
            `
            : ''
        }
        ${
          showGuides
            ? `<g transform="translate(${s}, ${H - 36})">
                 <rect x="0" y="0" width="12" height="12" rx="2" fill="${primary}" />
                 <text x="16" y="5.5" font-family="ui-monospace, Menlo, monospace" font-size="5.6" fill="#2B1D18">${escapeXml(primary.toUpperCase())}</text>
                 <text x="16" y="11.5" font-family="ui-monospace, Menlo, monospace" font-size="4.8" fill="#6B5A52">${primaryCmyk.formatted}</text>
                 <rect x="86" y="0" width="12" height="12" rx="2" fill="${secondary}" />
                 <text x="102" y="5.5" font-family="ui-monospace, Menlo, monospace" font-size="5.6" fill="#2B1D18">${escapeXml(secondary.toUpperCase())}</text>
                 <text x="102" y="11.5" font-family="ui-monospace, Menlo, monospace" font-size="4.8" fill="#6B5A52">${secondaryCmyk.formatted}</text>
               </g>`
            : ''
        }
      </g>
    `;
  }

  return `<rect width="${W}" height="${H}" fill="${bg}" />${artwork}${cropMarks}${specFooter}`;
}

export function buildPrintReadySvg(
  supportId: PrintSupportId,
  brand: BrandVersion,
  options?: PrintRenderOptions
): string {
  const spec = PRINT_SPECS[supportId];
  const W = spec.viewBoxWidth;
  const H = spec.viewBoxHeight;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 4}" height="${H * 4}">
  ${buildSupportInnerArtwork(supportId, brand, options)}
</svg>`;
}

/**
 * Generates a single 4-up Printer Proof Sheet ("Planche BAT — Bon à Tirer")
 * with all 4 physical supports, HEX + CMJN color table, technical specs, and approval block.
 */
export function buildBatOverviewSvg(
  brand: BrandVersion,
  options?: PrintRenderOptions
): string {
  const W = 1200;
  const H = 820;
  const primary = options?.inkOverride || brand.primaryColor || '#2B1D18';
  const secondary = brand.secondaryColor || '#C8430F';
  const primaryCmyk = hexToCmyk(primary);
  const secondaryCmyk = hexToCmyk(secondary);
  const font = getFontFamily(brand.fontStyle || '');
  const brandName = escapeXml(brand.name || 'Ma Marque');
  const city = escapeXml(brand.city || 'Dakar');
  const country = escapeXml(brand.country || '');
  const dateLabel = new Date().toISOString().slice(0, 10);

  const panels: {
    id: PrintSupportId;
    x: number;
    y: number;
    w: number;
    h: number;
    scale: number;
  }[] = [
    { id: 'totebag', x: 40, y: 120, w: 260, h: 300, scale: 1 },
    { id: 'tshirt', x: 324, y: 120, w: 260, h: 320, scale: 0.86 },
    { id: 'casquette', x: 608, y: 120, w: 260, h: 154, scale: 1.18 },
    { id: 'kakemono', x: 892, y: 120, w: 268, h: 580, scale: 1.11 },
  ];

  const renderPanel = (p: (typeof panels)[number]) => {
    const spec = PRINT_SPECS[p.id];
    const inner = buildSupportInnerArtwork(p.id, brand, { ...options, showGuides: true });
    const innerH = spec.viewBoxHeight * p.scale;
    const innerW = spec.viewBoxWidth * p.scale;
    const offsetX = p.x + (p.w - innerW) / 2;
    const offsetY = p.y + (p.h - innerH) / 2;
    return `
      <g>
        <rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="12" fill="#FFFFFF" stroke="#D8CCC0" stroke-width="1" />
        <svg x="${offsetX}" y="${offsetY}" width="${innerW}" height="${innerH}" viewBox="0 0 ${spec.viewBoxWidth} ${spec.viewBoxHeight}">
          ${inner}
        </svg>
        <text x="${p.x + 8}" y="${p.y - 10}" font-family="ui-monospace, Menlo, monospace" font-size="11" font-weight="600" fill="#2B1D18">${escapeXml(spec.label.toUpperCase())} · ${escapeXml(spec.dimensionsMm)}</text>
      </g>
    `;
  };

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 2}" height="${H * 2}">
  <rect width="${W}" height="${H}" fill="#FBF5EE" />
  <rect x="24" y="24" width="${W - 48}" height="${H - 48}" rx="16" fill="#FFFFFF" stroke="rgba(70,35,20,0.16)" stroke-width="1" />

  <!-- Header -->
  <text x="48" y="64" font-family="ui-monospace, Menlo, monospace" font-size="11" fill="#C8430F" letter-spacing="1.4">PLANCHE BAT · BON À TIRER · CRÉALUX STUDIO</text>
  <text x="48" y="92" font-family="${font}" font-size="24" font-weight="700" fill="#2B1D18">${brandName} — Charte v${brand.version} (${city}${country ? `, ${country}` : ''})</text>
  <text x="${W - 48}" y="64" text-anchor="end" font-family="ui-monospace, Menlo, monospace" font-size="11" fill="#6B5A52">Date : ${dateLabel}</text>
  <text x="${W - 48}" y="86" text-anchor="end" font-family="ui-monospace, Menlo, monospace" font-size="11" fill="#6B5A52">4 supports · Traits de coupe inclus</text>
  <line x1="40" y1="104" x2="${W - 40}" y2="104" stroke="rgba(70,35,20,0.12)" stroke-width="1" />

  <!-- 4 Support Mockup Artworks -->
  ${panels.map(renderPanel).join('\n')}

  <!-- Specs & Swatches Table -->
  <g transform="translate(40, 468)">
    <rect width="828" height="170" rx="12" fill="#FBF5EE" stroke="rgba(70,35,20,0.12)" stroke-width="1" />
    <text x="20" y="28" font-family="ui-monospace, Menlo, monospace" font-size="11" fill="#6B5A52" letter-spacing="1">NUANCIER &amp; CONSIGNES IMPRIMEUR</text>

    <rect x="20" y="44" width="38" height="38" rx="8" fill="${primary}" stroke="rgba(0,0,0,0.12)" />
    <text x="68" y="59" font-family="${font}" font-size="13" font-weight="700" fill="#2B1D18">Teinte principale · ${escapeXml(primary.toUpperCase())}</text>
    <text x="68" y="75" font-family="ui-monospace, Menlo, monospace" font-size="11" fill="#6B5A52">${primaryCmyk.formatted}</text>

    <rect x="330" y="44" width="38" height="38" rx="8" fill="${secondary}" stroke="rgba(0,0,0,0.12)" />
    <text x="378" y="59" font-family="${font}" font-size="13" font-weight="700" fill="#2B1D18">Teinte secondaire · ${escapeXml(secondary.toUpperCase())}</text>
    <text x="378" y="75" font-family="ui-monospace, Menlo, monospace" font-size="11" fill="#6B5A52">${secondaryCmyk.formatted}</text>

    <line x1="20" y1="98" x2="808" y2="98" stroke="rgba(70,35,20,0.10)" />
    <text x="20" y="120" font-family="ui-monospace, Menlo, monospace" font-size="10.5" fill="#2B1D18">Tote bag : 240×280 mm · fond perdu 10 mm · sérigraphie 1–2 coul. / DTF</text>
    <text x="20" y="138" font-family="ui-monospace, Menlo, monospace" font-size="10.5" fill="#2B1D18">T-shirt : 280×350 mm · fond perdu 10 mm · broderie cœur 9 cm ou dos</text>
    <text x="20" y="156" font-family="ui-monospace, Menlo, monospace" font-size="10.5" fill="#2B1D18">Casquette : 100×55 mm (fond perdu 5 mm) · Kakémono : 850×2000 mm (+150 mm enrouleur)</text>
  </g>

  <!-- Approval block -->
  <g transform="translate(40, 656)">
    <rect width="828" height="114" rx="12" fill="#FFFFFF" stroke="rgba(70,35,20,0.16)" stroke-width="1" />
    <text x="20" y="28" font-family="ui-monospace, Menlo, monospace" font-size="11" fill="#6B5A52" letter-spacing="1">VALIDATION CLIENT AVANT LANCEMENT ATELIER</text>
    <text x="20" y="54" font-family="${font}" font-size="13" fill="#2B1D18">Typographie : ${escapeXml(brand.fontStyle)} · Ton : ${escapeXml((brand.tone || '').slice(0, 48))}</text>
    <line x1="20" y1="90" x2="260" y2="90" stroke="#A8A29E" />
    <text x="20" y="104" font-family="ui-monospace, Menlo, monospace" font-size="9.5" fill="#6B5A52">Signature client / Bon pour accord</text>
    <line x1="300" y1="90" x2="480" y2="90" stroke="#A8A29E" />
    <text x="300" y="104" font-family="ui-monospace, Menlo, monospace" font-size="9.5" fill="#6B5A52">Date d’approbation</text>
    <line x1="520" y1="90" x2="808" y2="90" stroke="#A8A29E" />
    <text x="520" y="104" font-family="ui-monospace, Menlo, monospace" font-size="9.5" fill="#6B5A52">Imprimeur / Atelier partenaire</text>
  </g>

  <text x="892" y="732" font-family="ui-monospace, Menlo, monospace" font-size="10" fill="#6B5A52">Créalux Studio · Kit v${brand.version}</text>
  <text x="892" y="750" font-family="ui-monospace, Menlo, monospace" font-size="9.5" fill="#6B5A52">Conversion CMJN indicative —</text>
  <text x="892" y="764" font-family="ui-monospace, Menlo, monospace" font-size="9.5" fill="#6B5A52">vérifier nuancier papier atelier.</text>
</svg>`;
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function triggerSvgDownload(
  supportId: PrintSupportId,
  brand: BrandVersion,
  options?: PrintRenderOptions
): void {
  const spec = PRINT_SPECS[supportId];
  const svg = buildPrintReadySvg(supportId, brand, options);
  downloadBlob(
    new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }),
    `crealux-${getBrandSlug(brand)}-${spec.fileSlug}-v${brand.version}.svg`
  );
}

export function triggerBatSvgDownload(
  brand: BrandVersion,
  options?: PrintRenderOptions
): void {
  const svg = buildBatOverviewSvg(brand, options);
  downloadBlob(
    new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }),
    `crealux-${getBrandSlug(brand)}-planche-BAT-4-supports-v${brand.version}.svg`
  );
}

export function triggerPrinterSheetTxtDownload(
  brand: BrandVersion,
  options?: PrintRenderOptions
): void {
  const primary = options?.inkOverride || brand.primaryColor || '#2B1D18';
  const secondary = brand.secondaryColor || '#C8430F';
  const lines = [
    `FICHE TECHNIQUE IMPRIMEUR — ${brand.name.toUpperCase()} (CHARTE v${brand.version})`,
    `Ville / Pays : ${brand.city}, ${brand.country}`,
    `Typographie : ${brand.fontStyle}`,
    `Généré le : ${new Date().toISOString().slice(0, 10)}`,
    ``,
    `--- NUANCIER (HEX & CMJN INDICATIF) ---`,
    `Couleur principale : ${primary.toUpperCase()} | ${hexToCmyk(primary).formatted}`,
    `Couleur secondaire : ${secondary.toUpperCase()} | ${hexToCmyk(secondary).formatted}`,
    ``,
    `--- SUPPORTS & GABARITS INCLUS ---`,
    ...(['totebag', 'tshirt', 'casquette', 'kakemono'] as PrintSupportId[]).map((id) => {
      const s = PRINT_SPECS[id];
      return [
        `• ${s.label.toUpperCase()} (${s.dimensionsMm}, fond perdu ${s.bleedMm})`,
        `  Technique : ${s.technique} | Profil : ${s.colorSpace}`,
        `  Note : ${s.notes}`,
        `  Conseil atelier : ${s.printerTip}`,
      ].join('\n');
    }),
    ``,
    `NB : Les conversions CMJN fournies sont indicatives. Merci de valider un essai couleur ou BAT physique avant lancement en série.`,
  ];
  downloadBlob(
    new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }),
    `crealux-${getBrandSlug(brand)}-fiche-imprimeur-v${brand.version}.txt`
  );
}

function renderSvgToPngDownload(
  svg: string,
  width: number,
  height: number,
  filename: string
): Promise<void> {
  return new Promise((resolve) => {
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
      URL.revokeObjectURL(url);
      resolve();
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve();
    };
    img.src = url;
  });
}

export function triggerPngDownload(
  supportId: PrintSupportId,
  brand: BrandVersion,
  options?: PrintRenderOptions
): Promise<void> {
  const spec = PRINT_SPECS[supportId];
  const svg = buildPrintReadySvg(supportId, brand, options);
  const scale = 6;
  return renderSvgToPngDownload(
    svg,
    spec.viewBoxWidth * scale,
    spec.viewBoxHeight * scale,
    `crealux-${getBrandSlug(brand)}-${spec.fileSlug}-v${brand.version}.png`
  );
}

export function triggerBatPngDownload(
  brand: BrandVersion,
  options?: PrintRenderOptions
): Promise<void> {
  const svg = buildBatOverviewSvg(brand, options);
  return renderSvgToPngDownload(
    svg,
    2400,
    1640,
    `crealux-${getBrandSlug(brand)}-planche-BAT-4-supports-v${brand.version}.png`
  );
}
