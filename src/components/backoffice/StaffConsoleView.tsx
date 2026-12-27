import { useState } from 'react';
import { RefreshCw, Check } from 'lucide-react';
import { StaffIncident, ViewDataState } from '../../types';
import {
  STAFF_AI_COSTS,
  STAFF_FUNNEL_BY_VERTICAL,
  STAFF_PUBLICATIONS_BY_CHANNEL,
} from '../../data/crealuxData';
import { Button, EmptyBlock, ErrorBlock, SectionKicker } from '../ui/Primitives';

interface StaffConsoleViewProps {
  incidents: StaffIncident[];
  viewState: ViewDataState;
  onRetry: () => void;
  onResolveIncident: (id: string) => void;
  onToast: (msg: string) => void;
}

export function StaffConsoleView({
  incidents,
  viewState,
  onRetry,
  onResolveIncident,
  onToast,
}: StaffConsoleViewProps) {
  const [retryingChannel, setRetryingChannel] = useState<string | null>(null);

  if (viewState === 'error') return <ErrorBlock onRetry={onRetry} />;
  if (viewState === 'empty') {
    return (
      <EmptyBlock
        title="Aucun incident ni activité à modérer"
        message="Les métriques de funnel, publications par canal et coûts IA s’afficheront ici dès la réception des événements."
      />
    );
  }

  const handleRetryChannel = (channel: string) => {
    setRetryingChannel(channel);
    window.setTimeout(() => {
      setRetryingChannel(null);
      onToast(`File de relance exécutée pour ${channel}.`);
    }, 600);
  };

  const openIncidents = incidents.filter((i) => i.status !== 'resolu');

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <SectionKicker>Opérations & qualité</SectionKicker>
          <h1 className="cx-h2 mt-1">Console staff</h1>
        </div>
        <span className="font-mono text-[12px] text-[var(--muted)]">
          46 organisations actives · {openIncidents.length} incident(s) ouvert(s)
        </span>
      </div>

      {/* 1. Funnel d'activation par vertical */}
      <section className="space-y-3">
        <SectionKicker>Funnel d’activation par vertical</SectionKicker>
        <div className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[540px]">
            <thead className="bg-[var(--surface-soft)]">
              <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase text-[var(--muted)]">
                <th className="py-3 px-4 font-semibold">Secteur</th>
                <th className="py-3 px-4 font-semibold text-right">Organisations</th>
                <th className="py-3 px-4 font-semibold text-right">Kit finalisé</th>
                <th className="py-3 px-4 font-semibold text-right">1re validation</th>
                <th className="py-3 px-4 font-semibold text-right">1re publication</th>
              </tr>
            </thead>
            <tbody>
              {STAFF_FUNNEL_BY_VERTICAL.map((row) => (
                <tr
                  key={row.vertical}
                  className="border-b border-[var(--hair)] last:border-b-0 h-[48px] hover:bg-[var(--surface-soft)]/70"
                >
                  <td className="px-4 font-mono text-[12px] font-semibold text-[var(--ink)]">
                    {row.vertical}
                  </td>
                  <td className="px-4 text-right cx-mono-data text-[13px]">{row.orgs}</td>
                  <td className="px-4 text-right cx-mono-data text-[13px]">{row.kitPct} %</td>
                  <td className="px-4 text-right cx-mono-data text-[13px]">{row.validPct} %</td>
                  <td className="px-4 text-right cx-mono-data text-[13px] font-semibold text-[var(--live-text)]">
                    {row.pubPct} %
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Publications par canal */}
      <section className="space-y-3">
        <SectionKicker>Publications par canal & retry</SectionKicker>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STAFF_PUBLICATIONS_BY_CHANNEL.map((ch) => (
            <div
              key={ch.channel}
              className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[16px] font-semibold">{ch.channel}</div>
                  <div className="font-mono text-[11px] text-[var(--muted)] mt-0.5">
                    {ch.connecteur}
                  </div>
                </div>
                {ch.echecs > 0 && (
                  <span className="font-mono text-[11px] text-[var(--danger)]">
                    {ch.echecs} échec(s)
                  </span>
                )}
              </div>

              <dl className="grid grid-cols-3 gap-2 pt-3 border-t border-[var(--hair)] font-mono">
                <div>
                  <dt className="text-[10px] uppercase text-[var(--muted)]">Publiés</dt>
                  <dd className="cx-mono-data text-[18px] font-medium mt-0.5">{ch.publies}</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase text-[var(--muted)]">Prog.</dt>
                  <dd className="cx-mono-data text-[18px] font-medium mt-0.5">{ch.programmes}</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase text-[var(--muted)]">Échecs</dt>
                  <dd className="cx-mono-data text-[18px] font-medium mt-0.5 text-[var(--danger)]">
                    {ch.echecs}
                  </dd>
                </div>
              </dl>

              {ch.echecs > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  fullWidth
                  disabled={retryingChannel === ch.channel}
                  onClick={() => handleRetryChannel(ch.channel)}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {retryingChannel === ch.channel ? 'Relance…' : 'Relancer les échecs'}
                </Button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 3. Coûts IA par vertical */}
      <section className="space-y-3">
        <SectionKicker>Coûts IA & taux de repli déterministe</SectionKicker>
        <div className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase text-[var(--muted)]">
                <th className="py-3 px-4 font-medium">Secteur</th>
                <th className="py-3 px-4 font-medium">Tâche</th>
                <th className="py-3 px-4 font-medium">Modèle / mode</th>
                <th className="py-3 px-4 font-medium text-right">Coût moyen</th>
                <th className="py-3 px-4 font-medium text-right">Latence</th>
                <th className="py-3 px-4 font-medium text-right">Repli</th>
              </tr>
            </thead>
            <tbody>
              {STAFF_AI_COSTS.map((c) => (
                <tr key={`${c.vertical}-${c.task}`} className="border-b border-[var(--hair)] last:border-b-0 h-[48px]">
                  <td className="px-4 font-mono text-[12px]">{c.vertical}</td>
                  <td className="px-4 text-[13px]">{c.task}</td>
                  <td className="px-4 font-mono text-[12px] text-[var(--muted)]">{c.model}</td>
                  <td className="px-4 text-right cx-mono-data text-[12px]">{c.avgCost}</td>
                  <td className="px-4 text-right cx-mono-data text-[12px]">{c.latency}</td>
                  <td className="px-4 text-right cx-mono-data text-[12px] text-[var(--flag)]">
                    {c.fallbackRate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Incidents ouverts */}
      <section className="space-y-3">
        <SectionKicker>Incidents ouverts & file de modération</SectionKicker>
        <div className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] divide-y divide-[var(--hair)]">
          {incidents.map((inc) => (
            <div
              key={inc.id}
              className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase">
                  <span className="text-[var(--ink)]">{inc.id}</span>
                  <span
                    className={
                      inc.severity === 'haute'
                        ? 'text-[var(--danger)]'
                        : inc.severity === 'moyenne'
                        ? 'text-[var(--flag)]'
                        : 'text-[var(--muted)]'
                    }
                  >
                    SÉVÉRITÉ {inc.severity}
                  </span>
                  <span className="text-[var(--muted)]">
                    · {inc.channel} · {inc.orgName} · {inc.openedAt}
                  </span>
                </div>
                <div className="text-[15px] font-medium">{inc.summary}</div>
                <div className="text-[13px] text-[var(--muted)]">{inc.detail}</div>
              </div>
              <div className="shrink-0">
                {inc.status === 'resolu' ? (
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase text-[var(--live-text)]">
                    <Check className="h-3.5 w-3.5" />
                    Résolu
                  </span>
                ) : (
                  <Button variant="ghost" size="sm" onClick={() => onResolveIncident(inc.id)}>
                    Marquer résolu
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
