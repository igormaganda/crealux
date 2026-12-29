import { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CalendarPlus,
  Check,
  Clock,
  Heart,
  MessageCircle,
  MousePointerClick,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { AppRoute, ChannelId, TimezoneId, VerticalId } from '../../types';
import { IMAGES, TIMEZONE_LABELS, VERTICALS } from '../../data/crealuxData';
import { Button, ImageWithFallback, SectionKicker } from '../ui/Primitives';
import {
  EngagementSignalsStrip,
  SocialBrandGlyph,
  SocialChannelPillGrid,
  SocialGlyphId,
} from './SocialEcosystemSection';

interface ReseauxLandingViewProps {
  onNavigate: (route: AppRoute) => void;
  onLaunchCampaign?: () => void;
}

const SECTOR_ORDER: VerticalId[] = ['beaute', 'mode', 'associations', 'commerces'];

const TIMEZONE_SLOTS: Record<TimezoneId, Record<ChannelId, string>> = {
  'Africa/Dakar': {
    Instagram: '12:30 GMT',
    TikTok: '19:30 GMT',
    Facebook: '18:00 GMT',
    LinkedIn: '08:30 GMT',
  },
  'Africa/Abidjan': {
    Instagram: '12:30 GMT',
    TikTok: '19:30 GMT',
    Facebook: '18:15 GMT',
    LinkedIn: '08:45 GMT',
  },
  'Europe/Paris': {
    Instagram: '12:15 CET',
    TikTok: '18:45 CET',
    Facebook: '17:30 CET',
    LinkedIn: '09:00 CET',
  },
};

const CHANNELS: {
  id: ChannelId;
  bg: string;
  formats: string;
  cadence: string;
  note: string;
  statusNote: string;
}[] = [
  {
    id: 'Instagram',
    bg: 'bg-[var(--rose)]',
    formats: '1:1 · 4:5 · Stories 9:16',
    cadence: '3 à 4 posts / semaine',
    note: 'Carrousels produits, teasings de collection et visuels marronniers déclinés à votre charte.',
    statusNote: 'Export prêt à publier (légende + hashtags). Connexion OAuth requise pour envoi direct.',
  },
  {
    id: 'TikTok',
    bg: 'bg-[var(--peach)]',
    formats: '9:16 vertical · Scripts courts',
    cadence: '2 à 3 idées / semaine',
    note: 'Accroches locales, coulisses d’atelier et calendriers saisonniers prêts à filmer en 10 minutes.',
    statusNote: 'En attente de validation API Business · script + visuel exportables immédiatement.',
  },
  {
    id: 'Facebook',
    bg: 'bg-[var(--sun)]',
    formats: '1:1 · Albums · Annonces horaires',
    cadence: '2 à 3 posts / semaine',
    note: 'Ideal pour informer les communautés locales, partager vos horaires de fête et vos collectes.',
    statusNote: 'Connexion Page Facebook désactivée sans jeton Meta vérifié · export manuel inclus.',
  },
  {
    id: 'LinkedIn',
    bg: 'bg-[var(--sage)]',
    formats: '4:5 · 1:1 · Comptes rendus',
    cadence: '1 à 2 posts / semaine',
    note: 'Bilans associatifs, partenariats B2B, prises de parole fondatrice et temps forts institutionnels.',
    statusNote: 'Mode brouillon & export · publication directe après liaison OAuth membre.',
  },
];

const PIPELINE_STEPS = [
  {
    num: '01',
    bg: 'bg-[var(--peach)]',
    title: 'Votre pays, votre métier, votre fuseau',
    desc: 'Choisissez Sénégal, Côte d’Ivoire, Burkina Faso, France ou Belgique et votre secteur. Le fuseau horaire (Dakar GMT, Abidjan GMT ou Paris CET) règle automatiquement les créneaux.',
  },
  {
    num: '02',
    bg: 'bg-[var(--sun)]',
    title: 'Croisement avec les marronniers annuels',
    desc: 'Tabaski, Korité, 8 mars, fête des mères, rentrée scolaire, octobre rose, fêtes nationales ou fin d’année : chaque date est datée et sourcée, aucune date inventée.',
  },
  {
    num: '03',
    bg: 'bg-[var(--sage)]',
    title: 'Génération automatique des brouillons',
    desc: 'Pour chaque date clé, Créalux prépare un post à vos couleurs, une légende et un format adapté. La mention IA ou REPLI DÉTERMINISTE reste toujours visible.',
  },
  {
    num: '04',
    bg: 'bg-[var(--rose)]',
    title: 'Validation humaine avant publication',
    desc: 'Rien ne part automatiquement dans votre dos : chaque publication suit le flux brouillon → en attente → validé → programmé → publié / échec depuis votre téléphone.',
  },
];

const CHANNEL_GLYPH_MAP: Record<ChannelId, SocialGlyphId> = {
  Facebook: 'facebook',
  Instagram: 'instagram',
  TikTok: 'tiktok',
  LinkedIn: 'linkedin',
};

export function ReseauxLandingView({
  onNavigate,
  onLaunchCampaign,
}: ReseauxLandingViewProps) {
  const [selectedVertical, setSelectedVertical] = useState<VerticalId>('beaute');
  const [timezone, setTimezone] = useState<TimezoneId>('Africa/Dakar');
  const [cadencePerMonth, setCadencePerMonth] = useState<number>(20);

  const vertical = VERTICALS[selectedVertical];
  const marronniers = vertical.marronniers;
  const annualPosts = cadencePerMonth * 12;

  return (
    <div className="bg-[var(--page)] text-[var(--ink)] overflow-x-clip">
      {/* 1. Hero section with pastel halos and large warm photo */}
      <section className="relative border-b border-[var(--hair)] overflow-hidden">
        <div
          className="cx-blob -top-24 -left-16 h-[320px] w-[320px]"
          style={{ background: 'var(--sun)' }}
          aria-hidden="true"
        />
        <div
          className="cx-blob top-8 right-[-60px] h-[360px] w-[360px]"
          style={{ background: 'var(--peach)' }}
          aria-hidden="true"
        />
        <div
          className="cx-blob -bottom-24 left-[36%] h-[280px] w-[280px]"
          style={{ background: 'var(--rose)' }}
          aria-hidden="true"
        />

        <div className="relative z-10 cx-container py-12 sm:py-[50px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-4">
                <SectionKicker>Réseaux sociaux · Fini la page muette</SectionKicker>
                <h1 className="cx-hero-title">
                  Plus jamais la panne d’idée
                  <br />
                  la veille d’une <span className="cx-hl">grande date</span>.
                </h1>
                <p className="max-w-xl text-[16px] text-[var(--muted)] leading-relaxed">
                  Entre les commandes, la boutique et les imprévus, publier au bon moment finit
                  toujours au dernier instant. Vos dates qui font vendre (Tabaski, Korité, 8 mars,
                  rentrée…) sont <strong>déjà calées sur l’année</strong> : vous relisez et validez
                  en 2 clics sur WhatsApp ou Telegram.
                </p>
              </div>

              <div className="cx-panel rounded-[20px] border border-[var(--hair-strong)] bg-[var(--panel)] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-[var(--ink)]">
                    Aperçu immédiat sur votre rythme
                  </span>
                  <span className="cx-mono-data text-[12px] text-[var(--muted)]">
                    {annualPosts} posts / an · {marronniers.length} dates clés sourcées
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { count: 12, label: '12 / mois' },
                    { count: 20, label: '20 / mois' },
                    { count: 32, label: '32 / mois' },
                  ].map((opt) => (
                    <button
                      key={opt.count}
                      type="button"
                      data-on={cadencePerMonth === opt.count ? 'true' : 'false'}
                      onClick={() => setCadencePerMonth(opt.count)}
                      className={`cx-tile h-[42px] rounded-[12px] border font-mono text-[12px] cursor-pointer ${
                        cadencePerMonth === opt.count
                          ? 'font-semibold text-[var(--ink)]'
                          : 'border-[var(--hair-strong)] text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--hover)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="pt-2 border-t border-[var(--hair)] flex flex-wrap items-center justify-between gap-2.5">
                  <a
                    href="#planning-auto"
                    className="font-mono text-[12px] text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-4"
                  >
                    Voir le calendrier simulé ↓
                  </a>
                  <div className="flex flex-wrap gap-2">
                    {onLaunchCampaign && (
                      <Button variant="ghost" size="md" onClick={onLaunchCampaign}>
                        <CalendarPlus className="h-4 w-4" />
                        Lancer une campagne
                      </Button>
                    )}
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() =>
                        onNavigate({
                          zone: 'auth',
                          page: 'auth',
                          mode: 'signup',
                          vertical: selectedVertical,
                        })
                      }
                    >
                      Sécuriser mon planning
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              <EngagementSignalsStrip variant="light" />

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[var(--muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[var(--cta)]" />
                  Sources vérifiées sur chaque date
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[var(--cta)]" />
                  Validation humaine obligatoire
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="rounded-[24px] border border-[var(--hair)] bg-[var(--panel)] overflow-hidden p-2 sm:p-2.5 cx-float-card">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[18px]">
                  <ImageWithFallback
                    src={IMAGES.atelierFlatlay}
                    alt="Préparation éditoriale et planification des publications réseaux sociaux sur téléphone et papier"
                    className="h-full w-full object-cover"
                    fallbackTitle="Planning annuel Créalux"
                  />
                </div>
                <div className="px-2.5 pt-3 pb-1 flex items-center justify-between gap-3">
                  <span className="text-[13px] font-medium text-[var(--ink)]">
                    Un calendrier clair, prêt 30 jours à l’avance
                  </span>
                  <span className="font-mono text-[11px] uppercase text-[var(--muted)] shrink-0">
                    {TIMEZONE_LABELS[timezone]}
                  </span>
                </div>
              </div>

              {/* Floating calendar preview card (desktop & tablet) */}
              <div className="hidden sm:flex items-center gap-3 cx-float-card p-3 pr-4 absolute -bottom-5 -left-4 lg:-left-6 max-w-[270px]">
                <div className="h-11 w-11 rounded-[10px] bg-[var(--peach)] flex items-center justify-center shrink-0">
                  <Calendar className="h-5 w-5 text-[var(--cta)]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[12px] font-semibold text-[var(--ink)] truncate">
                    Marronniers annuels intégrés
                  </div>
                  <div className="font-mono text-[10px] text-[var(--muted)] truncate">
                    {marronniers.length} dates clés · {annualPosts} posts / an
                  </div>
                </div>
              </div>

              {/* Floating validation card */}
              <div className="hidden sm:flex items-center gap-2 cx-float-card px-3.5 py-2.5 absolute -top-4 right-4 lg:-right-3">
                <ShieldCheck className="h-4 w-4 text-[var(--cta)] shrink-0" />
                <span className="font-mono text-[11px] text-[var(--ink)]">
                  Aucune publication sans accord
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1b. 3-beat dark-plum Insyder ribbon */}
      <section className="py-6 sm:py-[36px] border-b border-[var(--hair)]" style={{ background: 'linear-gradient(160deg, #2D1728 0%, #241712 100%)' }}>
        <div className="cx-container grid grid-cols-1 md:grid-cols-3 gap-4 text-[#FBF5EE]">
          <div className="rounded-[16px] border border-white/12 bg-white/[0.05] p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase text-[#FFBE94]">01 · Préparation</span>
              <div className="flex items-center -space-x-1">
                <SocialBrandGlyph id="facebook" className="h-4 w-4" />
                <SocialBrandGlyph id="instagram" className="h-4 w-4" />
                <SocialBrandGlyph id="tiktok" className="h-4 w-4" />
              </div>
            </div>
            <div className="text-[15px] font-semibold">Créalux prépare les 3 formats</div>
            <p className="text-[12.5px] text-[#FBF5EE]/70">Facebook 1:1, Instagram 4:5 (carrousel promo) et TikTok 9:16 prêts en une fois.</p>
          </div>
          <div className="rounded-[16px] border border-white/12 bg-white/[0.05] p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase text-[#FFBE94]">02 · Validation</span>
              <div className="flex items-center -space-x-1">
                <SocialBrandGlyph id="whatsapp" className="h-4 w-4" />
                <SocialBrandGlyph id="telegram" className="h-4 w-4" />
              </div>
            </div>
            <div className="text-[15px] font-semibold">Vous validez en 1 message</div>
            <p className="text-[12.5px] text-[#FBF5EE]/70">Rien ne part sans votre accord explicite, horodaté et traçable.</p>
          </div>
          <div className="rounded-[16px] border border-white/12 bg-white/[0.05] p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase text-[#FFBE94]">03 · Impact</span>
              <div className="flex items-center gap-1.5">
                <Heart className="h-3.5 w-3.5 text-[#FF8DA8]" />
                <Share2 className="h-3.5 w-3.5 text-[#7BE0A3]" />
                <MousePointerClick className="h-3.5 w-3.5 text-[#8FC8FF]" />
              </div>
            </div>
            <div className="text-[15px] font-semibold">Likes, partages &amp; clics DM</div>
            <p className="text-[12.5px] text-[#FBF5EE]/70">Programmé à votre fuseau exact (Dakar GMT, Abidjan GMT ou Paris CET).</p>
          </div>
        </div>
      </section>

      {/* 2. Interactive Annual Calendar Preview */}
      <section id="planning-auto" className="border-b border-[var(--hair)] bg-[var(--surface-soft)]">
        <div className="cx-container py-[50px] sm:py-[50px] space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <SectionKicker>Ne ratez plus une seule vente</SectionKicker>
              <h2 className="cx-h2 mt-2">
                Les 10 dates que vos clientes attendent — déjà prêtes pour votre métier.
              </h2>
              <p className="mt-2 text-[15px] text-[var(--muted)] leading-relaxed">
                Fini d’annoncer vos offres la veille au soir : chaque date arrive à votre fuseau
                local, avec sa source vérifiée et votre validation avant envoi.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['Africa/Dakar', 'Africa/Abidjan', 'Europe/Paris'] as TimezoneId[]).map((tz) => (
                <button
                  key={tz}
                  type="button"
                  onClick={() => setTimezone(tz)}
                  className={`h-[38px] px-3.5 rounded-full border font-mono text-[11px] cursor-pointer whitespace-nowrap ${
                    timezone === tz
                      ? 'bg-[var(--ink)] text-[var(--page)] border-[var(--ink)]'
                      : 'bg-[var(--panel)] border-[var(--hair-strong)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {TIMEZONE_LABELS[tz]}
                </button>
              ))}
            </div>
          </div>

          {/* Sector selector */}
          <div className="flex flex-wrap gap-2">
            {SECTOR_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                data-on={selectedVertical === id ? 'true' : 'false'}
                onClick={() => setSelectedVertical(id)}
                className={`cx-tile h-[42px] px-4 rounded-full border text-[13px] font-medium cursor-pointer ${
                  selectedVertical === id
                    ? 'text-[var(--ink)]'
                    : 'border-[var(--hair-strong)] text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--hover)]'
                }`}
              >
                {VERTICALS[id].label}
              </button>
            ))}
          </div>

          {/* Schedule table / responsive cards */}
          <div className="rounded-[20px] border border-[var(--hair-strong)] bg-[var(--panel)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--hair)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[var(--page)]/50">
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Planning annuel type — {vertical.label}
              </div>
              <div className="font-mono text-[11px] uppercase text-[var(--muted)]">
                Fuseau : {TIMEZONE_LABELS[timezone]} · Flux : brouillon → en attente → validé → publié
              </div>
            </div>

            <div className="divide-y divide-[var(--hair)]">
              {marronniers.map((item, idx) => {
                const slotTime = TIMEZONE_SLOTS[timezone][item.channel];
                const engineLabel = idx % 3 === 2 ? 'REPLI DÉTERMINISTE' : 'IA';
                return (
                  <div
                    key={`${item.date}-${item.title}`}
                    className="px-5 py-4 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center hover:bg-[var(--hover)]/40"
                  >
                    <div className="md:col-span-2 flex md:block items-center justify-between gap-2">
                      <div className="cx-mono-data text-[13px] font-semibold text-[var(--ink)]">
                        {item.date}
                      </div>
                      <div className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--muted)] mt-0.5">
                        <Clock className="h-3 w-3 shrink-0" />
                        <span>{slotTime}</span>
                      </div>
                    </div>

                    <div className="md:col-span-5 min-w-0">
                      <div className="text-[15px] font-medium text-[var(--ink)]">{item.title}</div>
                      <div className="font-mono text-[11px] uppercase text-[var(--muted)] mt-0.5 truncate">
                        Source : {item.source} · {item.country}
                      </div>
                    </div>

                    <div className="md:col-span-2 inline-flex items-center gap-2 font-mono text-[12px] text-[var(--ink)]">
                      <SocialBrandGlyph id={CHANNEL_GLYPH_MAP[item.channel]} className="h-4.5 w-4.5 shrink-0" />
                      <span>{item.channel}</span>
                    </div>

                    <div className="md:col-span-3 flex flex-wrap md:justify-end items-center gap-2 font-mono text-[11px] uppercase">
                      <span className="text-[var(--muted)]">{engineLabel}</span>
                      <span aria-hidden="true" className="text-[var(--muted)]">·</span>
                      {onLaunchCampaign ? (
                        <button
                          type="button"
                          onClick={onLaunchCampaign}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--cta)]/40 bg-[var(--peach)]/40 px-2.5 py-1 text-[10px] font-semibold text-[var(--ink)] hover:bg-[var(--peach)]/70 cursor-pointer"
                        >
                          <CalendarPlus className="h-3 w-3 text-[var(--cta)]" />
                          Programmer
                        </button>
                      ) : (
                        <span className="text-[var(--live-text)]">Validation requise</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <p className="text-[13px] text-[var(--muted)] max-w-xl">
              Les dates religieuses mobiles (Tabaski, Korité, Maouloud) sont recalées chaque année
              selon le calendrier officiel de votre pays et affichées avec leur source.
            </p>
            <Button
              variant="ghost"
              size="md"
              onClick={() => onNavigate({ zone: 'member', tab: 'marronniers' })}
            >
              Ouvrir dans l’espace membre
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* 3. How the automatic calendar works (4 steps) */}
      <section className="border-b border-[var(--hair)] bg-[var(--page)]">
        <div className="cx-container py-[50px] sm:py-[50px] space-y-10">
          <div className="max-w-2xl">
            <SectionKicker>Zéro prise de tête</SectionKicker>
            <h2 className="cx-h2 mt-2">
              De la page oubliée à une présence régulière qui rassure vos clients.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PIPELINE_STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-[20px] border border-[var(--hair)] bg-[var(--panel)] p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-[12px] font-mono text-[13px] font-semibold text-[var(--ink)] ${step.bg}`}
                  >
                    {step.num}
                  </span>
                  <h3 className="text-[17px] font-semibold text-[var(--ink)] leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-[14px] text-[var(--muted)] leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Supported networks & honest connector status */}
      <section className="border-b border-[var(--hair)] bg-[var(--page)]">
        <div className="cx-container py-[50px] sm:py-[50px] space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <SectionKicker>Moins d’effort, plus de cohérence</SectionKicker>
              <h2 className="cx-h2 mt-2">
                Arrêtez de réécrire le même post pour quatre réseaux différents.
              </h2>
            </div>
            <span className="font-mono text-[12px] text-[var(--muted)]">
              Aucun connecteur simulé comme actif
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {CHANNELS.map((ch) => (
              <div
                key={ch.id}
                className={`rounded-[20px] border border-[var(--hair)] p-6 sm:p-7 flex flex-col justify-between gap-4 ${ch.bg}`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="h-9 w-9 rounded-full bg-white/85 flex items-center justify-center border border-black/10 shrink-0">
                        <SocialBrandGlyph id={CHANNEL_GLYPH_MAP[ch.id]} className="h-5 w-5" />
                      </span>
                      <h3 className="text-[21px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                        {ch.id}
                      </h3>
                    </div>
                    <span className="font-mono text-[11px] uppercase text-[var(--ink)]/75">
                      {ch.cadence}
                    </span>
                  </div>
                  <div className="font-mono text-[12px] text-[var(--ink)]/75">{ch.formats}</div>
                  <p className="text-[14px] text-[var(--ink)]/90 leading-relaxed pt-1">{ch.note}</p>
                  <div className="flex items-center gap-3 pt-1 text-[11.5px] font-medium text-[var(--ink)]/80">
                    <span className="inline-flex items-center gap-1"><Heart className="h-3.5 w-3.5 text-[#C81E4E]" /> Likes</span>
                    <span className="inline-flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5 text-[#C8430F]" /> DM</span>
                    <span className="inline-flex items-center gap-1"><Share2 className="h-3.5 w-3.5 text-[#1B7A43]" /> Partages</span>
                  </div>
                </div>
                <div className="pt-3 border-t border-black/10 font-mono text-[11px] text-[var(--ink)]/75">
                  {ch.statusNote}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Closing CTA with full social pill grid */}
      <section className="bg-[var(--peach)]/65">
        <div className="cx-container py-[50px] sm:py-[50px] space-y-8">
          <SocialChannelPillGrid variant="light" />
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pt-6 border-t border-black/10">
            <div className="max-w-2xl space-y-3">
              <SectionKicker>Prêt à ne plus jamais manquer une date clé ?</SectionKicker>
              <h2 className="cx-h2">
                Créez votre kit de marque ou lancez directement votre première campagne programmée.
              </h2>
              <p className="text-[15px] text-[var(--muted)]">
                Votre identité s’applique aussi automatiquement sur vos tote bags, t-shirts,
                casquettes et kakémono prêts pour l’imprimeur.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              {onLaunchCampaign ? (
                <Button variant="ghost" size="md" onClick={onLaunchCampaign}>
                  <CalendarPlus className="h-4 w-4" />
                  Créer &amp; programmer
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="md"
                  onClick={() => onNavigate({ zone: 'front', page: 'registre' })}
                >
                  Comparer les tarifs
                </Button>
              )}
              <Button
                variant="primary"
                size="md"
                onClick={() =>
                  onNavigate({
                    zone: 'auth',
                    page: 'auth',
                    mode: 'signup',
                    vertical: selectedVertical,
                  })
                }
              >
                Commencer maintenant
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
