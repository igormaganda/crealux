import { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Image as ImageIcon,
  Layers,
  MessageCircle,
  Music2,
  Send,
  Share2,
  ThumbsUp,
} from 'lucide-react';
import { CampaignItem, ChannelId } from '../../types';
import {
  CAMPAIGN_VISUAL_PRESETS,
  DEFAULT_CAMPAIGN_CHANNELS,
  PLATFORM_SPECS,
  buildPromoCarouselSlides,
  getCampaignImage,
} from '../../utils/campaignFormats';
import { IMAGES } from '../../data/crealuxData';
import { SocialBrandGlyph } from '../storefront/SocialEcosystemSection';

interface CampaignPostVisualsProps {
  campaign: CampaignItem;
  brandLabel: string;
  onChangeImage?: (nextUrl: string) => void;
  compact?: boolean;
}

function safeMonogram(name: string): string {
  const parts = (name || 'CL').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (parts[0] || 'CL').slice(0, 2).toUpperCase();
}

function safeHandle(name: string): string {
  const slug = (name || 'crealux')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '');
  return `@${slug || 'studio'}`;
}

export function CampaignPostVisuals({
  campaign,
  brandLabel,
  onChangeImage,
  compact = false,
}: CampaignPostVisualsProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);

  const imageUrl = getCampaignImage(campaign);
  const channels: ChannelId[] =
    campaign.channels && campaign.channels.length > 0
      ? campaign.channels
      : DEFAULT_CAMPAIGN_CHANNELS;

  const isPromo = Boolean(campaign.isPromo);
  const igDel = campaign.deliverables?.find((d) => d.channel === 'Instagram');
  const carouselSlides =
    igDel?.slides && igDel.slides.length > 0
      ? igDel.slides
      : buildPromoCarouselSlides(campaign.name, campaign.objective);

  // Reset carousel to cover slide whenever campaign changes
  useEffect(() => {
    setSlideIdx(0);
  }, [campaign.id, isPromo]);

  const effectiveBrand = campaign.orgName || brandLabel || 'Créalux Client';
  const monogram = safeMonogram(effectiveBrand);
  const handle = safeHandle(effectiveBrand);

  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = IMAGES.beaute;
  };

  const renderInstagramCard = () => {
    const activeSlide = Math.min(slideIdx, carouselSlides.length - 1);
    const totalSlides = isPromo ? carouselSlides.length : 1;
    const rawSlideText = carouselSlides[activeSlide] || '';
    const slideParts = rawSlideText.split(':');
    const slideLabel = slideParts[0]?.trim() || `Slide ${activeSlide + 1}`;
    const slideCopy = slideParts.slice(1).join(':').trim() || campaign.objective;

    // Distinct editorial framing per slide so flipping feels genuinely crafted
    const slideZoom =
      !isPromo || activeSlide === 0
        ? 'scale-100 object-center'
        : activeSlide === 1
        ? 'scale-110 object-top'
        : activeSlide === 2
        ? 'scale-105 object-center'
        : activeSlide === 3
        ? 'scale-110 object-bottom'
        : 'scale-105 object-center';

    return (
      <div
        key="Instagram"
        className="flex flex-col rounded-[12px] border border-[var(--hair-strong)] bg-white overflow-hidden shadow-xs"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-[var(--hair)]">
          <div className="flex items-center gap-2 min-w-0">
            <div className="h-6 w-6 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] p-[1.5px] shrink-0">
              <div className="h-full w-full rounded-full bg-white flex items-center justify-center font-mono text-[8.5px] font-bold text-[#2B1D18]">
                {monogram}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[#181210] truncate leading-tight">
                {handle}
              </div>
              <div className="font-mono text-[9px] text-[var(--muted)] leading-tight">
                {isPromo ? 'Carrousel 4:5' : 'Portrait 4:5'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {isPromo && (
              <span className="rounded-full bg-[#FFF0F6] border border-[#F5C1D9] text-[#A61A5B] px-1.5 py-0.5 font-mono text-[9px] font-semibold">
                {activeSlide + 1}/{totalSlides}
              </span>
            )}
            <SocialBrandGlyph id={PLATFORM_SPECS.Instagram.glyphId} className="h-4 w-4" />
          </div>
        </div>

        {/* 4:5 Media */}
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#231916] group">
          <img
            src={imageUrl}
            alt={`${campaign.name} — aperçu Instagram`}
            referrerPolicy="no-referrer"
            onError={handleImgError}
            className={`h-full w-full object-cover transition-transform duration-500 ${slideZoom}`}
          />

          {/* Slide-specific editorial overlay */}
          {!isPromo || activeSlide === 0 ? (
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/15 flex flex-col justify-between p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[9px] uppercase tracking-wider text-white bg-black/45 backdrop-blur-[2px] px-2 py-0.5 rounded-full">
                  {isPromo ? 'Offre spéciale' : effectiveBrand}
                </span>
                {isPromo && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/90 text-[#A61A5B] px-2 py-0.5 font-mono text-[9px] font-semibold">
                    <Layers className="h-2.5 w-2.5" />
                    5 slides
                  </span>
                )}
              </div>
              <div className="space-y-1">
                <div className="text-[14px] font-semibold leading-snug text-white drop-shadow-sm">
                  {campaign.name}
                </div>
                <div className="text-[11px] leading-snug text-white/90 line-clamp-2">
                  {campaign.objective}
                </div>
                {isPromo && (
                  <div className="pt-1 font-mono text-[9.5px] uppercase tracking-wide text-[#FFD7E8]">
                    Glisser pour découvrir →
                  </div>
                )}
              </div>
            </div>
          ) : activeSlide === 2 ? (
            <div className="absolute inset-0 bg-[#231916]/65 flex flex-col justify-center items-center text-center p-4">
              <div className="w-full rounded-[10px] bg-[#FAF6F1]/95 text-[#231916] p-3.5 space-y-1.5 shadow-md">
                <div className="font-mono text-[9px] uppercase tracking-wider text-[#A61A5B] font-semibold">
                  {slideLabel}
                </div>
                <div className="text-[13px] font-semibold leading-snug">
                  {slideCopy}
                </div>
                <div className="font-mono text-[9.5px] text-[#5C4940] pt-1 border-t border-[#231916]/10">
                  Prix affiché = prix payé (€ / FCFA)
                </div>
              </div>
            </div>
          ) : activeSlide === 4 ? (
            <div className="absolute inset-0 bg-[#2B1220]/75 flex flex-col justify-end p-4 text-white">
              <div className="space-y-2">
                <div className="font-mono text-[9px] uppercase tracking-wider text-[#FFD7E8]">
                  {slideLabel}
                </div>
                <div className="text-[14px] font-semibold leading-snug">
                  {slideCopy}
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#25D366] text-[#0E2417] font-semibold text-[11px] px-3 py-1.5">
                  <MessageCircle className="h-3.5 w-3.5" />
                  Réserver sur WhatsApp
                </div>
              </div>
            </div>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/45 to-black/20 flex flex-col justify-end p-3.5 text-white">
              <div className="font-mono text-[9px] uppercase tracking-wider text-[#FFD7E8] mb-1">
                {slideLabel}
              </div>
              <div className="text-[13px] font-semibold leading-snug">
                {slideCopy}
              </div>
            </div>
          )}

          {/* Carousel prev / next controls */}
          {isPromo && totalSlides > 1 && (
            <>
              <button
                type="button"
                aria-label="Slide Instagram précédente"
                onClick={() => setSlideIdx((p) => (p - 1 + totalSlides) % totalSlides)}
                className="absolute left-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Slide Instagram suivante"
                onClick={() => setSlideIdx((p) => (p + 1) % totalSlides)}
                className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        {/* Dots + IG action bar */}
        <div className="px-3 py-2 space-y-1.5 bg-white mt-auto">
          {isPromo && totalSlides > 1 && (
            <div className="flex items-center justify-center gap-1 pb-0.5">
              {carouselSlides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Aller à la slide ${idx + 1}`}
                  onClick={() => setSlideIdx(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === activeSlide ? 'w-4 bg-[#DD2A7B]' : 'w-1.5 bg-[#D4C8C0]'
                  }`}
                />
              ))}
            </div>
          )}
          <div className="flex items-center justify-between text-[#231916]">
            <div className="flex items-center gap-2.5">
              <Heart className="h-4 w-4" />
              <MessageCircle className="h-4 w-4" />
              <Send className="h-3.5 w-3.5" />
            </div>
            <Bookmark className="h-4 w-4" />
          </div>
          <p className="text-[10.5px] text-[var(--muted)] leading-snug line-clamp-2">
            <span className="font-semibold text-[#181210]">{handle}</span> {campaign.generatedCopy}
          </p>
        </div>
      </div>
    );
  };

  const renderFacebookCard = () => (
    <div
      key="Facebook"
      className="flex flex-col rounded-[12px] border border-[var(--hair-strong)] bg-white overflow-hidden shadow-xs"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-[var(--hair)]">
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-6 w-6 rounded-full bg-[#1877F2] text-white flex items-center justify-center font-mono text-[8.5px] font-bold shrink-0">
            {monogram}
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-[#181210] truncate leading-tight">
              {effectiveBrand}
            </div>
            <div className="font-mono text-[9px] text-[var(--muted)] leading-tight">
              {isPromo ? 'Album promo 1:1' : 'Post carré 1:1'}
            </div>
          </div>
        </div>
        <SocialBrandGlyph id={PLATFORM_SPECS.Facebook.glyphId} className="h-4 w-4 shrink-0" />
      </div>

      {/* Caption above media (Facebook style) */}
      <div className="px-3 py-1.5 text-[10.5px] text-[#231916] leading-snug line-clamp-2">
        {campaign.generatedCopy}
      </div>

      {/* 1:1 Media */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#231916]">
        <img
          src={imageUrl}
          alt={`${campaign.name} — aperçu Facebook`}
          referrerPolicy="no-referrer"
          onError={handleImgError}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/20 to-transparent flex flex-col justify-end p-3.5 text-white">
          <div className="font-mono text-[9px] uppercase tracking-wider text-white/85 mb-0.5">
            {isPromo ? 'Offre locale' : '1080 × 1080 px'}
          </div>
          <div className="text-[13.5px] font-semibold leading-snug line-clamp-2">
            {campaign.name}
          </div>
          <div className="text-[10.5px] text-white/90 line-clamp-1 mt-0.5">
            {campaign.objective}
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="mt-auto grid grid-cols-3 border-t border-[var(--hair)] bg-[#FAF9F7] px-2 py-2 text-[10px] font-medium text-[#4B3F39]">
        <span className="inline-flex items-center justify-center gap-1">
          <ThumbsUp className="h-3 w-3" />
          J’aime
        </span>
        <span className="inline-flex items-center justify-center gap-1">
          <MessageCircle className="h-3 w-3" />
          Avis
        </span>
        <span className="inline-flex items-center justify-center gap-1">
          <Share2 className="h-3 w-3" />
          Partager
        </span>
      </div>
    </div>
  );

  const renderTikTokCard = () => (
    <div
      key="TikTok"
      className="flex flex-col rounded-[12px] border border-[var(--hair-strong)] bg-[#141112] overflow-hidden shadow-xs"
    >
      {/* Top bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-white/10 text-white">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-mono text-[9px] uppercase tracking-wider text-white/75 truncate">
            9:16 · 30 s
          </span>
        </div>
        <SocialBrandGlyph id={PLATFORM_SPECS.TikTok.glyphId} className="h-4 w-4 shrink-0" />
      </div>

      {/* 9:16 Vertical Media */}
      <div className="relative aspect-[9/16] w-full overflow-hidden bg-[#141112] flex-1">
        <img
          src={imageUrl}
          alt={`${campaign.name} — aperçu TikTok`}
          referrerPolicy="no-referrer"
          onError={handleImgError}
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/88" />

        {/* Mini tabs */}
        <div className="absolute top-2.5 inset-x-0 flex items-center justify-center gap-2 text-[9.5px] font-medium text-white/75">
          <span>Suivis</span>
          <span className="text-white font-semibold underline underline-offset-4">Pour toi</span>
        </div>

        {/* Right vertical action rail */}
        <div className="absolute right-2 bottom-16 flex flex-col items-center gap-3 text-white drop-shadow">
          <div className="h-6 w-6 rounded-full border border-white bg-[#C2622D] text-[8px] font-mono font-bold flex items-center justify-center">
            {monogram}
          </div>
          <Heart className="h-4.5 w-4.5" />
          <MessageCircle className="h-4.5 w-4.5" />
          <Bookmark className="h-4.5 w-4.5" />
          <Share2 className="h-4 w-4" />
        </div>

        {/* Bottom hook & music line */}
        <div className="absolute inset-x-0 bottom-0 p-3 pr-10 space-y-1 text-white">
          <div className="inline-block rounded-[5px] bg-black/55 px-1.5 py-0.5 font-mono text-[8.5px] uppercase text-[#FFD9C4]">
            {isPromo ? 'Hook promo' : 'Script vertical'}
          </div>
          <div className="text-[12.5px] font-semibold leading-tight line-clamp-2">
            {campaign.name}
          </div>
          <div className="text-[10px] text-white/85 line-clamp-2 leading-snug">
            {campaign.objective}
          </div>
          <div className="flex items-center gap-1 pt-0.5 text-[9.5px] text-white/80 font-mono truncate">
            <Music2 className="h-3 w-3 shrink-0" />
            <span className="truncate">{handle} · son original</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderLinkedInCard = () => (
    <div
      key="LinkedIn"
      className="flex flex-col rounded-[12px] border border-[var(--hair-strong)] bg-white overflow-hidden shadow-xs"
    >
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-[var(--hair)]">
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-6 w-6 rounded-[5px] bg-[#0A66C2] text-white flex items-center justify-center font-mono text-[8.5px] font-bold shrink-0">
            {monogram}
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-[#181210] truncate leading-tight">
              {effectiveBrand}
            </div>
            <div className="font-mono text-[9px] text-[var(--muted)] leading-tight">
              {isPromo ? 'Carrousel PDF 4:5' : 'Post éditorial 4:5'}
            </div>
          </div>
        </div>
        <SocialBrandGlyph id={PLATFORM_SPECS.LinkedIn.glyphId} className="h-4 w-4 shrink-0" />
      </div>

      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#0E2438]">
        <img
          src={imageUrl}
          alt={`${campaign.name} — aperçu LinkedIn`}
          referrerPolicy="no-referrer"
          onError={handleImgError}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A2540]/92 via-[#0A2540]/25 to-transparent flex flex-col justify-end p-3.5 text-white">
          <div className="font-mono text-[9px] uppercase tracking-wider text-[#BBD6F2] mb-0.5">
            {effectiveBrand}
          </div>
          <div className="text-[13px] font-semibold leading-snug line-clamp-2">
            {campaign.name}
          </div>
          <div className="text-[10.5px] text-white/88 line-clamp-2 mt-0.5">
            {campaign.objective}
          </div>
        </div>
      </div>

      <div className="mt-auto grid grid-cols-3 border-t border-[var(--hair)] bg-[#F7F9FC] px-2 py-2 text-[10px] font-medium text-[#334E68]">
        <span className="inline-flex items-center justify-center gap-1">
          <ThumbsUp className="h-3 w-3" />
          J’aime
        </span>
        <span className="inline-flex items-center justify-center gap-1">
          <MessageCircle className="h-3 w-3" />
          Réagir
        </span>
        <span className="inline-flex items-center justify-center gap-1">
          <Share2 className="h-3 w-3" />
          Diffuser
        </span>
      </div>
    </div>
  );

  // Consistent ordering: Facebook, Instagram (featured center/first if needed), TikTok, LinkedIn
  const orderedChannels: ChannelId[] = ['Facebook', 'Instagram', 'TikTok', 'LinkedIn'].filter(
    (ch): ch is ChannelId => channels.includes(ch as ChannelId)
  );

  const gridCols =
    orderedChannels.length >= 4
      ? 'grid-cols-1 sm:grid-cols-2'
      : compact
      ? 'grid-cols-1 sm:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="space-y-3">
      {/* Header + Photo switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--muted)]">
            Aperçus visuels ({orderedChannels.length} formats natifs)
          </span>
          {isPromo && (
            <span className="rounded-full bg-[#FFF0F6] border border-[#F5C1D9] text-[#A61A5B] px-2 py-0.5 font-mono text-[9.5px] font-semibold">
              Carrousel IG interactif
            </span>
          )}
        </div>
        {onChangeImage && (
          <button
            type="button"
            onClick={() => setPickerOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 h-[30px] px-2.5 rounded-[7px] border border-[var(--hair-strong)] bg-[var(--page)] text-[11.5px] font-medium text-[var(--ink)] hover:bg-[var(--hover)] cursor-pointer"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            {pickerOpen ? 'Fermer les photos' : 'Changer le visuel'}
          </button>
        )}
      </div>

      {/* Inline photo preset picker */}
      {onChangeImage && pickerOpen && (
        <div className="rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] p-3 space-y-2">
          <div className="font-mono text-[10px] uppercase text-[var(--muted)]">
            Bibliothèque visuelle studio — choisissez une photo appliquée à tous les formats
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {CAMPAIGN_VISUAL_PRESETS.map((preset) => {
              const active = imageUrl === preset.url;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onChangeImage(preset.url)}
                  className={`group relative aspect-square rounded-[8px] overflow-hidden border-2 cursor-pointer transition-all ${
                    active
                      ? 'border-[var(--cta)] ring-2 ring-[var(--cta)]/25'
                      : 'border-transparent hover:border-[var(--hair-strong)]'
                  }`}
                  title={preset.label}
                  aria-label={`Choisir le visuel ${preset.label}`}
                >
                  <img
                    src={preset.url}
                    alt={preset.label}
                    referrerPolicy="no-referrer"
                    onError={handleImgError}
                    className="h-full w-full object-cover"
                  />
                  {active && (
                    <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-[var(--cta)] text-white flex items-center justify-center shadow">
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Platform post mockups */}
      <div className={`grid ${gridCols} gap-3 items-start`}>
        {orderedChannels.map((ch) => {
          if (ch === 'Facebook') return renderFacebookCard();
          if (ch === 'Instagram') return renderInstagramCard();
          if (ch === 'TikTok') return renderTikTokCard();
          return renderLinkedInCard();
        })}
      </div>

      {/* Honest-state disclaimer */}
      <p className="font-mono text-[10px] text-[var(--muted)] leading-snug">
        Maquettes générées depuis votre visuel et la copy {campaign.engine} — les icônes
        d’interaction sont illustratives.
      </p>
    </div>
  );
}
