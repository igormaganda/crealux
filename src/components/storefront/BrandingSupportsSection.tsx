import { useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  CalendarPlus,
  Check,
  Download,
  Heart,
  MessageCircle,
  Share2,
  Upload,
} from 'lucide-react';
import { AppRoute } from '../../types';
import { BRANDING_SUPPORTS } from '../../data/crealuxData';
import { PrintSupportId, triggerSvgDownload } from '../../utils/printFileGenerator';
import { Button, ImageWithFallback, SectionKicker } from '../ui/Primitives';
import { SocialBrandGlyph } from './SocialEcosystemSection';

interface BrandingSupportsSectionProps {
  onNavigate: (route: AppRoute) => void;
  onLaunchCampaign?: () => void;
  initialPreset?: { name: string; city: string; color: string };
  sectorImage?: string;
  kicker?: string;
  heading?: string;
}

const BRAND_PRESETS = [
  { name: 'Maison Karité', city: 'DAKAR', color: '#2B1D18' },
  { name: 'Atelier Ndar', city: 'SAINT-LOUIS', color: '#C8430F' },
  { name: 'Boutique Teranga', city: 'ABIDJAN', color: '#3B4236' },
];

const INK_SWATCHES = ['#2B1D18', '#C8430F', '#4A2341', '#2B3B35'];

export function BrandingSupportsSection({
  onNavigate,
  onLaunchCampaign,
  initialPreset,
  sectorImage,
  kicker = 'Supports créatifs & branding',
  heading = 'Vos réseaux sociaux, mais aussi tout ce que vos clientes tiennent en main.',
}: BrandingSupportsSectionProps) {
  const [activeId, setActiveId] = useState<string>('totebag');
  const [brandName, setBrandName] = useState(initialPreset?.name || 'Maison Karité');
  const [brandSub, setBrandSub] = useState(initialPreset?.city || 'DAKAR');
  const [inkColor, setInkColor] = useState(initialPreset?.color || '#2B1D18');
  const [uploadedLogo, setUploadedLogo] = useState<string | undefined>(undefined);

  const supports = BRANDING_SUPPORTS.map((s) =>
    s.id === 'reseaux' && sectorImage ? { ...s, image: sectorImage } : s
  );

  const activeSupport = supports.find((s) => s.id === activeId) || supports[0];

  const monogram =
    brandName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || 'CX';

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.size > 2 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedLogo(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleQuickSvg = () => {
    if (activeSupport.id === 'reseaux') return;
    triggerSvgDownload(
      activeSupport.id as PrintSupportId,
      {
        version: 1,
        savedAt: new Date().toISOString().slice(0, 10),
        name: brandName || 'Ma Marque',
        city: brandSub || 'Dakar',
        country: '',
        timezone: 'Africa/Dakar',
        primaryColor: inkColor,
        secondaryColor: '#C8430F',
        fontStyle: 'Éditoriale sobre',
        tone: 'Atelier & savoir-faire local',
        logoMode: uploadedLogo ? 'upload' : 'monogram',
        monogramText: monogram,
        logoDataUrl: uploadedLogo,
        note: 'Aperçu rapide',
      },
      { showGuides: true, inkOverride: inkColor, lockup: 'full' }
    );
  };

  const renderMark = (sizeClass = 'h-10 w-10 text-[14px]') => {
    if (uploadedLogo) {
      return (
        <img
          src={uploadedLogo}
          alt={`Logo ${brandName}`}
          className={`${sizeClass} object-contain mix-blend-multiply rounded-[4px]`}
        />
      );
    }
    return (
      <div
        className={`${sizeClass} inline-flex items-center justify-center rounded-[7px] font-bold tracking-[0.04em] text-[#FBF5EE]`}
        style={{ backgroundColor: inkColor }}
      >
        {monogram}
      </div>
    );
  };

  return (
    <section
      id="supports"
      className="border-b border-[var(--hair)] bg-[var(--surface-soft)]"
    >
      <div className="cx-container py-[50px] sm:py-[50px] space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <SectionKicker>{kicker}</SectionKicker>
            <h2 className="cx-h2 mt-2">{heading}</h2>
            <p className="mt-3 text-[15px] text-[var(--muted)] leading-relaxed">
              À partir d’un seul kit de marque, Créalux décline vos visuels digitaux et prépare vos
              maquettes prêtes pour l’impression et la broderie locale.
            </p>
          </div>

          <div className="font-mono text-[12px] text-[var(--muted)] shrink-0">
            5 supports inclus · Export SVG & PNG HD
          </div>
        </div>

        {/* Visual gallery strip of all 5 supports */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {supports.map((support) => {
            const isActive = support.id === activeId;
            return (
              <button
                key={support.id}
                type="button"
                onClick={() => setActiveId(support.id)}
                className={`cx-lift group rounded-[16px] border bg-[var(--panel)] overflow-hidden text-left cursor-pointer flex flex-col ${
                  isActive
                    ? 'border-[var(--cta)] ring-1 ring-[var(--cta)]/25'
                    : 'border-[var(--hair)] hover:border-[var(--hair-strong)]'
                }`}
              >
                <div className="aspect-square w-full overflow-hidden border-b border-[var(--hair)] bg-[var(--page)]">
                  <ImageWithFallback
                    src={support.image}
                    alt={support.label}
                    className="h-full w-full object-cover"
                    fallbackTitle={support.label}
                  />
                </div>
                <div className="p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[14px] font-medium text-[var(--ink)] truncate">
                      {support.label}
                    </div>
                    <div className="font-mono text-[10px] uppercase text-[var(--muted)] truncate mt-0.5">
                      {isActive ? 'Aperçu ouvert' : 'Voir le détail'}
                    </div>
                  </div>
                  {isActive && (
                    <span
                      className="h-2 w-2 rounded-full bg-[var(--cta)] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Studio Preview Panel */}
        <div className="cx-panel rounded-[20px] border border-[var(--hair-strong)] bg-[var(--panel)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Mockup Canvas with pixel-accurate live overlays on all 4 physical supports */}
          <div className="lg:col-span-6 relative bg-[var(--surface-soft)] border-b lg:border-b-0 lg:border-r border-[var(--hair)] flex items-center justify-center overflow-hidden">
            <div
              className={`relative w-full overflow-hidden ${
                activeSupport.id === 'kakemono' ? 'aspect-[3/4] max-h-[540px]' : 'aspect-square max-h-[520px]'
              }`}
            >
              <ImageWithFallback
                src={activeSupport.image}
                alt={activeSupport.title}
                className="h-full w-full object-cover"
                fallbackTitle={activeSupport.label}
              />

              {/* Réseaux sociaux: live social glyphs + illustrative engagement strip */}
              {activeSupport.id === 'reseaux' && (
                <>
                  <div className="absolute top-3 left-3 flex items-center -space-x-1.5 bg-[var(--panel)]/92 backdrop-blur-sm border border-[var(--hair)] rounded-full px-2 py-1.5 shadow-sm">
                    <SocialBrandGlyph id="facebook" className="h-5 w-5" />
                    <SocialBrandGlyph id="instagram" className="h-5 w-5" />
                    <SocialBrandGlyph id="tiktok" className="h-5 w-5" />
                    <SocialBrandGlyph id="linkedin" className="h-5 w-5" />
                  </div>
                  <div className="absolute top-3 right-3 inline-flex items-center gap-2 bg-[#1A1017]/82 backdrop-blur-sm text-[#FBF5EE] rounded-full px-3 py-1.5 text-[11px] font-medium">
                    <Heart className="h-3.5 w-3.5 text-[#FF8DA8]" />
                    <MessageCircle className="h-3.5 w-3.5 text-[#FFBE94]" />
                    <Share2 className="h-3.5 w-3.5 text-[#7BE0A3]" />
                    <Bookmark className="h-3.5 w-3.5 text-[#FBE7B8]" />
                  </div>
                </>
              )}

              {/* Tote bag: centered cleanly on blank canvas */}
              {activeSupport.id === 'totebag' && (
                <div className="pointer-events-none absolute top-[66%] left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 text-center select-none px-4">
                  {renderMark('h-11 w-11 text-[16px]')}
                  <div style={{ color: inkColor }} className="opacity-92">
                    <div className="text-[15px] sm:text-[17px] font-semibold tracking-[0.07em] uppercase leading-tight whitespace-nowrap max-w-[160px] truncate">
                      {brandName || 'Votre marque'}
                    </div>
                    <div className="mt-0.5 font-mono text-[9px] tracking-[0.2em] uppercase opacity-75">
                      {brandSub || 'ATELIER'}
                    </div>
                  </div>
                </div>
              )}

              {/* T-shirt: aligned along folded chest plane (+20deg) */}
              {activeSupport.id === 'tshirt' && (
                <div
                  className="pointer-events-none absolute top-[50%] left-[47%] flex flex-col items-center gap-1 text-center select-none"
                  style={{
                    transform: 'translate(-50%, -50%) rotate(20deg) skewX(-16deg) scaleY(0.84)',
                    color: inkColor,
                  }}
                >
                  {renderMark('h-10 w-10 text-[14px]')}
                  <div className="text-[10px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap max-w-[120px] truncate">
                    {brandName || 'Votre marque'}
                  </div>
                </div>
              )}

              {/* Cap: aligned on front panel */}
              {activeSupport.id === 'casquette' && (
                <div
                  className="pointer-events-none absolute top-[43%] left-[58%] flex flex-col items-center gap-0.5 text-center select-none"
                  style={{ transform: 'translate(-50%, -50%) rotate(-6deg)', color: inkColor }}
                >
                  {renderMark('h-11 w-11 text-[15px]')}
                  <div className="font-mono text-[8px] font-semibold tracking-[0.16em] uppercase">
                    {brandSub || 'ATELIER'}
                  </div>
                </div>
              )}

              {/* Kakémono: live miniature banner mapped onto stand area in 3:4 photo (x:36.2-63.6%, y:20-66%) */}
              {activeSupport.id === 'kakemono' && (
                <div
                  className="pointer-events-none absolute top-[20%] left-1/2 -translate-x-1/2 w-[27.4%] h-[46%] flex flex-col overflow-hidden border border-black/15 shadow-sm select-none"
                  style={{ backgroundColor: '#FBF5EE' }}
                >
                  <div
                    className="flex flex-col items-center justify-center gap-1.5 px-1.5 py-3 flex-[0.48]"
                    style={{ backgroundColor: inkColor }}
                  >
                    {uploadedLogo ? (
                      <div className="bg-white rounded-[4px] p-0.5">
                        <img src={uploadedLogo} alt="" className="h-6 w-6 object-contain" />
                      </div>
                    ) : (
                      <div className="h-6 w-6 rounded-[4px] bg-[#FBF5EE] flex items-center justify-center font-bold text-[10px]" style={{ color: inkColor }}>
                        {monogram}
                      </div>
                    )}
                    <div className="text-[7px] sm:text-[8px] font-semibold uppercase tracking-[0.06em] text-[#FBF5EE] text-center leading-tight line-clamp-2">
                      {brandName || 'Votre marque'}
                    </div>
                  </div>
                  <div className="h-2.5 w-full bg-[#C8430F]" />
                  <div className="flex-1 flex flex-col justify-between p-2 text-left">
                    <div className="text-[7px] sm:text-[8px] font-bold leading-tight" style={{ color: inkColor }}>
                      Votre marque, en grand.
                    </div>
                    <div className="font-mono text-[6px] uppercase tracking-[0.1em] text-[#6B5A52] truncate">
                      {brandSub || 'DAKAR'}
                    </div>
                  </div>
                </div>
              )}

              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 bg-[var(--panel)]/92 backdrop-blur-sm border border-[var(--hair)] rounded-[10px] px-3 py-2">
                <span className="font-mono text-[10px] uppercase text-[var(--muted)] truncate">
                  {activeSupport.monoCategory}
                </span>
                <span className="font-mono text-[10px] uppercase text-[var(--ink)] shrink-0">
                  Aperçu en direct
                </span>
              </div>
            </div>
          </div>

          {/* Right: Live brand customizer & print specs */}
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="font-mono text-[11px] uppercase tracking-[0.05em] text-[var(--live-text)]">
                {activeSupport.label}
              </div>
              <h3 className="text-[22px] sm:text-[26px] font-semibold leading-tight tracking-[-0.015em] text-[var(--ink)]">
                {activeSupport.title}
              </h3>
              <p className="text-[14px] text-[var(--muted)] leading-relaxed">
                {activeSupport.description}
              </p>

              {/* Specs */}
              <div className="border-t border-b border-[var(--hair)] py-4 space-y-2 text-[13px]">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="text-[var(--muted)]">Formats & dimensions</span>
                  <span className="cx-mono-data text-[var(--ink)]">{activeSupport.specs}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="text-[var(--muted)]">Livrables</span>
                  <span className="text-[var(--ink)]">{activeSupport.deliverables}</span>
                </div>
              </div>

              {/* Interactive Brand Preview Controls */}
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[13px] font-medium text-[var(--ink)]">
                    Tester avec votre marque ou votre logo
                  </div>
                  <label className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase text-[var(--cta)] hover:underline cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadedLogo ? 'Changer de logo' : 'Tester mon logo'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {BRAND_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => {
                        setBrandName(preset.name);
                        setBrandSub(preset.city);
                        setInkColor(preset.color);
                      }}
                      className={`h-[34px] px-3 rounded-full border text-[12px] cursor-pointer ${
                        brandName === preset.name
                          ? 'border-[var(--cta)] bg-[var(--peach)]/60 text-[var(--ink)] font-medium'
                          : 'border-[var(--hair-strong)] text-[var(--muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                  <div className="flex items-center gap-1.5 pl-1">
                    {INK_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`Couleur ${hex}`}
                        onClick={() => setInkColor(hex)}
                        className={`h-6 w-6 rounded-full border cursor-pointer ${
                          inkColor === hex ? 'border-[var(--ink)] ring-2 ring-[var(--peach)]' : 'border-black/15'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    aria-label="Nom de votre marque"
                    placeholder="Nom de marque"
                    className="sm:col-span-2 h-[42px] rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[14px] text-[var(--ink)]"
                  />
                  <input
                    type="text"
                    value={brandSub}
                    onChange={(e) => setBrandSub(e.target.value.toUpperCase())}
                    aria-label="Ville ou sous-titre"
                    placeholder="VILLE"
                    className="h-[42px] rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[12px] uppercase text-[var(--ink)]"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[var(--hair)]">
              {activeSupport.id !== 'reseaux' ? (
                <button
                  type="button"
                  onClick={handleQuickSvg}
                  className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-[var(--cta)]" />
                  Tester le gabarit SVG
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[13px] text-[var(--muted)]">
                  <Check className="h-4 w-4 text-[var(--live-text)]" />
                  Généré depuis votre kit de marque
                </span>
              )}
              <div className="flex flex-wrap gap-2">
                {activeSupport.id === 'reseaux' && onLaunchCampaign && (
                  <Button variant="ghost" size="md" onClick={onLaunchCampaign}>
                    <CalendarPlus className="h-4 w-4" />
                    Lancer une campagne
                  </Button>
                )}
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => onNavigate({ zone: 'member', tab: 'kit' })}
                >
                  Configurer ma marque
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
