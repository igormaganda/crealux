import { useState } from 'react';
import { AppRoute, PlanItem, VerticalId } from '../../types';
import { VERTICALS } from '../../data/crealuxData';
import { Button, PricePair, SectionKicker } from '../ui/Primitives';

interface RegistreViewProps {
  plans: PlanItem[];
  onNavigate: (route: AppRoute) => void;
}

const FILTER_OPTIONS: { id: 'all' | VerticalId; label: string }[] = [
  { id: 'all', label: 'Tous les secteurs' },
  { id: 'beaute', label: 'Beauté' },
  { id: 'mode', label: 'Mode' },
  { id: 'associations', label: 'Associations' },
  { id: 'commerces', label: 'Commerces' },
];

export function RegistreView({ plans, onNavigate }: RegistreViewProps) {
  const [filter, setFilter] = useState<'all' | VerticalId>('all');
  const filtered = filter === 'all' ? plans : plans.filter((p) => p.vertical === filter);

  return (
    <div className="bg-[var(--page)] text-[var(--ink)]">
      <section className="border-b border-[var(--hair)]">
        <div className="cx-container py-14 sm:py-16">
          <SectionKicker>Registre public des tarifs · v3</SectionKicker>
          <h1 className="cx-hero-title mt-3">
            Douze formules.
            <br />
            Prix affiché = prix payé.
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] text-[var(--muted)] leading-relaxed">
            Les quatre secteurs et leurs trois formules sont listés côte à côte en € et FCFA.
            Toute mise à jour tarifaire depuis le backoffice est versionnée et immédiatement reflétée ici.
          </p>

          <div className="mt-6 rounded-[10px] border border-[var(--hair-strong)] bg-[var(--panel)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-[14px] text-[var(--ink)]">
              <span className="font-mono text-[12px] uppercase text-[var(--live-text)] mr-2">
                Fondateurs
              </span>
              −30 % pendant 6 mois sur les 20 premières inscriptions actives.
            </div>
            <span className="cx-mono-data text-[13px] text-[var(--muted)] shrink-0">
              13 / 20 places attribuées
            </span>
          </div>
        </div>
      </section>

      <section className="cx-container py-10 sm:py-14">
        <div className="flex flex-wrap gap-2 mb-6">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilter(opt.id)}
              className={`h-[38px] px-4 rounded-full border text-[13px] whitespace-nowrap cursor-pointer ${
                filter === opt.id
                  ? 'border-[var(--live)] bg-[var(--hover)] text-[var(--ink)] font-medium'
                  : 'border-[var(--hair-strong)] text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Desktop hairline table */}
        <div className="hidden md:block rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--muted)]">
                <th className="py-3.5 px-4 font-medium">Secteur</th>
                <th className="py-3.5 px-4 font-medium">Formule</th>
                <th className="py-3.5 px-4 font-medium">Prix € / FCFA</th>
                <th className="py-3.5 px-4 font-medium text-right">Posts/mois</th>
                <th className="py-3.5 px-4 font-medium text-right">Marronniers</th>
                <th className="py-3.5 px-4 font-medium text-right">Réseaux</th>
                <th className="py-3.5 px-4 font-medium text-right">Version</th>
                <th className="py-3.5 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((plan) => (
                <tr
                  key={plan.id}
                  className="border-b border-[var(--hair)] last:border-b-0 h-[56px] hover:bg-[var(--hover)]"
                >
                  <td className="px-4 font-mono text-[12px] uppercase text-[var(--muted)]">
                    {VERTICALS[plan.vertical].label}
                  </td>
                  <td className="px-4">
                    <span className="text-[14px] font-medium text-[var(--ink)]">{plan.name}</span>
                    {plan.popular && (
                      <span className="ml-2 font-mono text-[10px] uppercase text-[var(--live-text)]">
                        POPULAIRE
                      </span>
                    )}
                  </td>
                  <td className="px-4">
                    <PricePair eur={plan.priceEur} fcfa={plan.priceFcfa} size="sm" suffix="" />
                  </td>
                  <td className="px-4 text-right cx-mono-data text-[13px]">{plan.postsPerMonth}</td>
                  <td className="px-4 text-right cx-mono-data text-[13px]">
                    {plan.marronniersIncluded}
                  </td>
                  <td className="px-4 text-right cx-mono-data text-[13px]">{plan.channels}</td>
                  <td className="px-4 text-right cx-mono-data text-[12px] text-[var(--muted)]">
                    v{plan.version}
                  </td>
                  <td className="px-4 text-right">
                    <Button
                      variant={plan.popular ? 'primary' : 'ghost'}
                      size="sm"
                      onClick={() =>
                        onNavigate({
                          zone: 'front',
                          page: 'checkout',
                          vertical: plan.vertical,
                          pack: plan.pack,
                        })
                      }
                    >
                      Choisir
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile grouped cards (zero horizontal page scroll) */}
        <div className="md:hidden space-y-3">
          {filtered.map((plan) => (
            <div
              key={plan.id}
              className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-[11px] uppercase text-[var(--muted)]">
                    {VERTICALS[plan.vertical].monoLabel} · v{plan.version}
                  </div>
                  <div className="text-[16px] font-semibold text-[var(--ink)] mt-0.5">
                    {plan.name}{' '}
                    {plan.popular && (
                      <span className="font-mono text-[10px] uppercase text-[var(--live-text)] ml-1">
                        POPULAIRE
                      </span>
                    )}
                  </div>
                </div>
                <PricePair eur={plan.priceEur} fcfa={plan.priceFcfa} stacked size="sm" suffix="" />
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[12px] text-[var(--muted)] border-t border-[var(--hair)] pt-3">
                <span>{plan.postsPerMonth} posts/mois</span>
                <span>{plan.marronniersIncluded} marronniers</span>
                <span>{plan.channels} réseaux</span>
              </div>
              <Button
                variant={plan.popular ? 'primary' : 'ghost'}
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
                Souscrire — {plan.name}
              </Button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
