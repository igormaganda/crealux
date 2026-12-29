import { useState } from 'react';
import {
  ArrowRight,
  CalendarPlus,
  Check,
  ChevronDown,
  Heart,
  MousePointerClick,
  Share2,
} from 'lucide-react';
import { AppRoute, ChannelId, PlanItem, VerticalId } from '../../types';
import { IMAGES, VERTICALS } from '../../data/crealuxData';
import { Button, ImageWithFallback, PricePair, SectionKicker } from '../ui/Primitives';
import { BrandingSupportsSection } from './BrandingSupportsSection';
import {
  EngagementSignalsStrip,
  SocialBrandGlyph,
  SocialChannelPillGrid,
  SocialGlyphId,
} from './SocialEcosystemSection';

const VERTICAL_CHANNEL_GLYPH: Record<ChannelId, SocialGlyphId> = {
  Facebook: 'facebook',
  Instagram: 'instagram',
  TikTok: 'tiktok',
  LinkedIn: 'linkedin',
};

const SECTOR_SUPPORT_PRESETS: Record<VerticalId, { name: string; city: string; color: string; heading: string }> = {
  beaute: {
    name: 'Maison Karité',
    city: 'DAKAR',
    color: '#2E231D',
    heading: 'Vos clientes achètent aussi avec les yeux : des posts soignés et des sacs à la hauteur de vos soins.',
  },
  mode: {
    name: 'Atelier Ndar',
    city: 'SAINT-LOUIS',
    color: '#8C4324',
    heading: 'Plus de drop annoncé à la hâte : votre collection sort belle sur le feed, en boutique et sur vos pièces.',
  },
  associations: {
    name: 'Espoir Sahel',
    city: 'OUAGADOUGOU',
    color: '#2B3B35',
    heading: 'Des donateurs qui font confiance dès le premier regard — en ligne comme sur vos stands.',
  },
  commerces: {
    name: 'Boutique Teranga',
    city: 'ABIDJAN',
    color: '#3B4236',
    heading: 'Ne perdez plus de ventes parce que votre page dort ou que vos horaires de fête sont introuvables.',
  },
};

interface VerticalLandingViewProps {
  verticalId: VerticalId;
  plans: PlanItem[];
  onNavigate: (route: AppRoute) => void;
  onLaunchCampaign?: () => void;
}

const SECTOR_BG: Record<VerticalId, string> = {
  beaute: 'var(--rose)',
  mode: 'var(--peach)',
  associations: 'var(--sage)',
  commerces: 'var(--sun)',
};

export function VerticalLandingView({
  verticalId,
  plans,
  onNavigate,
  onLaunchCampaign,
}: VerticalLandingViewProps) {
  const vertical = VERTICALS[verticalId];
  const verticalPlans = plans.filter((p) => p.vertical === verticalId);
  const [activeTabId, setActiveTabId] = useState(vertical.workflowTabs[0].id);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const activeWorkflow =
    vertical.workflowTabs.find((t) => t.id === activeTabId) || vertical.workflowTabs[0];

  return (
    <div className="bg-[var(--page)] text-[var(--ink)] overflow-x-clip">
      {/* 1. Sector hero with matching soft pastel halo and large warm photograph */}
      <section className="relative border-b border-[var(--hair)] overflow-hidden">
        <div
          className="cx-blob -top-24 right-[-60px] h-[360px] w-[360px]"
          style={{ background: SECTOR_BG[verticalId] }}
          aria-hidden="true"
        />
        <div
          className="cx-blob -bottom-24 -left-16 h-[280px] w-[280px]"
          style={{ background: 'var(--peach)' }}
          aria-hidden="true"
        />
        <div className="relative z-10 cx-container py-12 sm:py-[50px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.06em] text-[var(--muted)]">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--cta)]" aria-hidden="true" />
                  <span>{vertical.monoLabel}</span>
                </div>
                <h1 className="cx-hero-title mt-4">
                  {vertical.heroLine2.startsWith('On ') ? (
                    <>
                      {vertical.heroLine1} On
                      <br />
                      <span className="cx-hl">{vertical.heroLine2.slice(3)}</span>
                    </>
                  ) : (
                    <>
                      {vertical.heroLine1}
                      <br />
                      <span className="cx-hl">{vertical.heroLine2}</span>
                    </>
                  )}
                </h1>
                <p className="mt-5 max-w-xl text-[16px] text-[var(--muted)] leading-relaxed">
                  {vertical.heroSub}
                </p>
              </div>

              <div className="mt-8 cx-panel rounded-[20px] border border-[var(--hair-strong)] bg-[var(--panel)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="font-mono text-[11px] uppercase text-[var(--muted)]">
                    Secteur pré-sélectionné · {vertical.monoLabel}
                  </div>
                  <div className="mt-1">
                    <PricePair
                      eur={verticalPlans[0]?.priceEur ?? 19}
                      fcfa={verticalPlans[0]?.priceFcfa ?? 12500}
                      suffix="/mois (entrée)"
                    />
                  </div>
                </div>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() =>
                    onNavigate({
                      zone: 'auth',
                      page: 'auth',
                      mode: 'signup',
                      vertical: verticalId,
                    })
                  }
                >
                  {vertical.ctaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="flex flex-col rounded-[24px] border border-[var(--hair)] overflow-hidden bg-[var(--panel)] p-2 sm:p-2.5 cx-float-card">
                <div className="flex-1 min-h-[340px] lg:min-h-[450px] overflow-hidden rounded-[18px]">
                  <ImageWithFallback
                    src={vertical.image}
                    alt={vertical.label}
                    className="h-full w-full object-cover"
                    fallbackTitle={vertical.label}
                  />
                </div>
                <div className="px-3 pt-3 pb-1 flex items-center justify-between gap-3">
                  <span className="text-[13px] font-medium text-[var(--ink)]">
                    {vertical.testimonial.name} · {vertical.testimonial.city}
                  </span>
                  <span className="font-mono text-[11px] uppercase text-[var(--muted)] shrink-0">
                    {vertical.sampleCaption}
                  </span>
                </div>
              </div>

              {/* Floating tactile mini card (desktop & tablet) */}
              <div className="hidden sm:flex items-center gap-3 cx-float-card p-2.5 pr-4 absolute -bottom-5 -left-4 lg:-left-6 max-w-[260px]">
                <img
                  src={IMAGES.supportTotebag}
                  alt="Aperçu tote bag"
                  className="h-12 w-12 rounded-[10px] object-cover border border-[var(--hair)] shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-[12px] font-semibold text-[var(--ink)] truncate">
                    Supports {vertical.label.toLowerCase()}
                  </div>
                  <div className="font-mono text-[10px] text-[var(--muted)] truncate">
                    Tote bag, T-shirt, Kakémono
                  </div>
                </div>
              </div>

              {/* Floating validation mini card */}
              <div className="hidden sm:flex items-center gap-2 cx-float-card px-3.5 py-2.5 absolute -top-4 right-4 lg:-right-3">
                <span className="h-2 w-2 rounded-full bg-[var(--cta)]" aria-hidden="true" />
                <span className="font-mono text-[11px] text-[var(--ink)]">
                  10 marronniers sourcés
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1b. Dark-plum Insyder WhatsApp & Campaign Launch banner */}
      <section className="py-8 sm:py-[40px] border-b border-[var(--hair)]" style={{ background: 'linear-gradient(160deg, #2D1728 0%, #241712 100%)' }}>
        <div className="cx-container flex flex-col lg:flex-row lg:items-center justify-between gap-6 text-[#FBF5EE]">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#FFBE94]">
              <span>On s’occupe de tout · {vertical.monoLabel}</span>
              <span className="inline-flex items-center -space-x-1 ml-1">
                {(['facebook', 'instagram', 'tiktok', 'whatsapp', 'telegram'] as SocialGlyphId[]).map((gid) => (
                  <span key={gid} className="h-5 w-5 rounded-full bg-white/10 border border-white/15 flex items-center justify-center">
                    <SocialBrandGlyph id={gid} className="h-3.5 w-3.5" />
                  </span>
                ))}
              </span>
            </div>
            <h2 className="cx-h3 text-[#FBF5EE]">
              Vos posts, carrousels promo et rappels {vertical.label.toLowerCase()} validés sur WhatsApp ou Telegram.
            </h2>
            <EngagementSignalsStrip variant="dark" />
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            {onLaunchCampaign && (
              <Button variant="primary" size="md" onClick={onLaunchCampaign}>
                <CalendarPlus className="h-4 w-4" />
                Lancer une campagne
              </Button>
            )}
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'member', tab: 'messagerie' })}
              className="inline-flex h-[44px] items-center gap-2 rounded-full border border-white/25 px-4 text-[13px] font-medium text-[#FBF5EE] hover:bg-white/10 cursor-pointer whitespace-nowrap"
            >
              <SocialBrandGlyph id="whatsapp" className="h-4 w-4" />
              Valider sur WhatsApp
            </button>
          </div>
        </div>
      </section>

      {/* Supports créatifs & branding en situation pour ce secteur */}
      <BrandingSupportsSection
        key={verticalId}
        onNavigate={onNavigate}
        onLaunchCampaign={onLaunchCampaign}
        sectorImage={vertical.image}
        initialPreset={SECTOR_SUPPORT_PRESETS[verticalId]}
        kicker={`Supports créatifs · ${vertical.monoLabel}`}
        heading={SECTOR_SUPPORT_PRESETS[verticalId].heading}
      />

      {/* 2. Vitrine : 3 exemples de visuels générés */}
      <section className="border-b border-[var(--hair)]">
        <div className="cx-container py-[50px] sm:py-[50px]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <SectionKicker>Déjà prêt à valider</SectionKicker>
              <h2 className="cx-h2 mt-2">Vos prochains posts. Déjà à vos couleurs.</h2>
            </div>
            <span className="font-mono text-[12px] text-[var(--muted)]">
              Charte du client appliquée · Jamais celle de Créalux
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {vertical.workflowTabs.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] overflow-hidden flex flex-col"
              >
                {idx === 0 ? (
                  <div className="aspect-square w-full border-b border-[var(--hair)] overflow-hidden">
                    <ImageWithFallback
                      src={vertical.image}
                      alt={item.title}
                      className="h-full w-full object-cover"
                      fallbackTitle={item.label}
                    />
                  </div>
                ) : (
                  <div
                    className={`aspect-square w-full border-b border-[var(--hair)] p-6 flex flex-col justify-between ${
                      idx === 1
                        ? 'bg-gradient-to-br from-[#C2622D] via-[#8F4320] to-[#2B1912] text-[#F5EFE7]'
                        : 'bg-gradient-to-br from-[#F5EFE7] via-[#E8DCCB] to-[#D6C3A9] text-[#111113]'
                    }`}
                  >
                    <div className="font-mono text-[11px] uppercase opacity-80">
                      Aperçu gabarit client
                    </div>
                    <div>
                      <div className="font-mono text-[11px] uppercase opacity-75 mb-2">
                        {item.format}
                      </div>
                      <div className="text-[20px] font-semibold leading-snug">{item.title}</div>
                    </div>
                  </div>
                )}
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase text-[var(--muted)]">
                      <SocialBrandGlyph id={VERTICAL_CHANNEL_GLYPH[item.channel]} className="h-4 w-4 shrink-0" />
                      {item.label} · {item.channel}
                    </span>
                    <span className="font-mono text-[10px] uppercase text-[var(--live-text)]">
                      {item.engine}
                    </span>
                  </div>
                  <div className="text-[14px] text-[var(--ink)] font-medium">{item.title}</div>
                  <div className="flex items-center gap-3 pt-1 text-[11px] text-[var(--muted)]">
                    <span className="inline-flex items-center gap-1"><Heart className="h-3 w-3 text-[#C81E4E]" /> Likes</span>
                    <span className="inline-flex items-center gap-1"><Share2 className="h-3 w-3 text-[#1B7A43]" /> Partages</span>
                    <span className="inline-flex items-center gap-1"><MousePointerClick className="h-3 w-3 text-[#1D6DA8]" /> Clics</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Marronniers sectoriels (frise des 10 dates clés) */}
      <section className="border-b border-[var(--hair)]">
        <div className="cx-container py-[50px] sm:py-[50px]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <SectionKicker>Marronniers {vertical.label}</SectionKicker>
              <h2 className="cx-h2 mt-2">10 dates clés. On les anticipe pour vous.</h2>
            </div>
            <span className="font-mono text-[12px] text-[var(--muted)]">
              Aucune date inventée · Source affichée
            </span>
          </div>

          <div className="border-t border-[var(--hair)] grid grid-cols-1 md:grid-cols-2">
            {vertical.marronniers.map((m, i) => (
              <div
                key={`${m.date}-${m.title}`}
                className={`border-b border-[var(--hair)] py-4 px-2 sm:px-4 flex items-start justify-between gap-4 ${
                  i % 2 === 1 ? 'md:border-l md:border-[var(--hair)]' : ''
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="text-[15px] font-medium text-[var(--ink)]">{m.title}</div>
                  <div className="font-mono text-[11px] uppercase text-[var(--muted)]">
                    {m.source} · {m.country}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="cx-mono-data text-[13px] font-medium text-[var(--ink)]">
                    {m.date}
                  </div>
                  <div className="inline-flex items-center justify-end gap-1.5 font-mono text-[11px] text-[var(--muted)] mt-0.5">
                    <SocialBrandGlyph id={VERTICAL_CHANNEL_GLYPH[m.channel]} className="h-3.5 w-3.5 shrink-0" />
                    <span>{m.channel}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Grille tarifaire du secteur (3 packs) */}
      <section className="border-b border-[var(--hair)]">
        <div className="cx-container py-[50px] sm:py-[50px]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <SectionKicker>Tarifs {vertical.monoLabel}</SectionKicker>
              <h2 className="cx-h2 mt-2">Un prix fixe. On s’occupe du reste.</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'front', page: 'registre' })}
              className="font-mono text-[12px] text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer self-start sm:self-auto"
            >
              Voir les 12 formules au registre
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {verticalPlans.map((plan) => (
              <div
                key={plan.id}
                className={`rounded-[12px] bg-[var(--panel)] p-6 flex flex-col justify-between gap-6 ${
                  plan.popular
                    ? 'border border-[var(--hair-strong)] ring-1 ring-[var(--live)]/40'
                    : 'border border-[var(--hair)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[18px] font-semibold text-[var(--ink)]">{plan.name}</span>
                    {plan.popular && (
                      <span className="font-mono text-[11px] uppercase text-[var(--live-text)]">
                        POPULAIRE
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-[13px] text-[var(--muted)]">{plan.tagline}</p>

                  <div className="mt-5 pb-5 border-b border-[var(--hair)]">
                    <PricePair eur={plan.priceEur} fcfa={plan.priceFcfa} stacked size="lg" />
                  </div>

                  <dl className="mt-5 space-y-3 text-[14px]">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[var(--muted)]">Publications / mois</dt>
                      <dd className="cx-mono-data text-[var(--ink)]">{plan.postsPerMonth}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[var(--muted)]">Marronniers inclus</dt>
                      <dd className="cx-mono-data text-[var(--ink)]">{plan.marronniersIncluded}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[var(--muted)]">Réseaux actifs</dt>
                      <dd className="cx-mono-data text-[var(--ink)]">{plan.channels}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[var(--muted)]">Campagnes / mois</dt>
                      <dd className="cx-mono-data text-[var(--ink)]">{plan.campaigns}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[var(--muted)]">Validation humaine</dt>
                      <dd className="inline-flex items-center gap-1 text-[var(--ink)] font-mono text-[12px]">
                        <Check className="h-3.5 w-3.5 text-[var(--live-text)]" />
                        Incluse
                      </dd>
                    </div>
                  </dl>
                </div>

                <Button
                  variant={plan.popular ? 'primary' : 'ghost'}
                  size="md"
                  fullWidth
                  onClick={() =>
                    onNavigate({
                      zone: 'front',
                      page: 'checkout',
                      vertical: verticalId,
                      pack: plan.pack,
                    })
                  }
                >
                  Choisir {plan.name}
                </Button>
              </div>
            ))}
          </div>
          <p className="mt-4 font-mono text-[12px] text-[var(--muted)]">
            Prix affiché = prix payé · Paiement par Stripe (€) ou Mobile Money (Wave / Orange Money).
          </p>
        </div>
      </section>

      {/* 5. Démonstrateur à onglets du flux sectoriel */}
      <section className="border-b border-[var(--hair)]">
        <div className="cx-container py-[50px] sm:py-[50px]">
          <SectionKicker>Simple &amp; traçable</SectionKicker>
          <h2 className="cx-h2 mt-2 mb-6">Ouvrez. Validez. Publiez.</h2>

          <div className="inline-flex flex-wrap gap-1 rounded-[8px] border border-[var(--hair-strong)] bg-[var(--panel)] p-1 mb-6">
            {vertical.workflowTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTabId(tab.id)}
                className={`h-[36px] px-4 rounded-[6px] text-[13px] font-medium whitespace-nowrap cursor-pointer ${
                  activeTabId === tab.id
                    ? 'bg-[var(--ink)] text-[var(--page)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase text-[var(--muted)]">
                <span>{activeWorkflow.channel}</span>
                <span>·</span>
                <span>{activeWorkflow.format}</span>
                <span>·</span>
                <span className="text-[var(--live-text)]">{activeWorkflow.engine}</span>
              </div>
              <h3 className="cx-h3">{activeWorkflow.title}</h3>
              <p className="text-[15px] text-[var(--muted)] leading-relaxed max-w-2xl">
                {activeWorkflow.body}
              </p>
            </div>
            <div className="lg:col-span-4 lg:border-l lg:border-[var(--hair)] lg:pl-6 space-y-3">
              <div className="font-mono text-[11px] uppercase text-[var(--muted)]">Source</div>
              <div className="font-mono text-[12px] text-[var(--ink)]">{activeWorkflow.source}</div>
              <div className="pt-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    onNavigate({
                      zone: 'auth',
                      page: 'auth',
                      mode: 'signup',
                      vertical: verticalId,
                    })
                  }
                >
                  Tester ce flux
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5b. Compact social channels strip */}
      <section className="border-b border-[var(--hair)] bg-[var(--surface-soft)]">
        <div className="cx-container py-[36px] space-y-4">
          <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--muted)]">
            Formats prévus pour {vertical.label.toLowerCase()} (Facebook, Instagram &amp; TikTok par défaut)
          </div>
          <SocialChannelPillGrid variant="light" compact />
        </div>
      </section>

      {/* 6. Témoignage + FAQ */}
      <section>
        <div className="cx-container py-[50px] sm:py-[50px] grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] p-6 flex flex-col justify-between gap-6">
            <p className="text-[16px] leading-relaxed text-[var(--ink)]">
              « {vertical.testimonial.quote} »
            </p>
            <div className="flex items-center gap-3.5 pt-4 border-t border-[var(--hair)]">
              <ImageWithFallback
                src={vertical.testimonial.avatar}
                alt={vertical.testimonial.name}
                className="h-12 w-12 rounded-full object-cover border border-[var(--hair-strong)] shrink-0"
                fallbackTitle={vertical.testimonial.name}
              />
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  {vertical.testimonial.name}
                </div>
                <div className="text-[13px] text-[var(--muted)]">
                  {vertical.testimonial.role} · {vertical.testimonial.city}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <SectionKicker>Questions {vertical.label}</SectionKicker>
            <div className="mt-4 border-t border-[var(--hair)]">
              {vertical.faq.map((f, idx) => (
                <div key={f.q} className="border-b border-[var(--hair)]">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 py-4 text-left text-[15px] font-medium text-[var(--ink)] cursor-pointer min-h-[52px]"
                  >
                    <span>{f.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[var(--muted)] transition-transform ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <p className="pb-4 text-[14px] text-[var(--muted)] leading-relaxed">{f.a}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
