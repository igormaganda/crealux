import { useEffect, useState } from 'react';
import {
  Calendar,
  CalendarPlus,
  Check,
  ChevronDown,
  Heart,
  Layers,
  MessageCircle,
  MousePointerClick,
  Palette,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { AppRoute, PlanItem, VerticalId } from '../../types';
import { INITIAL_PLANS, IMAGES, VERTICALS } from '../../data/crealuxData';
import { Button, ImageWithFallback, PricePair } from '../ui/Primitives';
import {
  SocialBrandGlyph,
  SocialEcosystemSection,
  SocialGlyphId,
} from './SocialEcosystemSection';

interface HomeViewProps {
  plans?: PlanItem[];
  onNavigate: (route: AppRoute) => void;
  onLaunchCampaign?: () => void;
}

const VERTICAL_ORDER: VerticalId[] = ['beaute', 'mode', 'associations', 'commerces'];

const HERO_AVATARS = [
  IMAGES.beaute,
  IMAGES.mode,
  IMAGES.commerces,
  IMAGES.associations,
];

const MARQUEE_ITEMS = [
  'Réseaux sociaux',
  'T-shirts',
  'Casquettes',
  'Tote bags',
  'Kakemonos',
  'Tabaski',
  'Korité',
  'Fête des mères',
  'Black Friday',
];

const SUPPORT_CARDS = [
  {
    id: 'social',
    title: 'Réseaux sociaux',
    text: 'Posts, stories et carrousels aux couleurs de votre marque, prêts chaque semaine.',
    spec: 'POST 1:1 · STORY 9:16 · CARROUSEL 4:5',
    image: IMAGES.refSocial,
    tint: 'var(--peach)',
    wide: true,
    live: true,
    imgPos: 'object-center',
  },
  {
    id: 'tshirt',
    title: 'T-shirts',
    text: "Votre logo ou monogramme décliné pour l'équipe, les événements ou la vente.",
    spec: "FICHIER D'IMPRESSION · INCLUS",
    image: IMAGES.refTshirt,
    tint: 'var(--rose)',
    wide: true,
    live: false,
    imgPos: 'object-top',
  },
  {
    id: 'cap',
    title: 'Casquettes',
    text: 'Un logo brodé discret, lisible même en petit format.',
    spec: 'FICHIER BRODERIE · INCLUS',
    image: IMAGES.refCap,
    tint: 'var(--sun)',
    wide: false,
    live: false,
    imgPos: 'object-center',
  },
  {
    id: 'tote',
    title: 'Tote bags',
    text: 'Le sac qui fait de vos clientes vos meilleures ambassadrices.',
    spec: "FICHIER D'IMPRESSION · INCLUS",
    image: IMAGES.refTote,
    tint: 'var(--sage)',
    wide: false,
    live: false,
    imgPos: 'object-top',
  },
  {
    id: 'kakemono',
    title: 'Kakemonos',
    text: 'Le roll-up de vos salons, collectes et lancements, à la bonne charte.',
    spec: '85 × 200 CM · INCLUS',
    image: IMAGES.refKakemono,
    tint: 'var(--peach)',
    wide: false,
    live: false,
    imgPos: 'object-top',
  },
];

const STEPS = [
  {
    icon: Palette,
    title: '01 · Posez votre charte.',
    desc: 'Logo, couleurs, ton. Une seule fois. Ensuite, tout sort à votre image.',
    tint: 'var(--peach)',
  },
  {
    icon: Calendar,
    title: '02 · On s’occupe de tout.',
    desc: 'Posts, carrousels promo, Tabaski, Korité, 8 mars. Préparés, calibrés, datés. Pour vous.',
    tint: 'var(--rose)',
  },
  {
    icon: ShieldCheck,
    title: '03 · Validez sur WhatsApp.',
    desc: 'Un aperçu arrive sur WhatsApp ou Telegram. Un « OK ». C’est programmé.',
    tint: 'var(--sage)',
  },
  {
    icon: Layers,
    title: '04 · Diffusez partout.',
    desc: 'Facebook, Instagram, TikTok — et vos sacs, t-shirts, kakémonos prêts à imprimer.',
    tint: 'var(--sun)',
  },
];

const PEOPLE_CARDS = [
  {
    id: 'beaute' as VerticalId,
    img: IMAGES.beaute,
    quote: "Je valide mes posts dans le car rapide le matin. Ma page n'a jamais été aussi régulière.",
    name: 'Awa D.',
    brand: 'Maison Karité',
    city: 'Dakar',
  },
  {
    id: 'mode' as VerticalId,
    img: IMAGES.mode,
    quote: 'Avant, je publiais la veille de Tabaski. Maintenant le planning me prévient six semaines avant.',
    name: 'Moussa N.',
    brand: 'Atelier Ndar',
    city: 'Saint-Louis',
  },
  {
    id: 'associations' as VerticalId,
    img: IMAGES.associations,
    quote: 'Nos donateurs voient le résultat de chaque collecte en temps réel, avec la bonne charte.',
    name: 'Mariam K.',
    brand: 'Teranga Solidaire',
    city: 'Ouagadougou',
  },
  {
    id: 'commerces' as VerticalId,
    img: IMAGES.commerces,
    quote: 'Mes clientes reconnaissent nos tote bags en ville et nos posts sur Facebook immédiatement.',
    name: 'Kadiatou K.',
    brand: 'Boutique Teranga',
    city: 'Abidjan',
  },
];

const BEFORE_AGENCE: [string, string][] = [
  ['Brief par WhatsApp', 'J+0'],
  ['Premier devis', 'J+3'],
  ['Allers-retours sur le logo', '×4'],
  ['Visuel livré', 'J+12'],
  ['Budget moyen', '500 000 FCFA'],
];

const AFTER_CREALUX: [string, string][] = [
  ['Kit appliqué automatiquement', '5 MIN'],
  ['Dates locales sourcées', '10 / AN MIN.'],
  ['Validation', '2 CLICS'],
  ['Abonnement', 'DÈS 19 €'],
  ['Prix affiché = prix payé', '€ + FCFA'],
];

const REF_FAQS: [string, string][] = [
  [
    'Concrètement, ça m’enlève quoi comme charge ?',
    'Plus besoin de passer vos dimanches sur Canva, de relancer un freelance ou d’envoyer cinq messages pour un fichier d’impression. Vos visuels et votre planning sont prêts à valider depuis votre téléphone.',
  ],
  [
    'Est-ce que quelque chose peut partir sans mon accord ?',
    'Jamais. Chaque post passe par votre « OK » — dans votre espace ou via votre message WhatsApp / Telegram — et chaque validation reste tracée.',
  ],
  [
    "D'où viennent les dates du planning ?",
    "D'un calendrier sourcé (fêtes nationales, journées mondiales, fêtes religieuses estimées) et de vos propres événements. La source est affichée à chaque fois.",
  ],
  [
    'Comment payer ?',
    'Par carte bancaire, puis Mobile Money (Wave, Orange Money) dès son ouverture. Le prix affiché est le prix payé, en € et en FCFA.',
  ],
  [
    'Les réseaux sont-ils connectés automatiquement ?',
    'Pas encore : les connecteurs sont affichés avec leur état réel. Vous déclarez vos comptes et exportez vos contenus en attendant.',
  ],
];

function EyebrowPill({ children }: { children: React.ReactNode }) {
  return <span className="cx-eyebrow-pill">{children}</span>;
}

const HERO_OUTCOMES = [
  'attirer plus de clients.',
  'multiplier vos ventes.',
  'vendre à chaque fête.',
  'fidéliser votre public.',
] as const;

export function HomeView({
  plans = INITIAL_PLANS,
  onNavigate,
  onLaunchCampaign,
}: HomeViewProps) {
  const [selectedVertical, setSelectedVertical] = useState<VerticalId>('beaute');
  const [compareTab, setCompareTab] = useState<'agence' | 'crealux'>('crealux');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [outcomeIndex, setOutcomeIndex] = useState<number>(0);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setOutcomeIndex((prev) => (prev + 1) % HERO_OUTCOMES.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  const beautePlans = plans.filter((p) => p.vertical === 'beaute');
  const compareRows = compareTab === 'agence' ? BEFORE_AGENCE : AFTER_CREALUX;

  return (
    <div className="bg-[var(--page)] text-[var(--ink)] overflow-x-clip">
      {/* 1. Hero — exact collage layout matching reference */}
      <section className="relative overflow-hidden">
        <div
          className="cx-blob -top-[120px] -right-[80px] h-[520px] w-[520px]"
          style={{ background: 'var(--peach)' }}
          aria-hidden="true"
        />
        <div
          className="cx-blob -bottom-[100px] -left-[120px] h-[380px] w-[380px]"
          style={{ background: 'var(--rose)' }}
          aria-hidden="true"
        />

        <div className="relative z-10 cx-container pt-12 pb-[50px] sm:pt-[50px] grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
          {/* Left column */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="flex -space-x-2 shrink-0">
                {HERO_AVATARS.map((src, i) => (
                  <img
                    key={src}
                    src={src}
                    alt=""
                    className={`h-9 w-9 rounded-full object-cover ${i < 2 ? 'object-top' : 'object-center'}`}
                    style={{ border: '2px solid var(--page)' }}
                  />
                ))}
              </div>
              <p className="text-[13px] sm:text-sm text-[var(--muted)] leading-snug">
                Pour celles et ceux qui gèrent leur boutique le jour… et leur com’ à minuit
              </p>
            </div>

            <h1 className="cx-hero-title">
              Publiez sans effort pour
              <br />
              <span
                key={outcomeIndex}
                className="cx-hl cx-slot-in min-h-[1.1em]"
                aria-live="polite"
              >
                {HERO_OUTCOMES[outcomeIndex]}
              </span>
            </h1>

            <div className="mt-3 flex items-center gap-1.5" role="tablist" aria-label="Variantes du bénéfice">
              {HERO_OUTCOMES.map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={outcomeIndex === idx}
                  aria-label={`Afficher : Publiez sans effort pour ${label}`}
                  onClick={() => setOutcomeIndex(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    outcomeIndex === idx
                      ? 'w-6 bg-[var(--cta)]'
                      : 'w-2 bg-[var(--hair-strong)] hover:bg-[var(--muted)]'
                  }`}
                />
              ))}
            </div>

            <p className="text-[var(--muted)] mt-6 max-w-lg text-[17px] leading-relaxed">
              Posts, carrousels promo, dates locales, tote bags et kakémonos : chaque visuel est
              préparé, calibré et daté à vos couleurs.{' '}
              <strong className="text-[var(--ink)]">Ouvrez WhatsApp. Validez. Publiez.</strong>
            </p>

            {/* 01 · Choisissez votre secteur panel */}
            <div className="mt-8 cx-panel rounded-[20px] border border-[var(--hair-strong)] bg-[var(--panel)] p-4 sm:p-5 w-full max-w-xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--muted)] mb-3">
                01 · Quel est votre quotidien ?
              </p>
              <div className="grid grid-cols-2 gap-2">
                {VERTICAL_ORDER.map((id) => {
                  const active = selectedVertical === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      data-on={active ? 'true' : 'false'}
                      onClick={() => setSelectedVertical(id)}
                      className={`cx-tile h-[44px] rounded-[14px] border px-3.5 font-mono text-[12px] uppercase tracking-[0.05em] flex items-center justify-start cursor-pointer ${
                        active
                          ? 'text-[var(--ink)] font-semibold'
                          : 'border-[var(--hair-strong)] text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--hover)]'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        {active && (
                          <span
                            className="inline-block h-2 w-2 rounded-full bg-[var(--live)] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span className="truncate">{VERTICALS[id].monoLabel}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex flex-col gap-2">
                <Button
                  variant="primary"
                  size="md"
                  fullWidth
                  onClick={() =>
                    onNavigate({
                      zone: 'auth',
                      page: 'auth',
                      mode: 'signup',
                      vertical: selectedVertical,
                    })
                  }
                >
                  Je soulage ma com’ — {VERTICALS[selectedVertical].label}
                </Button>
                {onLaunchCampaign && (
                  <button
                    type="button"
                    onClick={onLaunchCampaign}
                    className="h-[44px] w-full px-4 rounded-full border border-[var(--hair-strong)] bg-[var(--page)] hover:bg-[var(--hover)] text-[13px] font-medium text-[var(--ink)] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <CalendarPlus className="h-4 w-4 text-[var(--cta)] shrink-0" />
                    <span>Lancer &amp; programmer une campagne</span>
                  </button>
                )}
              </div>

              {/* Compact social channels bar */}
              <div className="mt-3.5 pt-3 border-t border-[var(--hair)] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center -space-x-1.5">
                  {(['facebook', 'instagram', 'tiktok', 'whatsapp', 'telegram', 'linkedin'] as SocialGlyphId[]).map(
                    (gid) => (
                      <span
                        key={gid}
                        className="h-7 w-7 rounded-full bg-[var(--page)] border border-[var(--hair)] flex items-center justify-center"
                      >
                        <SocialBrandGlyph id={gid} className="h-4 w-4" />
                      </span>
                    )
                  )}
                </div>
                <div className="flex items-center gap-3 font-mono text-[10.5px] text-[var(--muted)]">
                  <span className="inline-flex items-center gap-1">
                    <Heart className="h-3 w-3 text-[#C81E4E]" /> Likes
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Share2 className="h-3 w-3 text-[#1B7A43]" /> Partages
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MousePointerClick className="h-3 w-3 text-[#1D6DA8]" /> Clics
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: EXACT hero collage matching reference */}
          <div className="relative h-[460px] sm:h-[560px]">
            <img
              src={IMAGES.refHero}
              alt="Entrepreneure dans son atelier avec tablette et tissus"
              className="absolute right-0 top-0 w-[72%] h-[86%] object-cover object-top rounded-[28px]"
            />
            <img
              src={IMAGES.refTshirt}
              alt="T-shirt Maison Karité brandé"
              className="absolute left-0 bottom-0 w-[42%] h-[52%] object-cover object-top rounded-[22px] cx-lift"
              style={{ border: '6px solid var(--page)' }}
            />

            {/* Floating palette card top-left */}
            <div className="cx-float-card absolute left-[4%] top-[10%] px-4 py-3 cx-lift">
              <p className="font-mono text-[10px] uppercase tracking-[0.04em] text-[var(--muted)]">
                Charte appliquée
              </p>
              <div className="flex gap-1.5 mt-2">
                {['#C8430F', '#FBE7B8', '#4A2341', '#F8D7DE'].map((hex) => (
                  <span
                    key={hex}
                    className="h-6 w-6 rounded-full"
                    style={{ background: hex, border: '1px solid var(--hair)' }}
                  />
                ))}
              </div>
            </div>

            {/* Floating validation card bottom-right */}
            <div className="cx-float-card absolute right-[2%] sm:right-[6%] bottom-[4%] px-4 py-3 flex flex-col gap-2 cx-lift max-w-[275px]">
              <div className="flex items-center gap-3">
                <span
                  className="h-9 w-9 rounded-full grid place-items-center shrink-0"
                  style={{ background: 'var(--sage)' }}
                >
                  <Check className="h-4 w-4 text-[var(--ink)]" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[var(--ink)] truncate">
                    Campagne Tabaski prête
                  </p>
                  <p className="font-mono text-[10px] uppercase text-[var(--muted)] truncate">
                    PROGRAMMÉE · 17 MAI · 10:00 DAKAR
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--hair)]">
                <div className="flex items-center -space-x-1">
                  {(['facebook', 'instagram', 'tiktok', 'whatsapp'] as SocialGlyphId[]).map((gid) => (
                    <span
                      key={gid}
                      className="h-5 w-5 rounded-full bg-[var(--panel)] border border-[var(--hair)] flex items-center justify-center"
                    >
                      <SocialBrandGlyph id={gid} className="h-3.5 w-3.5" />
                    </span>
                  ))}
                </div>
                <span className="font-mono text-[9.5px] uppercase text-[var(--live-text)]">
                  Likes · Partages · Clics
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. VIOLET / PLUM Marquee Band — EXACT match to reference */}
      <div
        className="py-5 overflow-hidden"
        style={{ background: 'var(--plum)', color: '#FBF5EE' }}
        aria-hidden="true"
      >
        <div className="cx-marquee-track cx-display text-lg font-bold">
          {[...Array(2)].flatMap((_, loopIdx) =>
            MARQUEE_ITEMS.map((item) => (
              <span key={`${item}-${loopIdx}`} className="flex items-center gap-10 whitespace-nowrap">
                <span>{item}</span>
                <span style={{ color: 'var(--live)' }}>✦</span>
              </span>
            ))
          )}
        </div>
      </div>

      {/* 3. Supports créatifs & branding — EXACT 6-column Bento Grid matching reference */}
      <section id="supports" className="py-[50px] sm:py-[50px]">
        <div className="cx-container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <EyebrowPill>Une identité. Zéro effort.</EyebrowPill>
            <h2 className="cx-h2 mt-4">
              Vos réseaux et vos objets. Toujours alignés.
            </h2>
            <p className="text-[var(--muted)] mt-3">
              Une seule charte. Déclinée automatiquement sur Instagram, Facebook, TikTok et vos supports boutique.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            {SUPPORT_CARDS.map((card) => (
              <article
                key={card.id}
                className={`rounded-[24px] overflow-hidden cx-lift flex flex-col ${
                  card.wide ? 'lg:col-span-3' : 'lg:col-span-2'
                }`}
                style={{ background: card.tint }}
              >
                <div className="p-3 pb-0">
                  <img
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    className={`w-full object-cover rounded-[18px] ${card.imgPos} ${
                      card.wide ? 'aspect-[16/10]' : 'aspect-[4/5]'
                    }`}
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="cx-h3">{card.title}</h3>
                      {card.live && (
                        <span
                          className="inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.04em] border"
                          style={{
                            background: 'var(--panel)',
                            color: 'var(--live-text)',
                            borderColor: 'var(--live)',
                          }}
                        >
                          Disponible
                        </span>
                      )}
                    </div>
                    <p
                      className="text-sm mt-2 leading-relaxed"
                      style={{ color: 'var(--ink)', opacity: 0.82 }}
                    >
                      {card.text}
                    </p>
                    {card.id === 'social' && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-black/10">
                        <div className="flex items-center -space-x-1.5">
                          {(['facebook', 'instagram', 'tiktok', 'whatsapp', 'telegram'] as SocialGlyphId[]).map(
                            (gid) => (
                              <span
                                key={gid}
                                className="h-6 w-6 rounded-full bg-white/90 border border-black/10 flex items-center justify-center"
                              >
                                <SocialBrandGlyph id={gid} className="h-3.5 w-3.5" />
                              </span>
                            )
                          )}
                        </div>
                        <div className="flex items-center gap-2.5 text-[11px] font-medium text-[#2B1D18]/80">
                          <span className="inline-flex items-center gap-1">
                            <Heart className="h-3 w-3 text-[#C81E4E]" /> Likes
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MessageCircle className="h-3 w-3 text-[#C8430F]" /> DM
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Share2 className="h-3 w-3 text-[#1B7A43]" /> Partages
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                  <p className="font-mono text-[10px] uppercase mt-3 text-[var(--muted)]">
                    {card.spec}
                  </p>
                </div>
              </article>
            ))}

            {/* Full-width Plum banner matching reference */}
            <article
              className="rounded-[24px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:col-span-2 lg:col-span-6"
              style={{ background: 'var(--plum)', color: '#FBF5EE' }}
            >
              <div>
                <p className="cx-display text-2xl font-bold leading-tight">
                  Votre imprimeur réclame encore le « bon fichier » ?
                </p>
                <p className="text-sm mt-1 opacity-80">
                  Visualisez votre logo sur tote bag, t-shirt, casquette et kakémono, puis
                  transmettez la planche BAT prête à tirer par WhatsApp ou Telegram.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate({ zone: 'member', tab: 'kit' })}
                  className="inline-flex h-[42px] items-center justify-center rounded-full border border-[#FBF5EE]/35 px-5 text-[13px] font-medium text-[#FBF5EE] hover:bg-white/10 cursor-pointer whitespace-nowrap"
                >
                  Aperçu sur objets
                </button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => onNavigate({ zone: 'auth', page: 'auth', mode: 'signup' })}
                >
                  Créer ma charte
                </Button>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 3b. Dark-plum Insyder-style Social Ecosystem Section */}
      <SocialEcosystemSection
        onNavigate={onNavigate}
        onLaunchCampaign={onLaunchCampaign}
      />

      {/* 4. Comment ça marche */}
      <section className="py-12 sm:py-[50px]">
        <div className="cx-container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <EyebrowPill>Comment ça marche</EyebrowPill>
            <h2 className="cx-h2 mt-4">Posez votre marque. On s’occupe de tout.</h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="cx-panel rounded-[20px] border border-[var(--hair)] bg-[var(--panel)] p-6 cx-lift"
                >
                  <span
                    className="h-12 w-12 rounded-2xl grid place-items-center"
                    style={{ background: step.tint }}
                  >
                    <Icon className="h-5 w-5 text-[var(--ink)]" strokeWidth={1.6} />
                  </span>
                  <p className="font-mono text-xs mt-6 text-[var(--live-text)]">0{i + 1}</p>
                  <p className="cx-h3 mt-1">{step.title}</p>
                  <p className="text-[var(--muted)] text-sm mt-2 leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Elles et ils créent (4 human cards, aspect-[4/3]) */}
      <section className="py-12 sm:py-[50px]">
        <div className="cx-container">
          <div className="max-w-2xl mb-10">
            <EyebrowPill>Ils ne gèrent plus seuls</EyebrowPill>
            <h2 className="cx-h2 mt-4">Leur marque tourne. Sans y passer la nuit.</h2>
            <p className="text-[var(--muted)] mt-3">
              Exemples de profils accompagnés — témoignages illustratifs.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PEOPLE_CARDS.map((p) => (
              <figure
                key={p.id}
                className="cx-panel rounded-[20px] border border-[var(--hair)] bg-[var(--panel)] overflow-hidden cx-lift flex flex-col"
              >
                <img
                  src={p.img}
                  alt={p.name}
                  loading="lazy"
                  className="w-full aspect-[4/3] object-cover object-top"
                />
                <figcaption className="p-5 flex-1 flex flex-col justify-between">
                  <p className="text-[15px] leading-snug text-[var(--ink)]">« {p.quote} »</p>
                  <p className="font-mono text-[11px] text-[var(--muted)] mt-4 uppercase">
                    {p.name} · {p.brand} · {p.city}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Avant / après */}
      <section className="py-12 sm:py-[50px]">
        <div className="cx-container">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <EyebrowPill>Simple. Rapide. Sans agence.</EyebrowPill>
            <h2 className="cx-h2 mt-4">12 jours d’agence — ou 2 clics avec nous.</h2>
          </div>

          <div
            className="rounded-[24px] p-4 sm:p-5 max-w-3xl mx-auto border border-white/10"
            style={{
              background:
                'linear-gradient(160deg, #2D1728 0%, #241712 100%)',
            }}
          >
            <div className="flex gap-1.5 p-1 rounded-full bg-white/8">
              {(
                [
                  ['agence', "Avec l'agence"],
                  ['crealux', 'On s’occupe de tout'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCompareTab(key)}
                  className={`flex-1 h-[40px] rounded-full text-[13px] font-medium cursor-pointer border transition-colors ${
                    compareTab === key
                      ? 'bg-[var(--cta)] border-[var(--cta)] text-white'
                      : 'bg-transparent border-transparent text-[#FBF5EE]/70 hover:text-[#FBF5EE]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <ul className="mt-3 divide-y divide-white/10">
              {compareRows.map(([label, val]) => (
                <li
                  key={label}
                  className="flex justify-between gap-4 px-4 py-3.5 text-sm text-[#FBF5EE]"
                >
                  <span className="text-[#FBF5EE]/85">{label}</span>
                  <span
                    className={`cx-mono-data ${
                      compareTab === 'crealux'
                        ? 'text-[#FF9E70] font-semibold'
                        : 'text-[#FBF5EE]/60'
                    }`}
                  >
                    {val}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 7. Secteurs — 4 tall full-bleed aspect-[3/4] portrait cards */}
      <section className="py-12 sm:py-[50px]">
        <div className="cx-container">
          <div className="max-w-2xl mb-10">
            <EyebrowPill>Votre secteur</EyebrowPill>
            <h2 className="cx-h2 mt-4">Votre métier. Déjà prêt.</h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {VERTICAL_ORDER.map((id) => {
              const v = VERTICALS[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate({ zone: 'front', page: 'vertical', vertical: id })}
                  className="group relative rounded-[24px] overflow-hidden aspect-[3/4] cx-lift text-left cursor-pointer"
                >
                  <ImageWithFallback
                    src={v.image}
                    alt={v.label}
                    className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    fallbackTitle={v.label}
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(43,29,24,0.88), rgba(43,29,24,0) 58%)',
                    }}
                  />
                  <div className="absolute bottom-0 left-0 right-0 p-5 text-[#FBF5EE]">
                    <p className="font-mono text-[10px] uppercase tracking-[0.06em] opacity-85">
                      {v.monoLabel}
                    </p>
                    <p className="cx-display text-xl font-bold mt-1">{v.label}</p>
                    <p className="text-sm opacity-85 mt-1 leading-snug">{v.shortPromise}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Programme fondateurs — EXACT --sun banner matching reference */}
      <section className="py-10 sm:py-[50px]">
        <div className="cx-container">
          <div
            className="rounded-[28px] p-6 sm:p-10 grid md:grid-cols-[1fr_auto] gap-6 items-center"
            style={{ background: 'var(--sun)' }}
          >
            <div>
              <EyebrowPill>Programme fondateurs</EyebrowPill>
              <h2 className="cx-h2 mt-4">20 places à −30 %. À vie.</h2>
              <p className="mt-2 text-sm text-[var(--ink)]/80">
                Pour les marques qui délèguent dès aujourd’hui.
              </p>
            </div>
            <div className="cx-mono-data md:text-right">
              <div className="text-5xl font-semibold text-[var(--ink)]">
                13<span className="text-xl opacity-60"> / 20</span>
              </div>
              <div className="text-xs mt-1 uppercase opacity-70">places restantes</div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Tarifs — 3 Beauté cards + registry link */}
      <section className="py-12 sm:py-[50px]">
        <div className="cx-container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <EyebrowPill>Tarifs transparents</EyebrowPill>
            <h2 className="cx-h2 mt-4">Un prix clair. On fait le reste.</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {beautePlans.map((plan) => (
              <div
                key={plan.id}
                className={`cx-panel rounded-[20px] bg-[var(--panel)] p-6 flex flex-col justify-between gap-6 border ${
                  plan.popular ? 'border-[var(--cta)] ring-1 ring-[var(--cta)]/25' : 'border-[var(--hair)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="cx-h3">{plan.name}</p>
                    {plan.popular && (
                      <span
                        className="inline-flex rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase border"
                        style={{
                          background: 'var(--peach)',
                          color: 'var(--live-text)',
                          borderColor: 'var(--live)',
                        }}
                      >
                        Populaire
                      </span>
                    )}
                  </div>
                  <div className="mt-5 pb-4 border-b border-[var(--hair)]">
                    <PricePair eur={plan.priceEur} fcfa={plan.priceFcfa} stacked size="lg" />
                  </div>
                  <ul className="mt-4 text-sm divide-y divide-[var(--hair)]">
                    <li className="flex justify-between py-2.5">
                      <span className="text-[var(--muted)]">Publications / mois</span>
                      <span className="cx-mono-data">{plan.postsPerMonth}</span>
                    </li>
                    <li className="flex justify-between py-2.5">
                      <span className="text-[var(--muted)]">Marronniers inclus</span>
                      <span className="cx-mono-data">{plan.marronniersIncluded}</span>
                    </li>
                    <li className="flex justify-between py-2.5">
                      <span className="text-[var(--muted)]">Réseaux</span>
                      <span className="cx-mono-data">{plan.channels}</span>
                    </li>
                    <li className="flex justify-between py-2.5">
                      <span className="text-[var(--muted)]">Campagnes / mois</span>
                      <span className="cx-mono-data">{plan.campaigns}</span>
                    </li>
                  </ul>
                </div>

                <Button
                  variant={plan.popular ? 'primary' : 'ghost'}
                  size="md"
                  fullWidth
                  onClick={() =>
                    onNavigate({
                      zone: 'front',
                      page: 'checkout',
                      vertical: 'beaute',
                      pack: plan.pack,
                    })
                  }
                >
                  Choisir {plan.name}
                </Button>
              </div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Button
              variant="ghost"
              size="md"
              onClick={() => onNavigate({ zone: 'front', page: 'registre' })}
            >
              Voir les 12 combinaisons
            </Button>
          </div>
        </div>
      </section>

      {/* 10. Questions fréquentes */}
      <section className="py-12 sm:py-[50px]">
        <div className="cx-container">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <EyebrowPill>Questions</EyebrowPill>
            <h2 className="cx-h2 mt-4">Questions fréquentes</h2>
          </div>

          <div className="max-w-3xl mx-auto border-t border-[var(--hair)]">
            {REF_FAQS.map(([q, a], idx) => (
              <div key={q} className="border-b border-[var(--hair)]">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left text-[15px] font-medium text-[var(--ink)] cursor-pointer"
                >
                  <span>{q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[var(--muted)] transition-transform ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <p className="pb-5 text-[14px] text-[var(--muted)] leading-relaxed">{a}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Closing split CTA banner matching reference (peach + full-height ref_kakemono.jpg) */}
      <section className="py-10 sm:py-[50px]">
        <div className="cx-container">
          <div
            className="relative rounded-[28px] overflow-hidden grid md:grid-cols-2"
            style={{ background: 'var(--peach)' }}
          >
            <div className="p-8 sm:p-12 flex flex-col justify-center">
              <h2 className="cx-hero-title">
                Vous vendez. On
                <br />
                <span className="cx-hl">s’occupe du reste.</span>
              </h2>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => onNavigate({ zone: 'auth', page: 'auth', mode: 'signup' })}
                >
                  Reprendre la main sur ma marque
                </Button>
                {onLaunchCampaign && (
                  <Button variant="ghost" size="md" onClick={onLaunchCampaign}>
                    <CalendarPlus className="h-4 w-4" />
                    Créer &amp; programmer un post
                  </Button>
                )}
              </div>
            </div>
            <img
              src={IMAGES.refKakemono}
              alt="Kakemono lors d'une collecte"
              loading="lazy"
              className="w-full h-72 md:h-full max-h-[520px] object-cover object-top"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
