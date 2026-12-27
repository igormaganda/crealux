import { useState } from 'react';
import { AppRoute, PaymentRecord, PlanItem, ViewDataState } from '../../types';
import { Button, EmptyBlock, ErrorBlock, PricePair, SectionKicker } from '../ui/Primitives';

interface AbonnementViewProps {
  plans: PlanItem[];
  payments: PaymentRecord[];
  viewState: ViewDataState;
  onRetry: () => void;
  onNavigate: (route: AppRoute) => void;
  onToast: (msg: string) => void;
}

export function AbonnementView({
  plans,
  payments,
  viewState,
  onRetry,
  onNavigate,
  onToast,
}: AbonnementViewProps) {
  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState('Pause saisonnière');
  const beautePlans = plans.filter((p) => p.vertical === 'beaute');

  if (viewState === 'error') return <ErrorBlock onRetry={onRetry} />;

  return (
    <div className="space-y-6">
      <div>
        <SectionKicker>Facturation transparente</SectionKicker>
        <h1 className="cx-h2 mt-1">Abonnement</h1>
      </div>

      {/* Current plan */}
      <section className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="font-mono text-[11px] uppercase text-[var(--live-text)]">
            Pack courant · Beauté
          </div>
          <div className="text-[22px] font-semibold">Croissance</div>
          <PricePair eur={39} fcfa={25600} />
          <div className="font-mono text-[12px] text-[var(--muted)] pt-1">
            Quota restant : 8 / 20 publications · Renouvellement : 01 jan 2027 (Wave)
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="ghost"
            size="md"
            onClick={() => onNavigate({ zone: 'front', page: 'registre' })}
          >
            Voir le registre
          </Button>
          <Button variant="danger" size="md" onClick={() => setShowCancel((v) => !v)}>
            {showCancel ? 'Fermer' : 'Résilier'}
          </Button>
        </div>
      </section>

      {/* Sober 1-screen retention cancellation */}
      {showCancel && (
        <section className="rounded-[12px] border border-[var(--danger)] bg-[var(--panel)] p-5 sm:p-6 space-y-4">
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
              className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[14px]"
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

      {/* Upgrade / Downgrade options */}
      <section className="space-y-3">
        <SectionKicker>Changer de formule (Beauté)</SectionKicker>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {beautePlans.map((p) => {
            const isCurrent = p.pack === 'croissance';
            return (
              <div
                key={p.id}
                className={`rounded-[12px] border bg-[var(--panel)] p-5 flex flex-col justify-between gap-4 ${
                  isCurrent ? 'border-[var(--live)]' : 'border-[var(--hair)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[16px] font-semibold">{p.name}</span>
                    {isCurrent && (
                      <span className="font-mono text-[10px] uppercase text-[var(--live-text)]">
                        Actuel
                      </span>
                    )}
                  </div>
                  <div className="mt-2">
                    <PricePair eur={p.priceEur} fcfa={p.priceFcfa} stacked size="md" />
                  </div>
                  <div className="font-mono text-[12px] text-[var(--muted)] mt-3">
                    {p.postsPerMonth} posts · {p.channels} réseaux
                  </div>
                </div>
                <Button
                  variant={isCurrent ? 'ghost' : 'primary'}
                  size="sm"
                  disabled={isCurrent}
                  onClick={() =>
                    onNavigate({
                      zone: 'front',
                      page: 'checkout',
                      vertical: p.vertical,
                      pack: p.pack,
                    })
                  }
                >
                  {isCurrent ? 'Formule active' : `Passer à ${p.name}`}
                </Button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Payment history */}
      <section className="space-y-3">
        <SectionKicker>Historique des paiements</SectionKicker>
        {viewState === 'empty' ? (
          <EmptyBlock
            title="Aucun paiement enregistré"
            message="Vos règlements Stripe, Wave et Orange Money apparaîtront ici avec la double devise."
          />
        ) : (
          <div className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[560px]">
              <thead>
                <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase text-[var(--muted)]">
                  <th className="py-3 px-4 font-medium">Référence</th>
                  <th className="py-3 px-4 font-medium">Date</th>
                  <th className="py-3 px-4 font-medium">Formule</th>
                  <th className="py-3 px-4 font-medium">Montant</th>
                  <th className="py-3 px-4 font-medium">Prestataire</th>
                  <th className="py-3 px-4 font-medium text-right">Statut</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((pay) => (
                  <tr key={pay.id} className="border-b border-[var(--hair)] last:border-b-0 h-[48px]">
                    <td className="px-4 cx-mono-data text-[12px]">{pay.id}</td>
                    <td className="px-4 cx-mono-data text-[12px] text-[var(--muted)]">{pay.date}</td>
                    <td className="px-4 text-[13px]">{pay.packLabel}</td>
                    <td className="px-4">
                      <PricePair eur={pay.amountEur} fcfa={pay.amountFcfa} size="sm" suffix="" />
                    </td>
                    <td className="px-4 font-mono text-[12px]">{pay.provider}</td>
                    <td className="px-4 text-right font-mono text-[11px] uppercase text-[var(--live-text)]">
                      {pay.status === 'paye' ? 'PAYÉ' : pay.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
