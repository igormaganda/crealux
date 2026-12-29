import { useState } from 'react';
import { Search, Edit3 } from 'lucide-react';
import {
  AdminClientOrg,
  AuditEntry,
  CampaignItem,
  ChannelId,
  PlanItem,
  PlanningEvent,
  SocialConnector,
  VerticalId,
  ViewDataState,
} from '../../types';
import {
  ADMIN_CLIENTS,
  RBAC_USERS,
  TIMEZONE_LABELS,
  VERTICALS,
} from '../../data/crealuxData';
import {
  Button,
  EmptyBlock,
  ErrorBlock,
  Modal,
  PricePair,
  SectionKicker,
} from '../ui/Primitives';
import { BackofficeCampaignsPanel } from './BackofficeCampaignsPanel';

interface AdminViewProps {
  plans: PlanItem[];
  audit: AuditEntry[];
  campaigns: CampaignItem[];
  connectors: SocialConnector[];
  viewState: ViewDataState;
  onRetry: () => void;
  onUpdatePlan: (id: string, eur: number, fcfa: number, quota: number) => void;
  onAddCampaign: (item: CampaignItem) => void;
  onUpdateCampaign: (id: string, patch: Partial<CampaignItem>) => void;
  onUpdateConnector: (channel: ChannelId, patch: Partial<SocialConnector>) => void;
  onPushToPlanning: (ev: PlanningEvent) => void;
  onToast: (msg: string, tone?: 'neutral' | 'live' | 'danger') => void;
}

type AdminTab = 'clients' | 'campagnes' | 'plans' | 'presets' | 'calendrier' | 'rbac';

export function AdminView({
  plans,
  audit,
  campaigns,
  connectors,
  viewState,
  onRetry,
  onUpdatePlan,
  onAddCampaign,
  onUpdateCampaign,
  onUpdateConnector,
  onPushToPlanning,
  onToast,
}: AdminViewProps) {
  const [tab, setTab] = useState<AdminTab>('campagnes');
  const [search, setSearch] = useState('');
  const [verticalFilter, setVerticalFilter] = useState<'all' | VerticalId>('all');
  const [selectedOrg, setSelectedOrg] = useState<AdminClientOrg | null>(null);

  const [editingPlan, setEditingPlan] = useState<PlanItem | null>(null);
  const [draftEur, setDraftEur] = useState(0);
  const [draftFcfa, setDraftFcfa] = useState(0);
  const [draftQuota, setDraftQuota] = useState(0);

  if (viewState === 'error') return <ErrorBlock onRetry={onRetry} />;
  if (viewState === 'empty') {
    return (
      <EmptyBlock
        title="Aucune donnée administrative disponible"
        message="Les fiches organisations, tarifs versionnés et entrées d’audit apparaîtront ici."
      />
    );
  }

  const filteredClients = ADMIN_CLIENTS.filter((c) => {
    const matchVertical = verticalFilter === 'all' || c.vertical === verticalFilter;
    const matchQuery =
      !search.trim() ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.city.toLowerCase().includes(search.toLowerCase());
    return matchVertical && matchQuery;
  });

  const filteredAudit = audit.filter(
    (a) =>
      !search.trim() ||
      a.action.toLowerCase().includes(search.toLowerCase()) ||
      a.detail.toLowerCase().includes(search.toLowerCase()) ||
      a.actor.toLowerCase().includes(search.toLowerCase())
  );

  const startEditPlan = (plan: PlanItem) => {
    setEditingPlan(plan);
    setDraftEur(plan.priceEur);
    setDraftFcfa(plan.priceFcfa);
    setDraftQuota(plan.postsPerMonth);
  };

  const confirmEditPlan = () => {
    if (!editingPlan) return;
    onUpdatePlan(editingPlan.id, draftEur, draftFcfa, draftQuota);
    onToast(
      `Registre mis à jour (${VERTICALS[editingPlan.vertical].label} · ${editingPlan.name} v${
        editingPlan.version + 1
      }).`
    );
    setEditingPlan(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <SectionKicker>Gouvernance plateforme</SectionKicker>
          <h1 className="cx-h2 mt-1">Administration</h1>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="h-4 w-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrer client, ville, audit…"
            className="h-[40px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--panel)] pl-9 pr-3 text-[13px]"
          />
        </div>
      </div>

      {/* Section tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[var(--hair)] pb-3">
        {(
          [
            ['campagnes', `Campagnes (${campaigns.length})`],
            ['clients', 'Clients'],
            ['plans', '12 Plans (versionnés)'],
            ['presets', 'Presets'],
            ['calendrier', 'Calendrier sourcé'],
            ['rbac', 'RBAC & audit'],
          ] as [AdminTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`h-[36px] px-4 rounded-full border text-[13px] whitespace-nowrap cursor-pointer shrink-0 ${
              tab === id
                ? 'border-[var(--live)] bg-[var(--panel)] text-[var(--ink)] font-medium'
                : 'border-[var(--hair-strong)] text-[var(--muted)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'campagnes' && (
        <BackofficeCampaignsPanel
          campaigns={campaigns}
          connectors={connectors}
          onAddCampaign={onAddCampaign}
          onUpdateCampaign={onUpdateCampaign}
          onUpdateConnector={onUpdateConnector}
          onPushToPlanning={onPushToPlanning}
          onToast={onToast}
        />
      )}

      {tab === 'clients' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['all', 'beaute', 'mode', 'associations', 'commerces'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVerticalFilter(v)}
                className={`h-[32px] px-3 rounded-[8px] border font-mono text-[11px] uppercase cursor-pointer ${
                  verticalFilter === v
                    ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--page)]'
                    : 'border-[var(--hair-strong)] text-[var(--muted)]'
                }`}
              >
                {v === 'all' ? 'Tous' : VERTICALS[v].label}
              </button>
            ))}
          </div>

          <div className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase text-[var(--muted)]">
                  <th className="py-3 px-4 font-medium">Organisation</th>
                  <th className="py-3 px-4 font-medium">Secteur</th>
                  <th className="py-3 px-4 font-medium">Pack</th>
                  <th className="py-3 px-4 font-medium">Ville / Pays</th>
                  <th className="py-3 px-4 font-medium text-right">Quota</th>
                  <th className="py-3 px-4 font-medium text-right">Statut</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((org) => (
                  <tr
                    key={org.id}
                    onClick={() => setSelectedOrg(org)}
                    className="border-b border-[var(--hair)] last:border-b-0 h-[50px] hover:bg-[var(--hover)] cursor-pointer"
                  >
                    <td className="px-4">
                      <div className="text-[14px] font-medium">{org.name}</div>
                      <div className="font-mono text-[10px] text-[var(--muted)]">{org.id}</div>
                    </td>
                    <td className="px-4 font-mono text-[11px] uppercase text-[var(--muted)]">
                      {VERTICALS[org.vertical].label}
                    </td>
                    <td className="px-4 text-[13px] capitalize">{org.pack}</td>
                    <td className="px-4 text-[13px] text-[var(--muted)]">
                      {org.city}, {org.country}
                    </td>
                    <td className="px-4 text-right cx-mono-data text-[12px]">
                      {org.quotaUsed} / {org.quotaTotal}
                    </td>
                    <td className="px-4 text-right font-mono text-[11px] uppercase">
                      <span
                        className={
                          org.status === 'actif'
                            ? 'text-[var(--live-text)]'
                            : org.status === 'onboarding'
                            ? 'text-[var(--flag)]'
                            : 'text-[var(--danger)]'
                        }
                      >
                        {org.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'plans' && (
        <div className="space-y-3">
          <div className="font-mono text-[12px] text-[var(--muted)]">
            Règle stricte : toute modification crée une nouvelle version et met à jour le registre public.
          </div>
          <div className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase text-[var(--muted)]">
                  <th className="py-3 px-4 font-medium">Secteur</th>
                  <th className="py-3 px-4 font-medium">Pack</th>
                  <th className="py-3 px-4 font-medium">Prix € / FCFA</th>
                  <th className="py-3 px-4 font-medium text-right">Posts/mois</th>
                  <th className="py-3 px-4 font-medium text-right">Version</th>
                  <th className="py-3 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((p) => (
                  <tr key={p.id} className="border-b border-[var(--hair)] last:border-b-0 h-[50px]">
                    <td className="px-4 font-mono text-[11px] uppercase text-[var(--muted)]">
                      {VERTICALS[p.vertical].label}
                    </td>
                    <td className="px-4 text-[14px] font-medium">{p.name}</td>
                    <td className="px-4">
                      <PricePair eur={p.priceEur} fcfa={p.priceFcfa} size="sm" suffix="" />
                    </td>
                    <td className="px-4 text-right cx-mono-data text-[13px]">{p.postsPerMonth}</td>
                    <td className="px-4 text-right cx-mono-data text-[12px] text-[var(--muted)]">
                      v{p.version} · {p.updatedAt}
                    </td>
                    <td className="px-4 text-right">
                      <Button variant="ghost" size="sm" onClick={() => startEditPlan(p)}>
                        <Edit3 className="h-3.5 w-3.5" />
                        Éditer
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'presets' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {(['beaute', 'mode', 'associations', 'commerces'] as VerticalId[]).map((vid) => {
            const v = VERTICALS[vid];
            return (
              <div
                key={vid}
                className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] p-4 space-y-3"
              >
                <div className="font-mono text-[11px] uppercase text-[var(--live-text)]">
                  {v.monoLabel}
                </div>
                <div className="aspect-square rounded-[8px] border border-[var(--hair)] p-4 flex flex-col justify-between bg-gradient-to-br from-[#F5EFE7] to-[#E5D4BD] text-[#111113]">
                  <span className="font-mono text-[10px] uppercase">Preset 1:1 · Neutral</span>
                  <span className="text-[15px] font-semibold leading-snug">
                    {v.workflowTabs[0].title}
                  </span>
                </div>
                <div className="text-[12px] text-[var(--muted)]">
                  {v.workflowTabs.length} templates · {v.marronniers.length} marronniers
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'calendrier' && (
        <div className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase text-[var(--muted)]">
                <th className="py-3 px-4 font-medium">Date</th>
                <th className="py-3 px-4 font-medium">Événement</th>
                <th className="py-3 px-4 font-medium">Source vérifiée</th>
                <th className="py-3 px-4 font-medium">Pays</th>
                <th className="py-3 px-4 font-medium text-right">Confiance</th>
              </tr>
            </thead>
            <tbody>
              {VERTICALS.beaute.marronniers.map((m) => (
                <tr key={`${m.date}-${m.title}`} className="border-b border-[var(--hair)] last:border-b-0 h-[48px]">
                  <td className="px-4 cx-mono-data text-[12px]">{m.date}</td>
                  <td className="px-4 text-[13px] font-medium">{m.title}</td>
                  <td className="px-4 font-mono text-[11px] uppercase text-[var(--muted)]">
                    {m.source}
                  </td>
                  <td className="px-4 font-mono text-[11px]">{m.country}</td>
                  <td className="px-4 text-right font-mono text-[11px] text-[var(--live-text)]">
                    VALIDÉ 2027
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'rbac' && (
        <div className="space-y-6">
          <div className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase text-[var(--muted)]">
                  <th className="py-3 px-4 font-medium">Utilisateur</th>
                  <th className="py-3 px-4 font-medium">Email</th>
                  <th className="py-3 px-4 font-medium">Rôle</th>
                  <th className="py-3 px-4 font-medium">Périmètre</th>
                  <th className="py-3 px-4 font-medium text-right">Dernière connexion</th>
                </tr>
              </thead>
              <tbody>
                {RBAC_USERS.map((u) => (
                  <tr key={u.id} className="border-b border-[var(--hair)] last:border-b-0 h-[48px]">
                    <td className="px-4 text-[13px] font-medium">{u.name}</td>
                    <td className="px-4 font-mono text-[12px] text-[var(--muted)]">{u.email}</td>
                    <td className="px-4 font-mono text-[11px] uppercase">{u.role}</td>
                    <td className="px-4 text-[13px]">{u.scope}</td>
                    <td className="px-4 text-right cx-mono-data text-[11px] text-[var(--muted)]">
                      {u.lastLogin}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-2">
            <SectionKicker>Journal d’audit global ({filteredAudit.length})</SectionKicker>
            <div className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] divide-y divide-[var(--hair)]">
              {filteredAudit.map((entry) => (
                <div key={entry.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-[11px] text-[var(--muted)]">
                      {entry.timestamp} · {entry.id} · {entry.action}
                    </div>
                    <div className="text-[13px] text-[var(--ink)] mt-0.5">{entry.detail}</div>
                  </div>
                  <div className="font-mono text-[11px] text-[var(--muted)] shrink-0">
                    {entry.actor}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Client org detail modal */}
      <Modal
        open={Boolean(selectedOrg)}
        title={selectedOrg ? `${selectedOrg.name} (${selectedOrg.id})` : ''}
        onClose={() => setSelectedOrg(null)}
      >
        {selectedOrg && (
          <dl className="space-y-3 text-[14px]">
            <div className="flex justify-between border-b border-[var(--hair)] pb-2">
              <dt className="text-[var(--muted)]">Secteur</dt>
              <dd className="font-mono uppercase">{VERTICALS[selectedOrg.vertical].monoLabel}</dd>
            </div>
            <div className="flex justify-between border-b border-[var(--hair)] pb-2">
              <dt className="text-[var(--muted)]">Localisation & fuseau</dt>
              <dd className="font-mono text-[12px]">
                {selectedOrg.city}, {selectedOrg.country} · {TIMEZONE_LABELS[selectedOrg.timezone]}
              </dd>
            </div>
            <div className="flex justify-between border-b border-[var(--hair)] pb-2">
              <dt className="text-[var(--muted)]">Charte active</dt>
              <dd className="font-mono">v{selectedOrg.charteVersion}</dd>
            </div>
            <div className="flex justify-between border-b border-[var(--hair)] pb-2">
              <dt className="text-[var(--muted)]">Membres d’équipe</dt>
              <dd className="cx-mono-data">{selectedOrg.members}</dd>
            </div>
            <div className="flex justify-between border-b border-[var(--hair)] pb-2">
              <dt className="text-[var(--muted)]">Quota mensuel</dt>
              <dd className="cx-mono-data">
                {selectedOrg.quotaUsed} / {selectedOrg.quotaTotal}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--muted)]">Dernière validation</dt>
              <dd className="cx-mono-data">{selectedOrg.lastValidation}</dd>
            </div>
          </dl>
        )}
      </Modal>

      {/* Plan versioned edit modal with rule reminder */}
      <Modal
        open={Boolean(editingPlan)}
        title={
          editingPlan
            ? `Modifier ${VERTICALS[editingPlan.vertical].label} · ${editingPlan.name}`
            : ''
        }
        onClose={() => setEditingPlan(null)}
      >
        {editingPlan && (
          <div className="space-y-4">
            <div className="rounded-[8px] border border-[var(--flag)] p-3 text-[13px] text-[var(--ink)]">
              Rappel de règle : <strong>prix affiché = prix payé</strong>. Le registre public des 12
              formules sera immédiatement mis à jour en version v{editingPlan.version + 1}.
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[12px] font-medium mb-1">Prix (€)</label>
                <input
                  type="number"
                  value={draftEur}
                  onChange={(e) => setDraftEur(Number(e.target.value))}
                  className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">Prix (FCFA)</label>
                <input
                  type="number"
                  value={draftFcfa}
                  onChange={(e) => setDraftFcfa(Number(e.target.value))}
                  className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">Posts / mois</label>
                <input
                  type="number"
                  value={draftQuota}
                  onChange={(e) => setDraftQuota(Number(e.target.value))}
                  className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" size="md" onClick={() => setEditingPlan(null)}>
                Annuler
              </Button>
              <Button variant="primary" size="md" onClick={confirmEditPlan}>
                Publier v{editingPlan.version + 1}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
