import { Archive, ArrowRight, Check, MessageCircle, Send } from 'lucide-react';
import {
  AppRoute,
  BrandVersion,
  MarronnierPost,
  MessagingSettings,
  PlanningEvent,
  ViewDataState,
} from '../../types';
import { TIMEZONE_LABELS } from '../../data/crealuxData';
import {
  buildTelegramShareUrl,
  buildWhatsAppUrl,
  formatBatchValidationMessage,
  triggerMonthlyPackZip,
} from '../../utils/messagingAndExports';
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
  planning: PlanningEvent[];
  messaging?: MessagingSettings;
  viewState: ViewDataState;
  onRetry: () => void;
  onNavigate: (route: AppRoute) => void;
  onToast?: (msg: string) => void;
}

export function DashboardView({
  brand,
  posts,
  planning,
  messaging,
  viewState,
  onRetry,
  onNavigate,
  onToast,
}: DashboardViewProps) {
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

  const kitDone = Boolean(brand.name);
  const firstValidationDone = posts.some((p) =>
    ['valide', 'programme', 'publie'].includes(p.status)
  );
  const firstPubDone = posts.some((p) => p.status === 'publie');

  const pendingPosts = posts.filter((p) => p.status === 'en_attente');
  const quotaUsed = 12;
  const quotaTotal = 20;
  const upcoming = planning.filter((e) => e.state !== 'ecartee').slice(0, 3);

  const funnelSteps = [
    { label: 'Kit finalisé', detail: `Charte v${brand.version}`, done: kitDone },
    { label: 'Première validation', detail: 'Accord humain traçable', done: firstValidationDone },
    { label: 'Première publication', detail: 'Diffusé ou exporté', done: firstPubDone },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <SectionKicker>Vue d’ensemble · {brand.city}</SectionKicker>
          <h1 className="cx-h2 mt-1">Bonjour, {brand.name}.</h1>
        </div>
        <div className="font-mono text-[12px] text-[var(--muted)]">
          Fuseau : {TIMEZONE_LABELS[brand.timezone]}
        </div>
      </div>

      {/* Activation funnel card */}
      <section className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <SectionKicker>Activation du compte</SectionKicker>
            <h2 className="text-[17px] font-semibold mt-1">Votre progression vers la régularité</h2>
          </div>
          <span className="cx-mono-data text-[12px] text-[var(--muted)]">
            {funnelSteps.filter((s) => s.done).length} / 3 étapes validées
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-[var(--hair)] pt-5">
          {funnelSteps.map((step, i) => (
            <div key={step.label} className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] font-semibold ${
                  step.done
                    ? 'border-[var(--cta)] bg-[var(--peach)] text-[var(--cta)]'
                    : 'border-[var(--hair-strong)] bg-[var(--surface-soft)] text-[var(--muted)]'
                }`}
              >
                {step.done ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </div>
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">{step.label}</div>
                <div className="font-mono text-[11px] text-[var(--muted)] mt-0.5">
                  {step.detail}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quota & Subscription row */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <SectionKicker>Quota du mois</SectionKicker>
              <div className="cx-mono-data text-[30px] font-semibold text-[var(--ink)] mt-2">
                {quotaUsed} <span className="text-[var(--muted)] text-[20px]">/ {quotaTotal}</span>
              </div>
              <div className="text-[13px] text-[var(--muted)] mt-1">
                Publications utilisées sur décembre 2026
              </div>
            </div>
            <span className="font-mono text-[12px] font-semibold px-2.5 py-1 rounded-full bg-[var(--peach)] text-[var(--cta)]">
              {Math.round((quotaUsed / quotaTotal) * 100)} %
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-[var(--hover)] overflow-hidden">
            <div
              className="h-full bg-[var(--cta)] rounded-full"
              style={{ width: `${(quotaUsed / quotaTotal) * 100}%` }}
            />
          </div>
        </div>

        <div className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <SectionKicker>Abonnement actif</SectionKicker>
              <div className="text-[18px] font-semibold mt-2">Beauté · Croissance</div>
              <div className="mt-1">
                <PricePair eur={39} fcfa={25600} size="sm" />
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sage)] border border-[#2B3B35]/20 px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase text-[#1D3526]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1D3526]" aria-hidden="true" />
              Actif
            </span>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-[var(--hair)] text-[13px]">
            <span className="font-mono text-[12px] text-[var(--muted)]">Prochain : Wave · 01 jan</span>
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

      {/* Upcoming dates & Shortcuts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <SectionKicker>Prochains rendez-vous</SectionKicker>
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'member', tab: 'planning' })}
              className="font-mono text-[12px] text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer"
            >
              Ouvrir le planning
            </button>
          </div>

          <div className="divide-y divide-[var(--hair)] border-t border-[var(--hair)]">
            {upcoming.map((ev) => (
              <div key={ev.id} className="py-3.5 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-[var(--ink)] truncate">
                    {ev.title}
                  </div>
                  <div className="font-mono text-[11px] uppercase text-[var(--muted)] mt-0.5">
                    {ev.channel} · {ev.source}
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
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] p-5 sm:p-6 space-y-3">
          <SectionKicker>Raccourcis</SectionKicker>
          <div className="pt-1 space-y-2.5">
            <Button
              variant="primary"
              size="md"
              fullWidth
              className="justify-between"
              onClick={() => onNavigate({ zone: 'member', tab: 'marronniers' })}
            >
              <span>Valider en attente ({pendingPosts.length})</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="md"
              fullWidth
              className="justify-between"
              onClick={() => onNavigate({ zone: 'member', tab: 'kit' })}
            >
              <span>Mettre à jour le kit (v{brand.version})</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="md"
              fullWidth
              className="justify-between"
              onClick={() => onNavigate({ zone: 'member', tab: 'planning' })}
            >
              <span>Ajouter un événement client</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Priority client communication hub (WhatsApp / Telegram) */}
      <section className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 max-w-xl">
          <SectionKicker>Canal client prioritaire</SectionKicker>
          <h2 className="text-[17px] font-semibold">
            WhatsApp & Telegram — {pendingPosts.length} validation(s) à envoyer
          </h2>
          <p className="text-[13px] text-[var(--muted)]">
            Transmettez le lot en attente ou le pack mensuel complet (.zip) en un clic vers{' '}
            <span className="font-mono text-[12px] text-[var(--ink)]">
              {messaging?.whatsappPhone || '+221 77 412 88 90'}
            </span>{' '}
            ou Telegram.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href={buildWhatsAppUrl(
              messaging?.whatsappPhone || '+221 77 412 88 90',
              formatBatchValidationMessage(posts, brand)
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-[40px] items-center gap-1.5 rounded-[8px] bg-[#1B7A43] px-3.5 text-[12px] font-semibold text-white hover:bg-[#156436] whitespace-nowrap"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </a>
          <a
            href={buildTelegramShareUrl(formatBatchValidationMessage(posts, brand))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-[40px] items-center gap-1.5 rounded-[8px] bg-[#1D6DA8] px-3.5 text-[12px] font-semibold text-white hover:bg-[#175888] whitespace-nowrap"
          >
            <Send className="h-3.5 w-3.5" />
            Telegram
          </a>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              triggerMonthlyPackZip({ brand, posts, events: planning, settings: messaging });
              onToast?.('Pack mensuel (.zip) généré et téléchargé.');
            }}
          >
            <Archive className="h-3.5 w-3.5" />
            Pack .zip
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate({ zone: 'member', tab: 'messagerie' })}
          >
            Ouvrir le hub
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </section>
    </div>
  );
}
