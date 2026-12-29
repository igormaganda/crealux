import { useState } from 'react';
import { Check, CreditCard, ShieldCheck, Table2 } from 'lucide-react';
import { AppRoute, PaymentRecord, PlanItem, VerticalId, ViewDataState } from '../../types';
import { VERTICALS } from '../../data/crealuxData';
import { SocialBrandGlyph, SocialGlyphId } from '../storefront/SocialEcosystemSection';
import { Button, EmptyBlock, ErrorBlock, PricePair, SectionKicker } from '../ui/Primitives';

interface AbonnementViewProps {
  plans: PlanItem[];
  payments: PaymentRecord[];
  viewState: ViewDataState;
  onRetry: () => void;
  onNavigate: (route: AppRoute) => void;
  onToast: (msg: string) => void;
}

const SECTOR_OPTIONS: { id: VerticalId; label: string }[] = [
  { id: 'beaute', label: 'Beauté' },
  { id: 'mode', label: 'Mode' },
  { id: 'associations', label: 'Associations' },
  { id: 'commerces', label: 'Commerces' },
];

const PACK_GLYPHS: SocialGlyphId[] = ['facebook', 'instagram', 'tiktok', 'linkedin'];

export function AbonnementView({
  plans,
  payments,
  viewState,
  onRetry,
  onNavigate,
  onToast,
}: AbonnementViewProps) {
  const [selectedSector, setSelectedSector] = useState<VerticalId>('beaute');
  const [showFullTable, setShowFullTable] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState('Pause saisonnière');

  if (viewState === 'error') return <ErrorBlock onRetry={onRetry} />;

  const currentPlan =
    plans.find((p) => p.vertical === 'beaute' && p.pack === 'croissance') || plans[0];
  const sectorPlans = plans.filter((p) => p.vertical === selectedSector);
  const quotaTotal = currentPlan?.postsPerMonth || 20;
  const quotaRemaining = 8;
  const quotaUsed = Math.max(0, quotaTotal - quotaRemaining);
  const quotaPct = Math.min(100, Math.round((quotaUsed / Math.max(1, quotaTotal)) * 100));
  const currentGlyphs = PACK_GLYPHS.slice(0, Math.min(currentPlan?.channels || 3, 4));

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <SectionKicker>Facturation transparente · Prix affiché = prix payé</SectionKicker>
          <h1 className="cx-h2 mt-1">Abonnement &amp; packs</h1>
        </div>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--muted)]">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--cta)]" />
          Double devise € / FCFA garantie
        </span>
      </header>

      {/* Current plan hero summary card */}
      <section className="rounded-[20px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--live-text)]">
                Pack courant · {currentPlan ? VERTICALS[currentPlan.vertical].label : 'Beauté'}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2F1E8] border border-[#156436]/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#156436]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#156436]" aria-hidden="true" />
                Actif
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-4">
              <h2 className="text-[26px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                {currentPlan?.name || 'Croissance'}
              </h2>
              <PricePair
                eur={currentPlan?.priceEur ?? 39}
                fcfa={currentPlan?.priceFcfa ?? 25600}
                size="md"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-0.5">
              <div className="flex items-center -space-x-1.5">
                {currentGlyphs.map((gid) => (
                  <span
                    key={gid}
                    className="h-6 w-6 rounded-full bg-[var(--page)] border border-[var(--hair)] flex items-center justify-center"
                  >
                    <SocialBrandGlyph id={gid} className="h-3.5 w-3.5" />
                  </span>
                ))}
              </div>
              <span className="font-mono text-[11.5px] text-[var(--muted)]">
                Renouvellement : 01 jan 2027 · Wave Mobile Money
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <Button
              variant="ghost"
              size="md"
              onClick={() => onNavigate({ zone: 'front', page: 'registre' })}
            >
              Ouvrir la page Tarifs
            </Button>
            <Button variant="danger" size="md" onClick={() => setShowCancel((v) => !v)}>
              {showCancel ? 'Fermer' : 'Résilier'}
            </Button>
          </div>
        </div>

        {/* Visual quota bar */}
        <div className="pt-4 border-t border-[var(--hair)] grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-8 space-y-1.5">
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="font-medium text-[var(--ink)]">
                Publications utilisées ce mois-ci
              </span>
              <span className="cx-mono-data font-semibold text-[var(--ink)]">
                {quotaUsed} / {quotaTotal}{' '}
                <span className="text-[var(--muted)] font-normal">({quotaRemaining} restantes)</span>
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[var(--hover)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--cta)] transition-all"
                style={{ width: `${quotaPct}%` }}
              />
            </div>
          </div>
          <div className="md:col-span-4 flex md:justify-end">
            <div className="rounded-[12px] border border-[var(--hair)] bg-[var(--page)] px-3.5 py-2 text-[12px] text-[var(--muted)] inline-flex items-center gap-2">
              <Check className="h-4 w-4 text-[var(--cta)] shrink-0" />
              <span>Validation WhatsApp / Telegram incluse</span>
            </div>
          </div>
        </div>
      </section>

      {/* Sober 1-screen retention cancellation */}
      {showCancel && (
        <section className="rounded-[18px] border border-[var(--danger)] bg-[var(--panel)] p-5 sm:p-6 space-y-4">
          <h2 className="text-[17px] font-semibold">Résilier sans friction</h2>
          <p className="text-[14px] text-[var(--muted)] max-w-xl">
            Votre accès reste actif jusqu’au 31 décembre 2026 et votre charte ainsi que vos visuels
            exportables restent disponibles dans l’onglet Données.
          </p>
          <div className="max-w-sm">
            <label className="block text-[13px] font-medium mb-1.5">
              Raison principale (optionnel)
            </label>
            <select
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[14px]"
            >
              <option>Pause saisonnière</option>
              <option>Budget temporairement serré</option>
              <option>Connecteur manquant</option>
              <option>Autre raison</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setShowCancel(false);
                onToast('Abonnement maintenu. Option pause disponible à tout moment.');
              }}
            >
              Garder mon abonnement
            </Button>
            <Button
              variant="danger"
              size="md"
              onClick={() => {
                setShowCancel(false);
                onToast(`Demande de résiliation enregistrée (${cancelReason}).`);
              }}
            >
              Confirmer la résiliation
            </Button>
          </div>
        </section>
      )}

      {/* Pack comparison by sector — matching Tarifs (RegistreView) design */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <SectionKicker>Changer de pack par secteur</SectionKicker>
            <div className="flex flex-wrap gap-2">
              {SECTOR_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedSector(opt.id)}
                  className={`h-[38px] px-4 rounded-full border text-[13px] whitespace-nowrap cursor-pointer transition-colors ${
                    selectedSector === opt.id
                      ? 'bg-[var(--ink)] border-[var(--ink)] text-[var(--page)] font-medium'
                      : 'border-[var(--hair-strong)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowFullTable((v) => !v)}
            className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer self-start sm:self-auto"
          >
            <Table2 className="h-4 w-4" />
            {showFullTable
              ? 'Masquer le registre des 12 plans'
              : 'Voir le registre complet (12 plans)'}
          </button>
        </div>

        {/* 3 rich Pack cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {sectorPlans.map((plan) => {
            const isPopular = Boolean(plan.popular);
            const isCurrent = currentPlan?.id === plan.id;
            const activeGlyphs = PACK_GLYPHS.slice(0, Math.min(plan.channels, 4));
            return (
              <div
                key={plan.id}
                className={`rounded-[22px] p-6 sm:p-7 flex flex-col justify-between gap-6 transition-shadow ${
                  isPopular
                    ? 'text-[#FBF5EE] border border-[var(--cta)]/50 shadow-lg'
                    : 'bg-[var(--panel)] text-[var(--ink)] border border-[var(--hair-strong)]'
                }`}
                style={
                  isPopular
                    ? {
                        background:
                          'radial-gradient(circle at 90% 10%, rgba(255,106,43,0.22), transparent 45%), linear-gradient(160deg, #2D1728 0%, #241712 100%)',
                      }
                    : undefined
                }
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`font-mono text-[10.5px] uppercase tracking-[0.06em] ${
                          isPopular ? 'text-[#FFBE94]' : 'text-[var(--muted)]'
                        }`}
                      >
                        Pack {VERTICALS[plan.vertical].label}
                      </span>
                      <h2 className="text-[22px] font-bold mt-0.5">{plan.name}</h2>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {isCurrent ? (
                        <span className="rounded-full bg-[#25D366]/20 border border-[#25D366]/45 px-2.5 py-0.5 font-mono text-[10px] uppercase font-semibold text-[#8DF0B2]">
                          Actuel
                        </span>
                      ) : (
                        isPopular && (
                          <span className="rounded-full bg-[var(--cta)] px-3 py-1 font-mono text-[10px] uppercase font-semibold text-white">
                            Populaire
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  <p
                    className={`mt-2 text-[13.5px] leading-relaxed ${
                      isPopular ? 'text-[#FBF5EE]/75' : 'text-[var(--muted)]'
                    }`}
                  >
                    {plan.tagline}
                  </p>

                  <div
                    className={`mt-5 pb-5 border-b ${
                      isPopular ? 'border-white/15' : 'border-[var(--hair)]'
                    }`}
                  >
                    <PricePair
                      eur={plan.priceEur}
                      fcfa={plan.priceFcfa}
                      stacked
                      size="lg"
                      inverted={isPopular}
                    />
                  </div>

                  {/* Social glyphs included in this pack */}
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[11px] uppercase ${
                        isPopular ? 'text-[#FBF5EE]/70' : 'text-[var(--muted)]'
                      }`}
                    >
                      {plan.channels} réseaux inclus
                    </span>
                    <div className="flex items-center -space-x-1.5">
                      {activeGlyphs.map((gid) => (
                        <span
                          key={gid}
                          className={`h-6 w-6 rounded-full flex items-center justify-center border ${
                            isPopular
                              ? 'bg-white/10 border-white/20'
                              : 'bg-[var(--page)] border-[var(--hair)]'
                          }`}
                        >
                          <SocialBrandGlyph id={gid} className="h-3.5 w-3.5" />
                        </span>
                      ))}
                    </div>
                  </div>

                  <ul
                    className={`mt-4 space-y-2.5 text-[13.5px] ${
                      isPopular ? 'text-[#FBF5EE]/90' : 'text-[var(--ink)]'
                    }`}
                  >
                    <li className="flex items-center gap-2">
                      <Check
                        className={`h-4 w-4 shrink-0 ${
                          isPopular ? 'text-[#FF9E70]' : 'text-[var(--cta)]'
                        }`}
                      />
                      <span>
                        <strong>{plan.postsPerMonth}</strong> publications / mois
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check
                        className={`h-4 w-4 shrink-0 ${
                          isPopular ? 'text-[#FF9E70]' : 'text-[var(--cta)]'
                        }`}
                      />
                      <span>
                        <strong>{plan.marronniersIncluded}</strong> marronniers locaux sourcés
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check
                        className={`h-4 w-4 shrink-0 ${
                          isPopular ? 'text-[#FF9E70]' : 'text-[var(--cta)]'
                        }`}
                      />
                      <span>
                        <strong>{plan.campaigns}</strong> campagnes multi-plateformes / mois
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check
                        className={`h-4 w-4 shrink-0 ${
                          isPopular ? 'text-[#FF9E70]' : 'text-[var(--cta)]'
                        }`}
                      />
                      <span>Validation WhatsApp / Telegram incluse</span>
                    </li>
                  </ul>
                </div>

                {isCurrent ? (
                  <button
                    type="button"
                    disabled
                    className={`h-[44px] w-full rounded-full border text-[13px] font-medium cursor-default ${
                      isPopular
                        ? 'border-white/25 bg-white/10 text-[#FBF5EE]/85'
                        : 'border-[var(--hair-strong)] bg-[var(--page)] text-[var(--muted)]'
                    }`}
                  >
                    Formule active
                  </button>
                ) : (
                  <Button
                    variant={isPopular ? 'primary' : 'ghost'}
                    size="md"
                    fullWidth
                    onClick={() =>
                      onNavigate({
                        zone: 'front',
                        page: 'checkout',
                        vertical: plan.vertical,
                        pack: plan.pack,
                      })
                    }
                  >
                    Passer à {plan.name}
                  </Button>
                )}
              </div>
            );
          })}
        </div>

        {/* Optional full 12-plan registry table */}
        {showFullTable && (
          <div className="pt-2 space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--muted)]">
              Registre complet des 12 combinaisons
            </div>
            <div className="hidden md:block rounded-[14px] border border-[var(--hair-strong)] bg-[var(--panel)] overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--muted)]">
                    <th className="py-3.5 px-4 font-medium">Secteur</th>
                    <th className="py-3.5 px-4 font-medium">Formule</th>
                    <th className="py-3.5 px-4 font-medium">Prix € / FCFA</th>
                    <th className="py-3.5 px-4 font-medium text-right">Posts/mois</th>
                    <th className="py-3.5 px-4 font-medium text-right">Marronniers</th>
                    <th className="py-3.5 px-4 font-medium text-right">Réseaux</th>
                    <th className="py-3.5 px-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {plans.map((plan) => {
                    const isCurrent = currentPlan?.id === plan.id;
                    return (
                      <tr
                        key={plan.id}
                        className="border-b border-[var(--hair)] last:border-b-0 h-[54px] hover:bg-[var(--hover)]"
                      >
                        <td className="px-4 font-mono text-[12px] uppercase text-[var(--muted)]">
                          {VERTICALS[plan.vertical].label}
                        </td>
                        <td className="px-4 font-medium text-[14px]">
                          {plan.name}
                          {isCurrent && (
                            <span className="ml-2 font-mono text-[10px] uppercase text-[#156436]">
                              ACTUEL
                            </span>
                          )}
                          {!isCurrent && plan.popular && (
                            <span className="ml-2 font-mono text-[10px] uppercase text-[var(--live-text)]">
                              POPULAIRE
                            </span>
                          )}
                        </td>
                        <td className="px-4">
                          <PricePair eur={plan.priceEur} fcfa={plan.priceFcfa} size="sm" suffix="" />
                        </td>
                        <td className="px-4 text-right cx-mono-data text-[13px]">
                          {plan.postsPerMonth}
                        </td>
                        <td className="px-4 text-right cx-mono-data text-[13px]">
                          {plan.marronniersIncluded}
                        </td>
                        <td className="px-4 text-right cx-mono-data text-[13px]">
                          {plan.channels}
                        </td>
                        <td className="px-4 text-right">
                          <Button
                            variant={isCurrent ? 'ghost' : plan.popular ? 'primary' : 'ghost'}
                            size="sm"
                            disabled={isCurrent}
                            onClick={() =>
                              onNavigate({
                                zone: 'front',
                                page: 'checkout',
                                vertical: plan.vertical,
                                pack: plan.pack,
                              })
                            }
                          >
                            {isCurrent ? 'Actif' : 'Choisir'}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="md:hidden space-y-2.5">
              {plans.map((plan) => {
                const isCurrent = currentPlan?.id === plan.id;
                return (
                  <div
                    key={plan.id}
                    className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] p-3.5 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-mono text-[10px] uppercase text-[var(--muted)]">
                        {VERTICALS[plan.vertical].label}
                      </div>
                      <div className="text-[14px] font-semibold">
                        {plan.name} {isCurrent ? '· Actuel' : ''}
                      </div>
                      <PricePair eur={plan.priceEur} fcfa={plan.priceFcfa} size="sm" suffix="" />
                    </div>
                    <Button
                      variant={isCurrent ? 'ghost' : plan.popular ? 'primary' : 'ghost'}
                      size="sm"
                      disabled={isCurrent}
                      onClick={() =>
                        onNavigate({
                          zone: 'front',
                          page: 'checkout',
                          vertical: plan.vertical,
                          pack: plan.pack,
                        })
                      }
                    >
                      {isCurrent ? 'Actif' : 'Choisir'}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Payment history */}
      <section className="space-y-3 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SectionKicker>Historique des paiements</SectionKicker>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--muted)]">
            <CreditCard className="h-3.5 w-3.5" />
            Wave · Orange Money · Stripe
          </span>
        </div>

        {viewState === 'empty' ? (
          <EmptyBlock
            title="Aucun paiement enregistré"
            message="Vos règlements Stripe, Wave et Orange Money apparaîtront ici avec la double devise."
          />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block rounded-[16px] border border-[var(--hair-strong)] bg-[var(--panel)] overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--muted)]">
                    <th className="py-3.5 px-4 font-medium">Référence</th>
                    <th className="py-3.5 px-4 font-medium">Date</th>
                    <th className="py-3.5 px-4 font-medium">Formule</th>
                    <th className="py-3.5 px-4 font-medium">Montant</th>
                    <th className="py-3.5 px-4 font-medium">Prestataire</th>
                    <th className="py-3.5 px-4 font-medium text-right">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((pay) => (
                    <tr
                      key={pay.id}
                      className="border-b border-[var(--hair)] last:border-b-0 h-[52px] hover:bg-[var(--hover)]"
                    >
                      <td className="px-4 cx-mono-data text-[12px]">{pay.id}</td>
                      <td className="px-4 cx-mono-data text-[12px] text-[var(--muted)]">
                        {pay.date}
                      </td>
                      <td className="px-4 text-[13.5px] font-medium">{pay.packLabel}</td>
                      <td className="px-4">
                        <PricePair
                          eur={pay.amountEur}
                          fcfa={pay.amountFcfa}
                          size="sm"
                          suffix=""
                        />
                      </td>
                      <td className="px-4 font-mono text-[12px]">{pay.provider}</td>
                      <td className="px-4 text-right">
                        <span className="inline-flex rounded-full bg-[#E2F1E8] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#156436]">
                          {pay.status === 'paye' ? 'PAYÉ' : pay.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile payment cards */}
            <div className="md:hidden space-y-2.5">
              {payments.map((pay) => (
                <div
                  key={pay.id}
                  className="rounded-[14px] border border-[var(--hair-strong)] bg-[var(--panel)] p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[14px] font-semibold text-[var(--ink)]">
                        {pay.packLabel}
                      </div>
                      <div className="font-mono text-[11px] text-[var(--muted)]">
                        {pay.id} · {pay.date}
                      </div>
                    </div>
                    <span className="inline-flex rounded-full bg-[#E2F1E8] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#156436] shrink-0">
                      {pay.status === 'paye' ? 'PAYÉ' : pay.status}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[var(--hair)] flex items-center justify-between gap-2">
                    <PricePair
                      eur={pay.amountEur}
                      fcfa={pay.amountFcfa}
                      size="sm"
                      suffix=""
                    />
                    <span className="font-mono text-[11px] text-[var(--muted)]">
                      {pay.provider}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
