import { useState } from 'react';
import {
  Archive,
  ArrowRight,
  CalendarPlus,
  Check,
  ChevronDown,
  Layers,
  MessageCircle,
  Send,
} from 'lucide-react';
import {
  AppRoute,
  BrandVersion,
  CampaignItem,
  ChannelId,
  MarronnierPost,
  MessagingSettings,
  PlanItem,
  PlanningEvent,
  SocialConnector,
  ViewDataState,
} from '../../types';
import { IMAGES, TIMEZONE_LABELS } from '../../data/crealuxData';
import {
  PLATFORM_SPECS,
  getCampaignImage,
  getEventChannels,
  getMonthOption,
} from '../../utils/campaignFormats';
import {
  buildTelegramShareUrl,
  buildWhatsAppUrl,
  formatBatchValidationMessage,
  triggerMonthlyPackZip,
} from '../../utils/messagingAndExports';
import { SocialBrandGlyph } from '../storefront/SocialEcosystemSection';
import {
  Button,
  EmptyBlock,
  ErrorBlock,
  PricePair,
  SectionKicker,
} from '../ui/Primitives';

interface DashboardViewProps {
  brand: BrandVersion;
  posts: MarronnierPost[];
  campaigns: CampaignItem[];
  planning: PlanningEvent[];
  connectors: SocialConnector[];
  activePlan?: PlanItem;
  messaging?: MessagingSettings;
  viewState: ViewDataState;
  onRetry: () => void;
  onNavigate: (route: AppRoute) => void;
  onUpdatePost: (id: string, patch: Partial<MarronnierPost>) => void;
  onUpdateCampaign: (id: string, patch: Partial<CampaignItem>) => void;
  onLaunchCampaign: () => void;
  onToast?: (msg: string, tone?: 'neutral' | 'live' | 'danger') => void;
}

function getPostThumb(post: MarronnierPost): string {
  if (post.imageUrl) return post.imageUrl;
  const t = post.title.toLowerCase();
  if (t.includes('korité') || t.includes('korite')) return IMAGES.campaignKorite;
  if (t.includes('tabaski')) return IMAGES.campaignTabaski;
  if (t.includes('indépendance') || t.includes('abidjan')) return IMAGES.campaignAbidjan;
  if (t.includes('baobab') || t.includes('sérum')) return IMAGES.campaignSerum;
  if (post.visualTone === 'terracotta') return IMAGES.beaute;
  if (post.visualTone === 'cream') return IMAGES.atelierFlatlay;
  return IMAGES.commerces;
}

export function DashboardView({
  brand,
  posts,
  campaigns,
  planning,
  connectors,
  activePlan,
  messaging,
  viewState,
  onRetry,
  onNavigate,
  onUpdatePost,
  onUpdateCampaign,
  onLaunchCampaign,
  onToast,
}: DashboardViewProps) {
  const kitDone = Boolean(brand.name);
  const firstValidationDone =
    posts.some((p) => ['valide', 'programme', 'publie'].includes(p.status)) ||
    campaigns.some((c) => ['valide', 'programme', 'publie'].includes(c.status));
  const firstPubDone =
    posts.some((p) => p.status === 'publie') ||
    campaigns.some((c) => c.status === 'publie');

  const funnelSteps = [
    { label: 'Kit finalisé', detail: `Charte v${brand.version}`, done: kitDone },
    { label: 'Première validation', detail: 'Accord humain traçable', done: firstValidationDone },
    { label: 'Première publication', detail: 'Diffusé ou exporté', done: firstPubDone },
  ];
  const doneStepsCount = funnelSteps.filter((s) => s.done).length;
  const [showOnboarding, setShowOnboarding] = useState(doneStepsCount < 3);

  if (viewState === 'error') {
    return <ErrorBlock onRetry={onRetry} />;
  }

  if (viewState === 'empty') {
    return (
      <EmptyBlock
        title="Votre studio est prêt à démarrer"
        message="Commencez par renseigner votre kit de marque en 3 étapes pour générer vos premiers marronniers et activer votre planning."
        actionLabel="Configurer le kit de marque"
        onAction={() => onNavigate({ zone: 'member', tab: 'kit' })}
      />
    );
  }

  const pendingPosts = posts.filter((p) => p.status === 'en_attente');
  const pendingCampaigns = campaigns.filter((c) => c.status === 'en_attente');
  const totalPending = pendingPosts.length + pendingCampaigns.length;

  // Dynamic honest metrics derived from actual app state
  const activePostsCount = posts.filter((p) =>
    ['valide', 'programme', 'publie'].includes(p.status)
  ).length;
  const activeCampaignsCount = campaigns.filter((c) =>
    ['valide', 'programme', 'publie'].includes(c.status)
  ).length;
  const quotaUsed = activePostsCount + activeCampaignsCount;
  const quotaTotal = activePlan?.postsPerMonth || 20;
  const quotaPct = Math.min(100, Math.round((quotaUsed / Math.max(1, quotaTotal)) * 100));

  const connectedCount = connectors.filter((c) => c.connected).length;
  const promoCampaignsCount = campaigns.filter((c) => c.isPromo).length;
  const upcoming = planning
    .filter((e) => e.state !== 'ecartee')
    .sort((a, b) => a.dateIso.localeCompare(b.dateIso))
    .slice(0, 4);

  const monogram =
    brand.monogramText ||
    brand.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() ||
    'CX';

  return (
    <div className="space-y-5">
      {/* 1. Brand-personalized creator header + direct Campaign Launch CTA */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          {brand.logoDataUrl ? (
            <img
              src={brand.logoDataUrl}
              alt={brand.name}
              className="h-12 w-12 rounded-[14px] object-cover border shrink-0 bg-white"
              style={{ borderColor: brand.secondaryColor || 'var(--hair-strong)' }}
            />
          ) : (
            <div
              className="h-12 w-12 rounded-[14px] flex items-center justify-center font-mono text-[15px] font-bold text-[#FBF5EE] shrink-0 shadow-xs"
              style={{
                backgroundColor: brand.primaryColor || '#2B211B',
                boxShadow: `0 0 0 2px ${brand.secondaryColor || '#C2622D'}40`,
              }}
            >
              {monogram}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--muted)]">
              <span>{brand.city}</span>
              <span aria-hidden="true">·</span>
              <span>{TIMEZONE_LABELS[brand.timezone]}</span>
              <span aria-hidden="true">·</span>
              <span>Charte v{brand.version}</span>
            </div>
            <h1 className="cx-h2 mt-0.5 truncate">Bonjour, {brand.name}.</h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button variant="ghost" size="sm" onClick={() => onNavigate({ zone: 'member', tab: 'kit' })}>
            Modifier la charte
          </Button>
          <Button variant="primary" size="sm" onClick={onLaunchCampaign}>
            <CalendarPlus className="h-4 w-4" />
            Nouvelle campagne
          </Button>
        </div>
      </header>

      {/* 2. Collapsible activation banner (stays sleek once 3/3 completed) */}
      <section className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowOnboarding((v) => !v)}
          className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[var(--hover)]/50 transition-colors"
        >
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span
              className={`h-6 w-6 rounded-full inline-flex items-center justify-center font-mono text-[10px] font-bold shrink-0 ${
                doneStepsCount === 3
                  ? 'bg-[#E2F1E8] text-[#156436]'
                  : 'bg-[var(--peach)] text-[var(--cta)]'
              }`}
            >
              {doneStepsCount === 3 ? <Check className="h-3.5 w-3.5" /> : doneStepsCount}
            </span>
            <span className="text-[13px] font-semibold text-[var(--ink)]">
              {doneStepsCount === 3
                ? 'Studio prêt · 3/3 étapes validées'
                : `Mise en route · ${doneStepsCount}/3 étapes validées`}
            </span>
            <span className="hidden sm:inline font-mono text-[11px] text-[var(--muted)]">
              Charte v{brand.version} · Validation humaine active
            </span>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-[var(--muted)] shrink-0 transition-transform ${
              showOnboarding ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showOnboarding && (
          <div className="px-4 pb-4 pt-2 border-t border-[var(--hair)] grid grid-cols-1 md:grid-cols-3 gap-3">
            {funnelSteps.map((step, i) => (
              <div key={step.label} className="flex items-start gap-2.5">
                <div
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] font-semibold ${
                    step.done
                      ? 'border-[var(--cta)] bg-[var(--peach)] text-[var(--cta)]'
                      : 'border-[var(--hair-strong)] bg-[var(--surface-soft)] text-[var(--muted)]'
                  }`}
                >
                  {step.done ? <Check className="h-3 w-3" /> : i + 1}
                </div>
                <div>
                  <div className="text-[13px] font-semibold text-[var(--ink)]">{step.label}</div>
                  <div className="font-mono text-[10.5px] text-[var(--muted)]">{step.detail}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Priority Action Split: "À valider aujourd'hui" + Dark-Plum WhatsApp/Telegram Hub */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Action queue with real thumbnails & social icons */}
        <div className="lg:col-span-7 rounded-[16px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <SectionKicker>Priorité du jour</SectionKicker>
              <h2 className="text-[18px] font-semibold text-[var(--ink)] mt-0.5">
                À valider aujourd’hui ({totalPending})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'member', tab: 'marronniers' })}
              className="font-mono text-[11.5px] text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer shrink-0"
            >
              Tout voir
            </button>
          </div>

          {totalPending === 0 ? (
            <div className="flex-1 rounded-[12px] border border-dashed border-[var(--hair-strong)] bg-[var(--page)] p-6 flex flex-col items-center justify-center text-center gap-3">
              <span className="h-10 w-10 rounded-full bg-[#E2F1E8] text-[#156436] flex items-center justify-center">
                <Check className="h-5 w-5" />
              </span>
              <div>
                <div className="text-[14.5px] font-semibold text-[var(--ink)]">
                  Tout est validé — votre planning est prêt.
                </div>
                <p className="text-[12.5px] text-[var(--muted)] mt-0.5">
                  Lancez une nouvelle campagne multi-plateformes si vous avez une offre en vue.
                </p>
              </div>
              <Button variant="primary" size="sm" onClick={onLaunchCampaign}>
                <CalendarPlus className="h-3.5 w-3.5" />
                Lancer une campagne
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-[var(--hair)] border-t border-[var(--hair)]">
              {/* Pending campaigns first */}
              {pendingCampaigns.slice(0, 2).map((camp) => {
                const chList: ChannelId[] = camp.channels || [camp.channel];
                return (
                  <div
                    key={camp.id}
                    className="py-3.5 flex items-center gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate({ zone: 'member', tab: 'campagnes' })}
                      className="h-14 w-14 rounded-[10px] overflow-hidden border border-[var(--hair)] bg-[#231916] shrink-0 cursor-pointer"
                    >
                      <img
                        src={getCampaignImage(camp)}
                        alt={camp.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </button>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[9.5px] uppercase font-semibold rounded-full bg-[var(--peach)]/70 text-[var(--ink)] px-2 py-0.5">
                          Campagne
                        </span>
                        {camp.isPromo && (
                          <span className="inline-flex items-center gap-1 font-mono text-[9.5px] uppercase font-semibold rounded-full bg-[#FFF0F6] text-[#A61A5B] border border-[#F5C1D9] px-2 py-0.5">
                            <Layers className="h-2.5 w-2.5" />
                            IG Carrousel
                          </span>
                        )}
                      </div>
                      <div className="text-[14px] font-semibold text-[var(--ink)] truncate">
                        {camp.name}
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center -space-x-1">
                          {chList.slice(0, 4).map((ch) => (
                            <span
                              key={ch}
                              className="h-4.5 w-4.5 rounded-full bg-white border border-[var(--hair)] flex items-center justify-center"
                            >
                              <SocialBrandGlyph id={PLATFORM_SPECS[ch].glyphId} className="h-3 w-3" />
                            </span>
                          ))}
                        </div>
                        <span className="font-mono text-[10px] text-[var(--muted)] truncate">
                          {getMonthOption(camp.targetMonth || '2027-03').shortLabel}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        onUpdateCampaign(camp.id, { status: 'valide' });
                        onToast?.(`Campagne « ${camp.name} » validée.`, 'live');
                      }}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Valider
                    </Button>
                  </div>
                );
              })}

              {/* Pending marronniers */}
              {pendingPosts.slice(0, 2).map((post) => (
                <div
                  key={post.id}
                  className="py-3.5 flex items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onNavigate({ zone: 'member', tab: 'marronniers' })}
                    className="h-14 w-14 rounded-[10px] overflow-hidden border border-[var(--hair)] bg-[#231916] shrink-0 cursor-pointer"
                  >
                    <img
                      src={getPostThumb(post)}
                      alt={post.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[9.5px] uppercase text-[var(--muted)]">
                        {post.dateLabel}
                      </span>
                      <span className="font-mono text-[9.5px] uppercase text-[var(--live-text)]">
                        · {post.engine}
                      </span>
                    </div>
                    <div className="text-[14px] font-semibold text-[var(--ink)] truncate">
                      {post.title}
                    </div>
                    <div className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[var(--muted)]">
                      <SocialBrandGlyph
                        id={PLATFORM_SPECS[post.channel].glyphId}
                        className="h-3.5 w-3.5"
                      />
                      <span>{post.channel}</span>
                      <span>·</span>
                      <span className="truncate">{post.format}</span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      onUpdatePost(post.id, {
                        status: 'valide',
                        validatedBy: brand.name,
                        validatedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' GMT',
                      });
                      onToast?.(`Post « ${post.title} » validé.`, 'live');
                    }}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Valider
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Signature Dark-Plum WhatsApp / Telegram Validation Card */}
        <div
          className="lg:col-span-5 rounded-[16px] p-5 sm:p-6 flex flex-col justify-between gap-5 text-[#FBF5EE] border border-black/15"
          style={{
            background:
              'radial-gradient(circle at 88% 12%, rgba(255,106,43,0.22), transparent 45%), linear-gradient(160deg, #2D1728 0%, #241712 100%)',
          }}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#FFBE94]">
                Canal prioritaire
              </span>
              <div className="flex items-center -space-x-1">
                <SocialBrandGlyph id="whatsapp" className="h-5 w-5" />
                <SocialBrandGlyph id="telegram" className="h-5 w-5" />
              </div>
            </div>
            <h2 className="text-[20px] font-bold leading-snug text-[#FBF5EE]">
              Valider {totalPending > 0 ? `les ${totalPending} aperçus` : 'votre lot'} en 1 message
            </h2>
            <p className="text-[13px] text-[#FBF5EE]/75 leading-relaxed">
              Envoyez la sélection prête vers{' '}
              <span className="font-mono text-[#FFE4D2]">
                {messaging?.whatsappPhone || '+221 77 412 88 90'}
              </span>{' '}
              ou votre canal Telegram pour validation instantanée.
            </p>
          </div>

          {/* Visual batch preview of pending/recent campaign & post thumbnails */}
          {(() => {
            const previewItems: { id: string; title: string; img: string; channel: ChannelId; isPromo?: boolean }[] = [
              ...pendingCampaigns.map((c) => ({
                id: c.id,
                title: c.name,
                img: getCampaignImage(c),
                channel: c.channels?.[0] || c.channel,
                isPromo: c.isPromo,
              })),
              ...pendingPosts.map((p) => ({
                id: p.id,
                title: p.title,
                img: getPostThumb(p),
                channel: p.channel,
              })),
            ].slice(0, 4);

            const fallbackItems =
              previewItems.length > 0
                ? previewItems
                : campaigns.slice(0, 4).map((c) => ({
                    id: c.id,
                    title: c.name,
                    img: getCampaignImage(c),
                    channel: c.channels?.[0] || c.channel,
                    isPromo: c.isPromo,
                  }));

            return (
              <div className="rounded-[12px] border border-white/14 bg-black/25 p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#FFE4D2]">
                    <span className="h-2 w-2 rounded-full bg-[#25D366]" aria-hidden="true" />
                    <span>Aperçu du message groupé</span>
                  </div>
                  <span className="font-mono text-[10px] text-[#FBF5EE]/60">
                    {fallbackItems.length} visuel{fallbackItems.length > 1 ? 's' : ''}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {fallbackItems.map((item) => (
                    <div
                      key={item.id}
                      title={item.title}
                      className="relative aspect-square rounded-[8px] overflow-hidden border border-white/15 bg-[#1D1310]"
                    >
                      <img
                        src={item.img}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute bottom-1 right-1 h-4.5 w-4.5 rounded-full bg-white flex items-center justify-center shadow-xs">
                        <SocialBrandGlyph
                          id={PLATFORM_SPECS[item.channel].glyphId}
                          className="h-3 w-3"
                        />
                      </span>
                      {item.isPromo && (
                        <span className="absolute top-1 left-1 rounded-full bg-[#A61A5B]/90 px-1 py-0.5 text-[7px] font-mono font-bold uppercase text-white leading-none">
                          IG+
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="rounded-[8px] bg-[#133524]/80 border border-[#25D366]/25 px-2.5 py-1.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Check className="h-3.5 w-3.5 text-[#25D366] shrink-0" />
                    <span className="text-[11.5px] text-[#E6F9EE] truncate">
                      {totalPending > 0
                        ? `Répondez « OK » pour valider les ${totalPending} aperçus`
                        : 'Lot prêt — répondez « OK » pour programmer'}
                    </span>
                  </div>
                  <span className="font-mono text-[9.5px] text-[#A9E8C4] shrink-0">
                    12:30 ✓✓
                  </span>
                </div>
              </div>
            );
          })()}

          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <a
                href={buildWhatsAppUrl(
                  messaging?.whatsappPhone || '+221 77 412 88 90',
                  formatBatchValidationMessage(posts, brand)
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[42px] items-center justify-center gap-1.5 rounded-[10px] bg-[#25D366] px-3 text-[12.5px] font-semibold text-[#0E2417] hover:bg-[#1EBD5A] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
              <a
                href={buildTelegramShareUrl(formatBatchValidationMessage(posts, brand))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[42px] items-center justify-center gap-1.5 rounded-[10px] bg-[#229ED9] px-3 text-[12.5px] font-semibold text-white hover:bg-[#1B8CC2] transition-colors whitespace-nowrap"
              >
                <Send className="h-4 w-4" />
                Telegram
              </a>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerMonthlyPackZip({ brand, posts, events: planning, settings: messaging });
                  onToast?.('Pack mensuel (.zip) généré et téléchargé.');
                }}
                className="h-[36px] rounded-[8px] border border-white/20 bg-white/8 hover:bg-white/14 text-[12px] font-medium text-[#FBF5EE] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Archive className="h-3.5 w-3.5" />
                Pack .zip
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ zone: 'member', tab: 'messagerie' })}
                className="h-[36px] rounded-[8px] border border-white/20 bg-white/8 hover:bg-white/14 text-[12px] font-medium text-[#FBF5EE] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Hub WA / TG
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Live Metrics Band: Real Quota · Active Campaigns (with visuals) · Connected Pages */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Quota réel */}
        <div className="rounded-[14px] border border-[var(--hair-strong)] bg-[var(--panel)] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <SectionKicker>Quota mensuel réel</SectionKicker>
              <div className="cx-mono-data text-[28px] font-semibold text-[var(--ink)] mt-1.5">
                {quotaUsed}{' '}
                <span className="text-[18px] text-[var(--muted)]">/ {quotaTotal}</span>
              </div>
            </div>
            <span className="font-mono text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--peach)] text-[var(--cta)]">
              {quotaPct} %
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="h-2 w-full rounded-full bg-[var(--hover)] overflow-hidden">
              <div
                className="h-full bg-[var(--cta)] rounded-full transition-all"
                style={{ width: `${quotaPct}%` }}
              />
            </div>
            <div className="font-mono text-[10.5px] text-[var(--muted)]">
              {activePostsCount} marronnier(s) · {activeCampaignsCount} campagne(s) validée(s)
            </div>
          </div>
        </div>

        {/* Campagnes actives avec vignettes */}
        <div className="rounded-[14px] border border-[var(--hair-strong)] bg-[var(--panel)] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <SectionKicker>Campagnes</SectionKicker>
              <div className="cx-mono-data text-[28px] font-semibold text-[var(--ink)] mt-1.5">
                {campaigns.length}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'member', tab: 'campagnes' })}
              className="font-mono text-[11px] text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer"
            >
              Ouvrir
            </button>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center -space-x-2">
              {campaigns.slice(0, 3).map((camp) => (
                <img
                  key={camp.id}
                  src={getCampaignImage(camp)}
                  alt={camp.name}
                  referrerPolicy="no-referrer"
                  className="h-8 w-8 rounded-[8px] object-cover border-2 border-[var(--panel)] bg-[#231916]"
                />
              ))}
            </div>
            <span className="font-mono text-[10.5px] text-[var(--muted)] text-right">
              {promoCampaignsCount} promo (carrousel IG)
            </span>
          </div>
        </div>

        {/* Connecteurs (état honnête) */}
        <div className="rounded-[14px] border border-[var(--hair-strong)] bg-[var(--panel)] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <SectionKicker>Pages sociales</SectionKicker>
              <div className="cx-mono-data text-[28px] font-semibold text-[var(--ink)] mt-1.5">
                {connectedCount}{' '}
                <span className="text-[18px] text-[var(--muted)]">/ {connectors.length}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'member', tab: 'reseaux' })}
              className="font-mono text-[11px] text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer"
            >
              Gérer
            </button>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {connectors.map((conn) => (
                <div key={conn.channel} className="relative" title={`${conn.channel} — ${conn.statusLabel}`}>
                  <SocialBrandGlyph
                    id={PLATFORM_SPECS[conn.channel].glyphId}
                    className={`h-6 w-6 ${conn.connected ? '' : 'opacity-35 grayscale'}`}
                  />
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border border-white ${
                      conn.connected ? 'bg-[#1B7A43]' : 'bg-[var(--flag)]'
                    }`}
                  />
                </div>
              ))}
            </div>
            <span className="font-mono text-[10px] uppercase text-[var(--muted)]">
              {connectors.length - connectedCount} en export manuel
            </span>
          </div>
        </div>
      </section>

      {/* 5. Multi-platform Upcoming Dates + Compact Subscription */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 rounded-[14px] border border-[var(--hair)] bg-[var(--panel)] p-5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <SectionKicker>Prochains rendez-vous multi-plateformes</SectionKicker>
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'member', tab: 'planning' })}
              className="font-mono text-[11.5px] text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer"
            >
              Ouvrir le planning
            </button>
          </div>

          <div className="divide-y divide-[var(--hair)] border-t border-[var(--hair)]">
            {upcoming.map((ev) => {
              const evChannels = getEventChannels(ev);
              return (
                <div key={ev.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[14px] font-medium text-[var(--ink)] truncate">
                        {ev.title}
                      </span>
                      {ev.isPromo && (
                        <span className="rounded-full bg-[#FFF0F6] border border-[#F5C1D9] text-[#A61A5B] px-1.5 py-0.5 font-mono text-[9px] font-semibold">
                          IG Carrousel
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center -space-x-1">
                        {evChannels.map((ch) => (
                          <span
                            key={ch}
                            className="h-4.5 w-4.5 rounded-full bg-white border border-[var(--hair)] flex items-center justify-center"
                          >
                            <SocialBrandGlyph id={PLATFORM_SPECS[ch].glyphId} className="h-3 w-3" />
                          </span>
                        ))}
                      </div>
                      <span className="font-mono text-[10px] uppercase text-[var(--muted)] truncate">
                        {ev.source}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="cx-mono-data text-[12px] font-medium text-[var(--ink)]">
                      {ev.dateIso} · {ev.time}
                    </div>
                    <div className="font-mono text-[10px] text-[var(--muted)]">
                      {TIMEZONE_LABELS[ev.timezone]}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Plan compact */}
        <div className="lg:col-span-4 rounded-[14px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <SectionKicker>Abonnement actif</SectionKicker>
              <div className="text-[17px] font-semibold mt-1.5">
                {activePlan ? `${activePlan.name}` : 'Croissance'}
              </div>
              <div className="font-mono text-[10.5px] uppercase text-[var(--muted)]">
                {activePlan?.vertical || 'beaute'}
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sage)] border border-[#2B3B35]/20 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase text-[#1D3526]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1D3526]" aria-hidden="true" />
              Actif
            </span>
          </div>

          <div className="py-3 border-y border-[var(--hair)]">
            <PricePair
              eur={activePlan?.priceEur ?? 39}
              fcfa={activePlan?.priceFcfa ?? 25600}
              size="sm"
            />
          </div>

          <div className="flex items-center justify-between text-[12.5px]">
            <span className="font-mono text-[11px] text-[var(--muted)]">Wave · 01 jan</span>
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'member', tab: 'abonnement' })}
              className="font-medium text-[var(--ink)] underline underline-offset-4 cursor-pointer"
            >
              Gérer
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
