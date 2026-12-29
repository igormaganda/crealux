import { useState } from 'react';
import { Check, Save, ShieldCheck } from 'lucide-react';
import { PlatformConfig, TimezoneId } from '../../types';
import { TIMEZONE_LABELS } from '../../data/crealuxData';
import { Button, SectionKicker } from '../ui/Primitives';

interface AdminPlatformConfigPanelProps {
  config: PlatformConfig;
  onSaveConfig: (next: PlatformConfig) => void;
}

export function AdminPlatformConfigPanel({
  config,
  onSaveConfig,
}: AdminPlatformConfigPanelProps) {
  const [draft, setDraft] = useState<PlatformConfig>(config);
  const [savedFlag, setSavedFlag] = useState(false);

  const handleSave = () => {
    onSaveConfig(draft);
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <SectionKicker>Paramètres globaux SaaS</SectionKicker>
          <p className="text-[13.5px] text-[var(--muted)] mt-0.5">
            Contrôlez l’offre fondateurs, les passerelles de paiement, la gouvernance IA et l’accès
            public à la plateforme.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={handleSave}>
          {savedFlag ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
          {savedFlag ? 'Enregistré' : 'Enregistrer la config'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Identité & Fuseau */}
        <section className="rounded-[18px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 space-y-4">
          <SectionKicker>Identité &amp; support</SectionKicker>
          <div className="space-y-3.5">
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Nom de la plateforme</label>
              <input
                type="text"
                value={draft.brandName}
                onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
                className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Email de support</label>
              <input
                type="email"
                value={draft.supportEmail}
                onChange={(e) => setDraft({ ...draft, supportEmail: e.target.value })}
                className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Fuseau par défaut</label>
              <select
                value={draft.defaultTimezone}
                onChange={(e) =>
                  setDraft({ ...draft, defaultTimezone: e.target.value as TimezoneId })
                }
                className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[13px]"
              >
                {Object.entries(TIMEZONE_LABELS).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Offre Fondateurs */}
        <section className="rounded-[18px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <SectionKicker>Offre Fondateurs</SectionKicker>
            <label className="inline-flex items-center gap-2 text-[12.5px] font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={draft.foundersOfferEnabled}
                onChange={(e) =>
                  setDraft({ ...draft, foundersOfferEnabled: e.target.checked })
                }
                className="h-4 w-4 accent-[var(--cta)]"
              />
              <span>Active</span>
            </label>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[12px] font-medium mb-1">Remise (%)</label>
              <input
                type="number"
                min={0}
                max={70}
                value={draft.foundersDiscountPct}
                onChange={(e) =>
                  setDraft({ ...draft, foundersDiscountPct: Number(e.target.value) })
                }
                className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Attribuées</label>
              <input
                type="number"
                min={0}
                value={draft.foundersSlotsUsed}
                onChange={(e) =>
                  setDraft({ ...draft, foundersSlotsUsed: Number(e.target.value) })
                }
                className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Places max</label>
              <input
                type="number"
                min={1}
                value={draft.foundersSlotsTotal}
                onChange={(e) =>
                  setDraft({ ...draft, foundersSlotsTotal: Number(e.target.value) })
                }
                className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[14px]"
              />
            </div>
          </div>
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between font-mono text-[11px] text-[var(--muted)]">
              <span>Progression</span>
              <span>
                {draft.foundersSlotsUsed} / {draft.foundersSlotsTotal} places
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[var(--hover)] overflow-hidden">
              <div
                className="h-full bg-[var(--cta)] rounded-full transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round(
                      (draft.foundersSlotsUsed / Math.max(1, draft.foundersSlotsTotal)) * 100
                    )
                  )}%`,
                }}
              />
            </div>
          </div>
        </section>

        {/* Passerelles de paiement */}
        <section className="rounded-[18px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 space-y-4">
          <SectionKicker>Passerelles de paiement</SectionKicker>
          <div className="space-y-2.5">
            {(
              [
                {
                  key: 'waveEnabled',
                  label: 'Wave Mobile Money (FCFA)',
                  desc: 'Sénégal, Côte d’Ivoire · aucun frais caché.',
                },
                {
                  key: 'orangeMoneyEnabled',
                  label: 'Orange Money (FCFA)',
                  desc: 'Afrique de l’Ouest · paiement mobile direct.',
                },
                {
                  key: 'stripeEnabled',
                  label: 'Stripe — Carte bancaire (EUR)',
                  desc: 'Diaspora France, Belgique et international.',
                },
              ] as const
            ).map((gw) => (
              <label
                key={gw.key}
                className="flex items-start justify-between gap-3 rounded-[12px] border border-[var(--hair)] bg-[var(--page)] p-3.5 cursor-pointer"
              >
                <div>
                  <div className="text-[13.5px] font-semibold text-[var(--ink)]">{gw.label}</div>
                  <div className="text-[12px] text-[var(--muted)]">{gw.desc}</div>
                </div>
                <input
                  type="checkbox"
                  checked={draft[gw.key]}
                  onChange={(e) => setDraft({ ...draft, [gw.key]: e.target.checked })}
                  className="h-5 w-5 mt-0.5 accent-[var(--cta)] shrink-0"
                />
              </label>
            ))}
          </div>
        </section>

        {/* Gouvernance IA & Accès public */}
        <section className="rounded-[18px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 space-y-4">
          <SectionKicker>Gouvernance IA &amp; maintenance</SectionKicker>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium mb-1">Moteur par défaut</label>
              <select
                value={draft.defaultEngine}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    defaultEngine: e.target.value as 'IA' | 'REPLI DÉTERMINISTE',
                  })
                }
                className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[12.5px]"
              >
                <option value="IA">IA (mention explicite)</option>
                <option value="REPLI DÉTERMINISTE">Repli déterministe</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Plafond IA / mois (€)</label>
              <input
                type="number"
                min={0}
                value={draft.monthlyAiBudgetEur}
                onChange={(e) =>
                  setDraft({ ...draft, monthlyAiBudgetEur: Number(e.target.value) })
                }
                className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[14px]"
              />
            </div>
          </div>

          <div className="rounded-[10px] border border-[#156436]/25 bg-[#E2F1E8]/60 px-3.5 py-2.5 flex items-center gap-2 text-[12.5px] text-[#156436]">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Validation humaine obligatoire avant publication (règle produit verrouillée).</span>
          </div>

          <div className="space-y-2.5 pt-1">
            <label className="flex items-center justify-between gap-3 text-[13.5px] cursor-pointer">
              <span>Autoriser les nouvelles inscriptions publiques</span>
              <input
                type="checkbox"
                checked={draft.publicSignupsEnabled}
                onChange={(e) =>
                  setDraft({ ...draft, publicSignupsEnabled: e.target.checked })
                }
                className="h-5 w-5 accent-[var(--cta)]"
              />
            </label>
            <label className="flex items-center justify-between gap-3 text-[13.5px] cursor-pointer">
              <span className={draft.maintenanceMode ? 'text-[var(--danger)] font-semibold' : ''}>
                Mode maintenance global
              </span>
              <input
                type="checkbox"
                checked={draft.maintenanceMode}
                onChange={(e) =>
                  setDraft({ ...draft, maintenanceMode: e.target.checked })
                }
                className="h-5 w-5 accent-[var(--danger)]"
              />
            </label>
            {draft.maintenanceMode && (
              <textarea
                rows={2}
                value={draft.maintenanceMessage}
                onChange={(e) => setDraft({ ...draft, maintenanceMessage: e.target.value })}
                className="w-full rounded-[10px] border border-[var(--danger)]/50 bg-[var(--page)] p-3 text-[13px]"
                placeholder="Message affiché aux visiteurs pendant la maintenance…"
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
