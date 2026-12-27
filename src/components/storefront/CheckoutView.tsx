import { useState } from 'react';
import { ArrowLeft, Check, CreditCard, Smartphone, AlertTriangle } from 'lucide-react';
import { AppRoute, PackId, PlanItem, VerticalId } from '../../types';
import { VERTICALS } from '../../data/crealuxData';
import { Button, PricePair, SectionKicker, SkeletonLines } from '../ui/Primitives';

interface CheckoutViewProps {
  vertical: VerticalId;
  pack: PackId;
  plans: PlanItem[];
  onNavigate: (route: AppRoute) => void;
  onSuccessToast: (message: string) => void;
}

type PayMethod = 'stripe' | 'mobile_money';
type CheckoutState = 'form' | 'loading' | 'success' | 'error';

export function CheckoutView({
  vertical,
  pack,
  plans,
  onNavigate,
  onSuccessToast,
}: CheckoutViewProps) {
  const plan =
    plans.find((p) => p.vertical === vertical && p.pack === pack) || plans[0];
  const [method, setMethod] = useState<PayMethod>('stripe');
  const [operator, setOperator] = useState<'Wave' | 'Orange Money'>('Wave');
  const [phone, setPhone] = useState('+221 77 123 45 67');
  const [email, setEmail] = useState('amina@maisonkarite.sn');
  const [state, setState] = useState<CheckoutState>('form');

  const handlePay = (simulateError = false) => {
    setState('loading');
    window.setTimeout(() => {
      if (simulateError) {
        setState('error');
      } else {
        setState('success');
        onSuccessToast(`Paiement confirmé (${plan.priceEur} €) — prêt pour votre kit de marque.`);
      }
    }, 900);
  };

  return (
    <div className="bg-[var(--page)] text-[var(--ink)] min-h-[75vh]">
      <div className="cx-container py-10 sm:py-[50px] max-w-4xl">
        <button
          type="button"
          onClick={() => onNavigate({ zone: 'front', page: 'registre' })}
          className="inline-flex items-center gap-2 text-[14px] text-[var(--muted)] hover:text-[var(--ink)] mb-8 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour au registre
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Pack summary */}
          <div className="lg:col-span-5 rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-6 space-y-5">
            <div>
              <SectionKicker>
                {VERTICALS[plan.vertical].monoLabel} · PACK {plan.name.toUpperCase()}
              </SectionKicker>
              <h1 className="cx-h2 mt-2">Récapitulatif</h1>
            </div>

            <div className="border-t border-b border-[var(--hair)] py-4">
              <PricePair eur={plan.priceEur} fcfa={plan.priceFcfa} stacked size="lg" />
              <div className="mt-2 font-mono text-[11px] uppercase text-[var(--live-text)]">
                Prix affiché = prix payé · Sans frais cachés
              </div>
            </div>

            <dl className="space-y-2.5 text-[14px]">
              <div className="flex justify-between">
                <dt className="text-[var(--muted)]">Publications / mois</dt>
                <dd className="cx-mono-data">{plan.postsPerMonth}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--muted)]">Marronniers inclus</dt>
                <dd className="cx-mono-data">{plan.marronniersIncluded}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--muted)]">Réseaux actifs</dt>
                <dd className="cx-mono-data">{plan.channels}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--muted)]">Version tarifaire</dt>
                <dd className="cx-mono-data">v{plan.version}</dd>
              </div>
            </dl>
          </div>

          {/* Right: Payment choice & states */}
          <div className="lg:col-span-7 rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] p-6">
            {state === 'loading' && (
              <div className="space-y-5 py-4">
                <SectionKicker>Vérification webhook en cours</SectionKicker>
                <p className="text-[14px] text-[var(--muted)]">
                  Confirmation auprès de {method === 'stripe' ? 'Stripe (€)' : `${operator} (FCFA)`}.
                  Ne fermez pas cette fenêtre.
                </p>
                <SkeletonLines rows={4} />
              </div>
            )}

            {state === 'success' && (
              <div className="space-y-5 py-4">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--live)] text-[var(--live-text)]">
                  <Check className="h-5 w-5" />
                </div>
                <div>
                  <SectionKicker>Confirmation reçue</SectionKicker>
                  <h2 className="cx-h2 mt-1">Abonnement activé.</h2>
                  <p className="mt-2 text-[14px] text-[var(--muted)] leading-relaxed">
                    Votre formule {VERTICALS[plan.vertical].label} · {plan.name} est active.
                    Prochaine étape : configurer votre kit de marque en 3 étapes courtes.
                  </p>
                </div>
                <div className="rounded-[8px] border border-[var(--hair)] p-4 font-mono text-[12px] space-y-1 text-[var(--muted)]">
                  <div>
                    MONTANT : <span className="text-[var(--ink)]">{plan.priceEur} € · {plan.priceFcfa} FCFA</span>
                  </div>
                  <div>
                    PRESTATAIRE : <span className="text-[var(--ink)]">{method === 'stripe' ? 'Stripe (Carte)' : operator}</span>
                  </div>
                  <div>
                    ÉTAT : <span className="text-[var(--live-text)]">PAYÉ & VÉRIFIÉ</span>
                  </div>
                </div>
                <Button
                  variant="primary"
                  size="md"
                  fullWidth
                  onClick={() => onNavigate({ zone: 'member', tab: 'kit' })}
                >
                  Configurer mon kit de marque
                </Button>
              </div>
            )}

            {state === 'error' && (
              <div className="space-y-5 py-4">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--danger)] text-[var(--danger)]">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <SectionKicker>Échec de confirmation</SectionKicker>
                  <h2 className="cx-h2 mt-1">Le paiement n’a pas abouti.</h2>
                  <p className="mt-2 text-[14px] text-[var(--muted)]">
                    Aucun montant n’a été débité et votre panier ({VERTICALS[plan.vertical].label} · {plan.name}) est conservé.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button variant="primary" size="md" onClick={() => setState('form')}>
                    Réessayer le paiement
                  </Button>
                  <Button variant="ghost" size="md" onClick={() => setMethod(method === 'stripe' ? 'mobile_money' : 'stripe')}>
                    Changer de moyen
                  </Button>
                </div>
              </div>
            )}

            {state === 'form' && (
              <div className="space-y-6">
                <div>
                  <SectionKicker>Moyen de paiement</SectionKicker>
                  <p className="mt-1 text-[13px] text-[var(--muted)]">
                    Choisissez librement entre carte bancaire (€) et Mobile Money (FCFA).
                  </p>
                </div>

                {/* Equal hairline blocks — zero visual privilege */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setMethod('stripe')}
                    className={`rounded-[10px] border p-4 text-left cursor-pointer space-y-2 ${
                      method === 'stripe'
                        ? 'border-[var(--live)] bg-[var(--hover)]'
                        : 'border-[var(--hair-strong)] hover:bg-[var(--hover)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <CreditCard className="h-5 w-5 text-[var(--ink)]" />
                      <span className="font-mono text-[11px] uppercase text-[var(--muted)]">EUR (€)</span>
                    </div>
                    <div className="text-[15px] font-medium">Stripe — Carte</div>
                    <div className="cx-mono-data text-[13px] text-[var(--muted)]">
                      {plan.priceEur} € /mois
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMethod('mobile_money')}
                    className={`rounded-[10px] border p-4 text-left cursor-pointer space-y-2 ${
                      method === 'mobile_money'
                        ? 'border-[var(--live)] bg-[var(--hover)]'
                        : 'border-[var(--hair-strong)] hover:bg-[var(--hover)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Smartphone className="h-5 w-5 text-[var(--ink)]" />
                      <span className="font-mono text-[11px] uppercase text-[var(--muted)]">FCFA</span>
                    </div>
                    <div className="text-[15px] font-medium">Mobile Money</div>
                    <div className="cx-mono-data text-[13px] text-[var(--muted)]">
                      Wave / Orange Money
                    </div>
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="checkout-email"
                      className="block text-[13px] font-medium text-[var(--ink)] mb-1.5"
                    >
                      Email de facturation
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3.5 text-[14px] text-[var(--ink)] font-mono focus:border-[var(--live)] focus:outline-none"
                    />
                  </div>

                  {method === 'mobile_money' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[13px] font-medium text-[var(--ink)] mb-1.5">
                          Opérateur
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {(['Wave', 'Orange Money'] as const).map((op) => (
                            <button
                              key={op}
                              type="button"
                              onClick={() => setOperator(op)}
                              className={`h-[44px] rounded-[8px] border text-[13px] cursor-pointer ${
                                operator === op
                                  ? 'border-[var(--live)] bg-[var(--hover)] text-[var(--ink)] font-medium'
                                  : 'border-[var(--hair-strong)] text-[var(--muted)]'
                              }`}
                            >
                              {op}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label
                          htmlFor="checkout-phone"
                          className="block text-[13px] font-medium text-[var(--ink)] mb-1.5"
                        >
                          Numéro Mobile Money
                        </label>
                        <input
                          id="checkout-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3.5 text-[14px] text-[var(--ink)] font-mono focus:border-[var(--live)] focus:outline-none"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-[8px] border border-[var(--hair)] bg-[var(--page)] p-3.5 font-mono text-[12px] text-[var(--muted)]">
                      Simulation de validation sécurisée Stripe (aucune vraie carte débitée dans ce prototype).
                    </div>
                  )}
                </div>

                <div className="space-y-2.5 pt-2">
                  <Button
                    variant="primary"
                    size="md"
                    fullWidth
                    onClick={() => handlePay(false)}
                  >
                    Confirmer — {method === 'stripe' ? `${plan.priceEur} €` : `${plan.priceFcfa} FCFA`}
                  </Button>
                  <button
                    type="button"
                    onClick={() => handlePay(true)}
                    className="w-full h-[36px] text-[12px] font-mono text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer"
                  >
                    Tester l’état d’échec webhook
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
