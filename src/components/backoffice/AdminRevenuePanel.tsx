import { useState } from 'react';
import {
  ArrowUpRight,
  Download,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { AdminClientOrg, PlanItem, RevenueMonthPoint } from '../../types';
import { VERTICALS } from '../../data/crealuxData';
import { Button, PricePair, SectionKicker } from '../ui/Primitives';

interface AdminRevenuePanelProps {
  clients: AdminClientOrg[];
  plans: PlanItem[];
  onToast: (msg: string, tone?: 'neutral' | 'live' | 'danger') => void;
}

const REVENUE_HISTORY: RevenueMonthPoint[] = [
  { month: 'Juil', revenueEur: 1240, revenueFcfa: 813400, signups: 6, churned: 0 },
  { month: 'Août', revenueEur: 1580, revenueFcfa: 1036400, signups: 8, churned: 1 },
  { month: 'Sept', revenueEur: 1920, revenueFcfa: 1259400, signups: 9, churned: 1 },
  { month: 'Oct', revenueEur: 2310, revenueFcfa: 1515300, signups: 11, churned: 1 },
  { month: 'Nov', revenueEur: 2790, revenueFcfa: 1830100, signups: 12, churned: 1 },
  { month: 'Déc', revenueEur: 3290, revenueFcfa: 2158100, signups: 14, churned: 1 },
];

const PAYMENT_SPLIT = [
  { label: 'Wave Mobile Money', share: 48, amountEur: 1579, amountFcfa: 1035800, color: '#1B7A43' },
  { label: 'Orange Money', share: 27, amountEur: 888, amountFcfa: 582500, color: '#C8430F' },
  { label: 'Stripe (Carte EUR)', share: 25, amountEur: 823, amountFcfa: 539800, color: '#4A2341' },
];

export function AdminRevenuePanel({ clients, plans, onToast }: AdminRevenuePanelProps) {
  const [chartMetric, setChartMetric] = useState<'revenue' | 'signups'>('revenue');

  const latest = REVENUE_HISTORY[REVENUE_HISTORY.length - 1];
  const prev = REVENUE_HISTORY[REVENUE_HISTORY.length - 2];
  const mrrGrowthPct = Math.round(((latest.revenueEur - prev.revenueEur) / prev.revenueEur) * 100);
  const arrEur = latest.revenueEur * 12;
  const arrFcfa = latest.revenueFcfa * 12;

  const activeClients = clients.filter((c) => c.status === 'actif').length;
  const onboardingClients = clients.filter((c) => c.status === 'onboarding').length;
  const churnRate = ((latest.churned / Math.max(1, 31)) * 100).toFixed(1).replace('.', ',');

  const maxVal = Math.max(
    ...REVENUE_HISTORY.map((pt) => (chartMetric === 'revenue' ? pt.revenueEur : pt.signups))
  );

  // Dynamic revenue estimate by vertical from the live client list + current plan prices
  const verticalStats = (['beaute', 'mode', 'associations', 'commerces'] as const).map((vid) => {
    const orgs = clients.filter((c) => c.vertical === vid);
    const revEur = orgs.reduce((acc, org) => {
      const p = plans.find((pl) => pl.vertical === vid && pl.pack === org.pack);
      return acc + (p?.priceEur || 39);
    }, 0);
    const revFcfa = orgs.reduce((acc, org) => {
      const p = plans.find((pl) => pl.vertical === vid && pl.pack === org.pack);
      return acc + (p?.priceFcfa || 25600);
    }, 0);
    return { id: vid, label: VERTICALS[vid].label, count: orgs.length, revEur, revFcfa };
  });
  const totalVerticalRev = Math.max(
    1,
    verticalStats.reduce((sum, s) => sum + s.revEur, 0)
  );

  const handleExportCsv = () => {
    const header = 'Mois,CA_EUR,CA_FCFA,Inscriptions,Resiliations\n';
    const rows = REVENUE_HISTORY.map(
      (r) => `${r.month},${r.revenueEur},${r.revenueFcfa},${r.signups},${r.churned}`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'crealux-revenus-saas-2026.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast('Export CSV des revenus et inscriptions téléchargé.', 'live');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <SectionKicker>Pilotage financier · Données illustratives</SectionKicker>
          <p className="text-[13.5px] text-[var(--muted)] mt-0.5">
            Suivi mensuel du MRR, des inscriptions, des encaissements multi-devises et du churn.
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={handleExportCsv}>
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </Button>
      </div>

      {/* 4 Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Highlight Dark-Plum MRR Card */}
        <div
          className="rounded-[18px] p-5 text-[#FBF5EE] border border-[var(--cta)]/40 flex flex-col justify-between gap-4 shadow-md"
          style={{
            background:
              'radial-gradient(circle at 88% 12%, rgba(255,106,43,0.24), transparent 45%), linear-gradient(160deg, #2D1728 0%, #241712 100%)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#FFBE94]">
              MRR mensuel
            </span>
            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#25D366]/20 border border-[#25D366]/40 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#8DF0B2]">
              <ArrowUpRight className="h-3 w-3" />+{mrrGrowthPct} %
            </span>
          </div>
          <PricePair
            eur={latest.revenueEur}
            fcfa={latest.revenueFcfa}
            stacked
            size="lg"
            inverted
            suffix=""
          />
          <div className="font-mono text-[10.5px] text-[#FBF5EE]/65">
            Vs {prev.revenueEur.toLocaleString('fr-FR')} € en {prev.month}
          </div>
        </div>

        {/* ARR */}
        <div className="rounded-[18px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--muted)]">
              ARR projeté
            </span>
            <Wallet className="h-4 w-4 text-[var(--cta)]" />
          </div>
          <PricePair eur={arrEur} fcfa={arrFcfa} stacked size="md" suffix="/an" />
          <div className="font-mono text-[10.5px] text-[var(--muted)]">
            Base MRR × 12 mois glissants
          </div>
        </div>

        {/* Inscriptions */}
        <div className="rounded-[18px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--muted)]">
              Inscriptions (30 j)
            </span>
            <UserPlus className="h-4 w-4 text-[#156436]" />
          </div>
          <div>
            <div className="cx-mono-data text-[28px] font-bold text-[var(--ink)]">
              +{latest.signups}
            </div>
            <div className="text-[12.5px] text-[var(--muted)] mt-0.5">
              {activeClients} actifs · {onboardingClients} en onboarding
            </div>
          </div>
          <div className="font-mono text-[10.5px] text-[#156436]">
            Activation kit : 78 % sur 7 jours
          </div>
        </div>

        {/* Churn / Rétention */}
        <div className="rounded-[18px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--muted)]">
              Attrition (Churn)
            </span>
            <Users className="h-4 w-4 text-[var(--ink)]" />
          </div>
          <div>
            <div className="cx-mono-data text-[28px] font-bold text-[var(--ink)]">
              {churnRate} %
            </div>
            <div className="text-[12.5px] text-[var(--muted)] mt-0.5">
              {latest.churned} résiliation enregistrée ({latest.month})
            </div>
          </div>
          <div className="font-mono text-[10.5px] text-[var(--muted)]">
            Objectif SaaS : &lt; 5,0 % / mois
          </div>
        </div>
      </div>

      {/* Interactive Monthly Chart + Payment Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-[18px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[var(--cta)]" />
              <h2 className="text-[16px] font-semibold">
                {chartMetric === 'revenue'
                  ? 'Évolution du chiffre d’affaires (6 mois)'
                  : 'Nouvelles inscriptions (6 mois)'}
              </h2>
            </div>
            <div className="inline-flex rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] p-0.5">
              <button
                type="button"
                onClick={() => setChartMetric('revenue')}
                className={`h-[30px] px-3 rounded-[6px] text-[12px] font-medium cursor-pointer ${
                  chartMetric === 'revenue'
                    ? 'bg-[var(--ink)] text-[var(--page)]'
                    : 'text-[var(--muted)]'
                }`}
              >
                CA (€)
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('signups')}
                className={`h-[30px] px-3 rounded-[6px] text-[12px] font-medium cursor-pointer ${
                  chartMetric === 'signups'
                    ? 'bg-[var(--ink)] text-[var(--page)]'
                    : 'text-[var(--muted)]'
                }`}
              >
                Inscriptions
              </button>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-2 sm:gap-3 items-end h-[210px] pt-6 border-b border-[var(--hair)] pb-2">
            {REVENUE_HISTORY.map((pt, idx) => {
              const value = chartMetric === 'revenue' ? pt.revenueEur : pt.signups;
              const pct = Math.max(12, Math.round((value / Math.max(1, maxVal)) * 100));
              const isLatest = idx === REVENUE_HISTORY.length - 1;
              return (
                <div key={pt.month} className="h-full flex flex-col items-center justify-end gap-1.5">
                  <span className="cx-mono-data text-[11px] font-semibold text-[var(--ink)]">
                    {chartMetric === 'revenue' ? `${value.toLocaleString('fr-FR')}€` : `+${value}`}
                  </span>
                  <div
                    className={`w-full max-w-[54px] rounded-t-[10px] transition-all ${
                      isLatest ? 'bg-[var(--cta)]' : 'bg-[#2D1728]/75 hover:bg-[#2D1728]'
                    }`}
                    style={{ height: `${pct}%` }}
                    title={`${pt.month} : ${pt.revenueEur} € (${pt.revenueFcfa.toLocaleString('fr-FR')} FCFA) · +${pt.signups} inscrits`}
                  />
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-6 gap-2 text-center font-mono text-[11px] uppercase text-[var(--muted)]">
            {REVENUE_HISTORY.map((pt) => (
              <span key={pt.month}>{pt.month}</span>
            ))}
          </div>
        </div>

        {/* Payment Split */}
        <div className="lg:col-span-5 rounded-[18px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 space-y-5">
          <div>
            <SectionKicker>Encaissements par moyen</SectionKicker>
            <h2 className="text-[16px] font-semibold mt-1">Répartition Wave, OM &amp; Stripe</h2>
          </div>

          <div className="space-y-4">
            {PAYMENT_SPLIT.map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[13px]">
                  <span className="font-medium text-[var(--ink)]">{item.label}</span>
                  <span className="cx-mono-data font-semibold">{item.share} %</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[var(--hover)] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${item.share}%`, backgroundColor: item.color }}
                  />
                </div>
                <div className="font-mono text-[11px] text-[var(--muted)]">
                  {item.amountEur.toLocaleString('fr-FR')} € ·{' '}
                  {item.amountFcfa.toLocaleString('fr-FR')} FCFA
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[var(--hair)] space-y-2.5">
            <SectionKicker>MRR portefeuille démo par secteur</SectionKicker>
            {verticalStats.map((st) => (
              <div key={st.id} className="flex items-center justify-between gap-2 text-[12.5px]">
                <span className="text-[var(--ink)] font-medium">
                  {st.label}{' '}
                  <span className="font-mono text-[10.5px] text-[var(--muted)]">
                    ({st.count} org.)
                  </span>
                </span>
                <span className="cx-mono-data text-[var(--muted)]">
                  {st.revEur} € ({Math.round((st.revEur / totalVerticalRev) * 100)} %)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
