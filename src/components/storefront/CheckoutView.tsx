import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CreditCard,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { AppRoute, PackId, PlanItem, VerticalId } from '../../types';
import { VERTICALS } from '../../data/crealuxData';
import { SocialBrandGlyph, SocialGlyphId } from './SocialEcosystemSection';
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

const PACK_GLYPHS: SocialGlyphId[] = ['facebook', 'instagram', 'tiktok', 'linkedin'];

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

  const activeGlyphs = PACK_GLYPHS.slice(0, Math.min(plan.channels, 4));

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
      <div className="cx-container py-10 sm:py-[50px] max-w-5xl">
        <button
          type="button"
          onClick={() => onNavigate({ zone: 'front', page: 'registre' })}
          className="inline-flex items-center gap-2 text-[14px] text-[var(--muted)] hover:text-[var(--ink)] mb-6 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour aux tarifs
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Signature dark-plum pack summary matching Tarifs & Abonnement */}
          <div
            className="lg:col-span-5 rounded-[22px] p-6 sm:p-7 space-y-5 text-[#FBF5EE] border border-[var(--cta)]/40 shadow-lg"
            style={{
              background:
                'radial-gradient(circle at 90% 10%, rgba(255,106,43,0.22), transparent 45%), linear-gradient(160deg, #2D1728 0%, #241712 100%)',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#FFBE94]">
                  {VERTICALS[plan.vertical].monoLabel} · PACK
                </span>
                <h1 className="text-[26px] font-bold mt-0.5 text-[#FBF5EE]">{plan.name}</h1>
              </div>
              {plan.popular && (
                <span className="rounded-full bg-[var(--cta)] px-3 py-1 font-mono text-[10px] uppercase font-semibold text-white shrink-0">
                  Populaire
                </span>
              )}
            </div>

            <div className="border-y border-white/15 py-5">
              <PricePair
                eur={plan.priceEur}
                fcfa={plan.priceFcfa}
                stacked
                size="lg"
                inverted
              />
              <div className="mt-2 font-mono text-[10.5px] uppercase text-[#FFBE94]">
                Prix affiché = prix payé · Sans frais cachés
              </div>
            </div>

            {/* Social glyphs included */}
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase text-[#FBF5EE]/70">
                {plan.channels} réseaux inclus
              </span>
              <div className="flex items-center -space-x-1.5">
                {activeGlyphs.map((gid) => (
                  <span
                    key={gid}
                    className="h-6 w-6 rounded-full bg-white/10 border border-white/20 flex items-center justify-center"
                  >
                    <SocialBrandGlyph id={gid} className="h-3.5 w-3.5" />
                  </span>
                ))}
              </div>
            </div>

            <ul className="space-y-2.5 text-[13.5px] text-[#FBF5EE]/90">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#FF9E70] shrink-0" />
                <span><strong>{plan.postsPerMonth}</strong> publications / mois</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#FF9E70] shrink-0" />
                <span><strong>{plan.marronniersIncluded}</strong> marronniers locaux sourcés</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#FF9E70] shrink-0" />
                <span><strong>{plan.campaigns}</strong> campagnes multi-plateformes / mois</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#FF9E70] shrink-0" />
                <span>Validation WhatsApp / Telegram incluse</span>
              </li>
            </ul>

            <div className="pt-3 border-t border-white/12 flex items-center justify-between text-[11px] font-mono text-[#FBF5EE]/60">
              <span>Version tarifaire v{plan.version}</span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#8DF0B2]" />
                Sans engagement
              </span>
            </div>
          </div>

          {/* Right: Payment choice & states */}
          <div className="lg:col-span-7 rounded-[22px] border border-[var(--hair-strong)] bg-[var(--panel)] p-6 sm:p-7">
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
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#E2F1E8] text-[#156436]">
                  <Check className="h-6 w-6" />
                </div>
                <div>
                  <SectionKicker>Confirmation reçue</SectionKicker>
                  <h2 className="cx-h2 mt-1">Abonnement activé.</h2>
                  <p className="mt-2 text-[14px] text-[var(--muted)] leading-relaxed">
                    Votre formule {VERTICALS[plan.vertical].label} · {plan.name} est active.
                    Prochaine étape : configurer votre kit de marque en 3 étapes courtes.
                  </p>
                </div>
                <div className="rounded-[12px] border border-[var(--hair)] bg-[var(--page)] p-4 font-mono text-[12px] space-y-1.5 text-[var(--muted)]">
                  <div>
                    MONTANT : <span className="text-[var(--ink)]">{plan.priceEur} € · {plan.priceFcfa} FCFA</span>
                  </div>
                  <div>
                    PRESTATAIRE : <span className="text-[var(--ink)]">{method === 'stripe' ? 'Stripe (Carte)' : operator}</span>
                  </div>
                  <div>
                    ÉTAT : <span className="text-[#156436] font-semibold">PAYÉ &amp; VÉRIFIÉ</span>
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
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#FDECEF] text-[var(--danger)]">
                  <AlertTriangle className="h-6 w-6" />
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
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={() => setMethod(method === 'stripe' ? 'mobile_money' : 'stripe')}
                  >
                    Changer de moyen
                  </Button>
                </div>
              </div>
            )}

            {state === 'form' && (
              <div className="space-y-6">
                <div>
                  <SectionKicker>Moyen de paiement</SectionKicker>
                  <h2 className="cx-h3 mt-1">Finaliser votre pack</h2>
                  <p className="mt-1 text-[13.5px] text-[var(--muted)]">
                    Choisissez librement entre carte bancaire (€) et Mobile Money (FCFA).
                  </p>
                </div>

                {/* Equal clean choice blocks — zero visual privilege */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setMethod('stripe')}
                    className={`rounded-[14px] border p-4 text-left cursor-pointer space-y-2 transition-colors ${
                      method === 'stripe'
                        ? 'border-[var(--cta)] bg-[var(--peach)]/35 ring-1 ring-[var(--cta)]/20'
                        : 'border-[var(--hair-strong)] bg-[var(--page)] hover:bg-[var(--hover)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <CreditCard className="h-5 w-5 text-[var(--ink)]" />
                      <span className="font-mono text-[10.5px] uppercase text-[var(--muted)]">EUR (€)</span>
                    </div>
                    <div className="text-[15px] font-semibold">Stripe — Carte</div>
                    <div className="cx-mono-data text-[13px] text-[var(--muted)]">
                      {plan.priceEur} € / mois
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMethod('mobile_money')}
                    className={`rounded-[14px] border p-4 text-left cursor-pointer space-y-2 transition-colors ${
                      method === 'mobile_money'
                        ? 'border-[var(--cta)] bg-[var(--peach)]/35 ring-1 ring-[var(--cta)]/20'
                        : 'border-[var(--hair-strong)] bg-[var(--page)] hover:bg-[var(--hover)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Smartphone className="h-5 w-5 text-[var(--ink)]" />
                      <span className="font-mono text-[10.5px] uppercase text-[var(--muted)]">FCFA</span>
                    </div>
                    <div className="text-[15px] font-semibold">Mobile Money</div>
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
                      className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3.5 text-[14px] text-[var(--ink)] font-mono focus:border-[var(--cta)] focus:outline-none"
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
                              className={`h-[44px] rounded-[10px] border text-[13px] cursor-pointer ${
                                operator === op
                                  ? 'border-[var(--cta)] bg-[var(--peach)]/35 text-[var(--ink)] font-semibold'
                                  : 'border-[var(--hair-strong)] bg-[var(--page)] text-[var(--muted)]'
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
                          className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3.5 text-[14px] text-[var(--ink)] font-mono focus:border-[var(--cta)] focus:outline-none"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-[10px] border border-[var(--hair)] bg-[var(--page)] p-3.5 font-mono text-[12px] text-[var(--muted)]">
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
