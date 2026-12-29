import { useEffect, useState } from 'react';
import {
  Calendar,
  Edit3,
  Globe,
  Layers,
  Megaphone,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Tag,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import {
  AdminClientOrg,
  AuditEntry,
  CampaignItem,
  ChannelId,
  PackId,
  PlanItem,
  PlanningEvent,
  PlatformConfig,
  PromoCodeItem,
  SeoPageConfig,
  SocialConnector,
  TimezoneId,
  VerticalId,
  ViewDataState,
} from '../../types';
import {
  ADMIN_CLIENTS,
  IMAGES,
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
import { AdminRevenuePanel } from './AdminRevenuePanel';
import { AdminPlatformConfigPanel } from './AdminPlatformConfigPanel';
import { AdminSeoPanel } from './AdminSeoPanel';
import { AdminPromoCodesPanel } from './AdminPromoCodesPanel';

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

type AdminTab =
  | 'revenus'
  | 'campagnes'
  | 'clients'
  | 'plans'
  | 'promos'
  | 'config'
  | 'seo'
  | 'presets'
  | 'calendrier'
  | 'rbac';

const DEFAULT_CONFIG: PlatformConfig = {
  brandName: 'Créalux Studio',
  supportEmail: 'bonjour@crealux.studio',
  defaultTimezone: 'Africa/Dakar',
  foundersOfferEnabled: true,
  foundersDiscountPct: 30,
  foundersSlotsTotal: 20,
  foundersSlotsUsed: 13,
  publicSignupsEnabled: true,
  maintenanceMode: false,
  maintenanceMessage:
    'Nous effectuons une courte mise à jour technique. Vos plannings programmés sont préservés.',
  stripeEnabled: true,
  waveEnabled: true,
  orangeMoneyEnabled: true,
  defaultEngine: 'IA',
  monthlyAiBudgetEur: 250,
  humanValidationRequired: true,
};

const DEFAULT_SEO_PAGES: SeoPageConfig[] = [
  {
    id: 'home',
    routeLabel: 'Accueil',
    path: '/',
    title: 'Créalux Studio — Publiez sans effort pour vendre plus',
    description:
      'Posts réseaux sociaux, carrousels promo Instagram, calendrier local sourcé et validation WhatsApp à prix fixe en € et FCFA.',
    ogImage: IMAGES.campaignKorite,
    indexable: true,
    updatedAt: '2026-12-29',
  },
  {
    id: 'reseaux',
    routeLabel: 'Réseaux sociaux',
    path: '/reseaux',
    title: 'Planning & diffusion multi-réseaux | Créalux Studio',
    description:
      'Anticipez Tabaski, Korité, 8 mars et vos promos sur Facebook, Instagram et TikTok avec validation humaine avant publication.',
    ogImage: IMAGES.campaignSerum,
    indexable: true,
    updatedAt: '2026-12-29',
  },
  {
    id: 'tarifs',
    routeLabel: 'Tarifs',
    path: '/tarifs',
    title: 'Tarifs par pack en € et FCFA | Créalux Studio',
    description:
      '12 formules transparentes par secteur (Beauté, Mode, Associations, Commerces). Prix affiché = prix payé par Wave, Orange Money ou Stripe.',
    ogImage: IMAGES.campaignTabaski,
    indexable: true,
    updatedAt: '2026-12-29',
  },
  {
    id: 'beaute',
    routeLabel: 'Beauté',
    path: '/secteur/beaute',
    title: 'Studio de contenu pour marques Beauté | Créalux',
    description:
      'Rituels, lancements produits, avis clientes et coffrets de fêtes calibrés pour les marques beauté de Dakar, Abidjan et la diaspora.',
    ogImage: IMAGES.beaute,
    indexable: true,
    updatedAt: '2026-12-29',
  },
  {
    id: 'mode',
    routeLabel: 'Mode',
    path: '/secteur/mode',
    title: 'Contenu & lookbooks pour créateurs Mode | Créalux',
    description:
      'Précommandes Tabaski, capsules saisonnières et carrousels Instagram prêts à valider sur WhatsApp pour vos collections.',
    ogImage: IMAGES.mode,
    indexable: true,
    updatedAt: '2026-12-29',
  },
  {
    id: 'commerces',
    routeLabel: 'Commerces',
    path: '/secteur/commerces',
    title: 'Communication locale pour commerces | Créalux',
    description:
      'Promos de proximité, horaires de fêtes, supports boutique et posts quotidiens simples à valider depuis votre téléphone.',
    ogImage: IMAGES.campaignAbidjan,
    indexable: true,
    updatedAt: '2026-12-29',
  },
];

const DEFAULT_PROMOS: PromoCodeItem[] = [
  {
    id: 'PRM-1',
    code: 'FONDATEUR30',
    discountType: 'percent',
    discountValue: 30,
    targetVertical: 'all',
    uses: 13,
    maxUses: 20,
    expiresAt: '2027-03-31',
    active: true,
  },
  {
    id: 'PRM-2',
    code: 'TABASKI15',
    discountType: 'percent',
    discountValue: 15,
    targetVertical: 'mode',
    uses: 8,
    maxUses: 40,
    expiresAt: '2027-05-31',
    active: true,
  },
  {
    id: 'PRM-3',
    code: 'DIASPORA10',
    discountType: 'fixed_eur',
    discountValue: 10,
    targetVertical: 'all',
    uses: 5,
    maxUses: 30,
    expiresAt: '2027-06-30',
    active: false,
  },
];

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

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
  const [tab, setTab] = useState<AdminTab>('revenus');
  const [search, setSearch] = useState('');
  const [verticalFilter, setVerticalFilter] = useState<'all' | VerticalId>('all');
  const [selectedOrg, setSelectedOrg] = useState<AdminClientOrg | null>(null);

  // Persisted SaaS admin state
  const [clients, setClients] = useState<AdminClientOrg[]>(() =>
    loadStorage('crealux_admin_clients_v1', ADMIN_CLIENTS)
  );
  const [platformConfig, setPlatformConfig] = useState<PlatformConfig>(() =>
    loadStorage('crealux_admin_config_v1', DEFAULT_CONFIG)
  );
  const [seoPages, setSeoPages] = useState<SeoPageConfig[]>(() =>
    loadStorage('crealux_admin_seo_v1', DEFAULT_SEO_PAGES)
  );
  const [promoCodes, setPromoCodes] = useState<PromoCodeItem[]>(() =>
    loadStorage('crealux_admin_promos_v1', DEFAULT_PROMOS)
  );

  // New member modal state
  const [newClientOpen, setNewClientOpen] = useState(false);
  const [ncName, setNcName] = useState('');
  const [ncCity, setNcCity] = useState('Dakar');
  const [ncCountry, setNcCountry] = useState('Sénégal');
  const [ncVertical, setNcVertical] = useState<VerticalId>('beaute');
  const [ncPack, setNcPack] = useState<PackId>('croissance');
  const [ncTz, setNcTz] = useState<TimezoneId>('Africa/Dakar');

  const [editingPlan, setEditingPlan] = useState<PlanItem | null>(null);
  const [draftEur, setDraftEur] = useState(0);
  const [draftFcfa, setDraftFcfa] = useState(0);
  const [draftQuota, setDraftQuota] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem('crealux_admin_clients_v1', JSON.stringify(clients));
    } catch {}
  }, [clients]);

  useEffect(() => {
    try {
      localStorage.setItem('crealux_admin_config_v1', JSON.stringify(platformConfig));
    } catch {}
  }, [platformConfig]);

  useEffect(() => {
    try {
      localStorage.setItem('crealux_admin_seo_v1', JSON.stringify(seoPages));
    } catch {}
  }, [seoPages]);

  useEffect(() => {
    try {
      localStorage.setItem('crealux_admin_promos_v1', JSON.stringify(promoCodes));
    } catch {}
  }, [promoCodes]);

  if (viewState === 'error') return <ErrorBlock onRetry={onRetry} />;
  if (viewState === 'empty') {
    return (
      <EmptyBlock
        title="Aucune donnée administrative disponible"
        message="Les fiches organisations, tarifs versionnés et entrées d’audit apparaîtront ici."
      />
    );
  }

  const filteredClients = clients.filter((c) => {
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

  const handleToggleClientStatus = (org: AdminClientOrg) => {
    const nextStatus: AdminClientOrg['status'] =
      org.status === 'suspendu' ? 'actif' : 'suspendu';
    setClients((prev) =>
      prev.map((c) => (c.id === org.id ? { ...c, status: nextStatus } : c))
    );
    setSelectedOrg((prev) => (prev && prev.id === org.id ? { ...prev, status: nextStatus } : prev));
    onToast(
      `Organisation « ${org.name} » passée en statut ${nextStatus.toUpperCase()}.`,
      nextStatus === 'actif' ? 'live' : 'danger'
    );
  };

  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ncName.trim()) return;
    const matchedPlan = plans.find((p) => p.vertical === ncVertical && p.pack === ncPack);
    const created: AdminClientOrg = {
      id: `ORG-${Math.floor(100 + Math.random() * 900)}`,
      name: ncName.trim(),
      vertical: ncVertical,
      pack: ncPack,
      city: ncCity.trim() || 'Dakar',
      country: ncCountry.trim() || 'Sénégal',
      timezone: ncTz,
      status: 'onboarding',
      quotaUsed: 0,
      quotaTotal: matchedPlan?.postsPerMonth || 20,
      charteVersion: 1,
      members: 1,
      createdAt: new Date().toISOString().slice(0, 10),
      lastValidation: '—',
    };
    setClients((prev) => [created, ...prev]);
    setNewClientOpen(false);
    setNcName('');
    onToast(`Membre « ${created.name} » ajouté en onboarding.`, 'live');
  };

  const navItems: { id: AdminTab; label: string; icon: typeof TrendingUp }[] = [
    { id: 'revenus', label: 'Revenus & CA', icon: TrendingUp },
    { id: 'clients', label: `Membres (${clients.length})`, icon: Users },
    { id: 'campagnes', label: `Campagnes (${campaigns.length})`, icon: Megaphone },
    { id: 'plans', label: 'Packs tarifs (12)', icon: Wallet },
    { id: 'promos', label: `Codes promo (${promoCodes.length})`, icon: Tag },
    { id: 'config', label: 'Configuration', icon: Settings },
    { id: 'seo', label: 'SEO', icon: Globe },
    { id: 'presets', label: 'Presets', icon: Layers },
    { id: 'calendrier', label: 'Calendrier', icon: Calendar },
    { id: 'rbac', label: 'RBAC & audit', icon: ShieldCheck },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <SectionKicker>Gouvernance plateforme SaaS</SectionKicker>
          <h1 className="cx-h2 mt-1">Administration</h1>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="h-4 w-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrer membre, ville, audit…"
              className="h-[40px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--panel)] pl-9 pr-3 text-[13px]"
            />
          </div>
          {platformConfig.maintenanceMode && (
            <span className="rounded-full bg-[#FDECEF] border border-[var(--danger)]/30 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-[var(--danger)] shrink-0">
              Maintenance
            </span>
          )}
        </div>
      </div>

      {/* Scrollable Admin module navigation */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[var(--hair)] pb-3">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 h-[36px] px-3.5 rounded-full border text-[12.5px] whitespace-nowrap cursor-pointer shrink-0 transition-colors ${
              tab === id
                ? 'border-[var(--cta)] bg-[var(--ink)] text-[var(--page)] font-medium'
                : 'border-[var(--hair-strong)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'revenus' && (
        <AdminRevenuePanel clients={clients} plans={plans} onToast={onToast} />
      )}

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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(['all', 'beaute', 'mode', 'associations', 'commerces'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVerticalFilter(v)}
                  className={`h-[34px] px-3.5 rounded-full border font-mono text-[11px] uppercase cursor-pointer ${
                    verticalFilter === v
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--page)]'
                      : 'border-[var(--hair-strong)] bg-[var(--panel)] text-[var(--muted)]'
                  }`}
                >
                  {v === 'all' ? 'Tous' : VERTICALS[v].label}
                </button>
              ))}
            </div>
            <Button variant="primary" size="sm" onClick={() => setNewClientOpen(true)}>
              <Plus className="h-4 w-4" />
              Ajouter un membre
            </Button>
          </div>

          {/* Desktop table */}
          <div className="hidden md:block rounded-[16px] border border-[var(--hair-strong)] bg-[var(--panel)] overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase text-[var(--muted)]">
                  <th className="py-3.5 px-4 font-medium">Organisation</th>
                  <th className="py-3.5 px-4 font-medium">Secteur</th>
                  <th className="py-3.5 px-4 font-medium">Pack</th>
                  <th className="py-3.5 px-4 font-medium">Ville / Pays</th>
                  <th className="py-3.5 px-4 font-medium text-right">Quota</th>
                  <th className="py-3.5 px-4 font-medium text-right">Statut</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((org) => (
                  <tr
                    key={org.id}
                    onClick={() => setSelectedOrg(org)}
                    className="border-b border-[var(--hair)] last:border-b-0 h-[54px] hover:bg-[var(--hover)] cursor-pointer"
                  >
                    <td className="px-4">
                      <div className="text-[14px] font-semibold">{org.name}</div>
                      <div className="font-mono text-[10px] text-[var(--muted)]">{org.id}</div>
                    </td>
                    <td className="px-4 font-mono text-[11px] uppercase text-[var(--muted)]">
                      {VERTICALS[org.vertical].label}
                    </td>
                    <td className="px-4 text-[13px] capitalize font-medium">{org.pack}</td>
                    <td className="px-4 text-[13px] text-[var(--muted)]">
                      {org.city}, {org.country}
                    </td>
                    <td className="px-4 text-right cx-mono-data text-[12px]">
                      {org.quotaUsed} / {org.quotaTotal}
                    </td>
                    <td className="px-4 text-right">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                          org.status === 'actif'
                            ? 'bg-[#E2F1E8] text-[#156436]'
                            : org.status === 'onboarding'
                            ? 'bg-[var(--sun)] text-[var(--ink)]'
                            : 'bg-[#FDECEF] text-[var(--danger)]'
                        }`}
                      >
                        {org.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile client cards */}
          <div className="md:hidden space-y-2.5">
            {filteredClients.map((org) => (
              <button
                key={org.id}
                type="button"
                onClick={() => setSelectedOrg(org)}
                className="w-full text-left rounded-[14px] border border-[var(--hair-strong)] bg-[var(--panel)] p-4 space-y-2 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[14.5px] font-semibold">{org.name}</div>
                    <div className="font-mono text-[10.5px] text-[var(--muted)]">
                      {VERTICALS[org.vertical].label} · {org.pack} · {org.city}
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase shrink-0 ${
                      org.status === 'actif'
                        ? 'bg-[#E2F1E8] text-[#156436]'
                        : org.status === 'onboarding'
                        ? 'bg-[var(--sun)] text-[var(--ink)]'
                        : 'bg-[#FDECEF] text-[var(--danger)]'
                    }`}
                  >
                    {org.status}
                  </span>
                </div>
                <div className="flex justify-between text-[11px] font-mono text-[var(--muted)] pt-1.5 border-t border-[var(--hair)]">
                  <span>{org.id}</span>
                  <span>
                    Quota : {org.quotaUsed} / {org.quotaTotal}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'plans' && (
        <div className="space-y-3">
          <div className="font-mono text-[12px] text-[var(--muted)]">
            Règle stricte : toute modification crée une nouvelle version et met à jour le registre
            public et la page Abonnement.
          </div>
          <div className="rounded-[16px] border border-[var(--hair-strong)] bg-[var(--panel)] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase text-[var(--muted)]">
                  <th className="py-3.5 px-4 font-medium">Secteur</th>
                  <th className="py-3.5 px-4 font-medium">Pack</th>
                  <th className="py-3.5 px-4 font-medium">Prix € / FCFA</th>
                  <th className="py-3.5 px-4 font-medium text-right">Posts/mois</th>
                  <th className="py-3.5 px-4 font-medium text-right">Version</th>
                  <th className="py-3.5 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-[var(--hair)] last:border-b-0 h-[52px] hover:bg-[var(--hover)]"
                  >
                    <td className="px-4 font-mono text-[11px] uppercase text-[var(--muted)]">
                      {VERTICALS[p.vertical].label}
                    </td>
                    <td className="px-4 text-[14px] font-medium">
                      {p.name}
                      {p.popular && (
                        <span className="ml-2 font-mono text-[9.5px] uppercase text-[var(--live-text)]">
                          POPULAIRE
                        </span>
                      )}
                    </td>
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

      {tab === 'promos' && (
        <AdminPromoCodesPanel
          promos={promoCodes}
          onChangePromos={setPromoCodes}
          onToast={onToast}
        />
      )}

      {tab === 'config' && (
        <AdminPlatformConfigPanel
          config={platformConfig}
          onSaveConfig={(next) => {
            setPlatformConfig(next);
            onToast('Configuration globale de la plateforme enregistrée.', 'live');
          }}
        />
      )}

      {tab === 'seo' && (
        <AdminSeoPanel
          pages={seoPages}
          onSavePages={setSeoPages}
          onToast={onToast}
        />
      )}

      {tab === 'presets' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {(['beaute', 'mode', 'associations', 'commerces'] as VerticalId[]).map((vid) => {
            const v = VERTICALS[vid];
            return (
              <div
                key={vid}
                className="rounded-[16px] border border-[var(--hair-strong)] bg-[var(--panel)] p-4 space-y-3"
              >
                <div className="font-mono text-[11px] uppercase text-[var(--live-text)]">
                  {v.monoLabel}
                </div>
                <div className="aspect-square rounded-[10px] border border-[var(--hair)] p-4 flex flex-col justify-between bg-gradient-to-br from-[#F5EFE7] to-[#E5D4BD] text-[#111113]">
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
        <div className="rounded-[16px] border border-[var(--hair-strong)] bg-[var(--panel)] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase text-[var(--muted)]">
                <th className="py-3.5 px-4 font-medium">Date</th>
                <th className="py-3.5 px-4 font-medium">Événement</th>
                <th className="py-3.5 px-4 font-medium">Source vérifiée</th>
                <th className="py-3.5 px-4 font-medium">Pays</th>
                <th className="py-3.5 px-4 font-medium text-right">Confiance</th>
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
                  <td className="px-4 text-right font-mono text-[11px] text-[#156436] font-semibold">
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
          <div className="rounded-[16px] border border-[var(--hair-strong)] bg-[var(--panel)] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase text-[var(--muted)]">
                  <th className="py-3.5 px-4 font-medium">Utilisateur</th>
                  <th className="py-3.5 px-4 font-medium">Email</th>
                  <th className="py-3.5 px-4 font-medium">Rôle</th>
                  <th className="py-3.5 px-4 font-medium">Périmètre</th>
                  <th className="py-3.5 px-4 font-medium text-right">Dernière connexion</th>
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
            <div className="rounded-[16px] border border-[var(--hair-strong)] bg-[var(--panel)] divide-y divide-[var(--hair)]">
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

      {/* Client org detail modal with suspend / reactivate action */}
      <Modal
        open={Boolean(selectedOrg)}
        title={selectedOrg ? `${selectedOrg.name} (${selectedOrg.id})` : ''}
        onClose={() => setSelectedOrg(null)}
      >
        {selectedOrg && (
          <div className="space-y-5">
            <dl className="space-y-3 text-[14px]">
              <div className="flex justify-between border-b border-[var(--hair)] pb-2">
                <dt className="text-[var(--muted)]">Secteur</dt>
                <dd className="font-mono uppercase">{VERTICALS[selectedOrg.vertical].monoLabel}</dd>
              </div>
              <div className="flex justify-between border-b border-[var(--hair)] pb-2">
                <dt className="text-[var(--muted)]">Localisation &amp; fuseau</dt>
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
            <div className="flex justify-end gap-2 pt-2 border-t border-[var(--hair)]">
              <Button variant="ghost" size="sm" onClick={() => setSelectedOrg(null)}>
                Fermer
              </Button>
              <Button
                variant={selectedOrg.status === 'suspendu' ? 'primary' : 'danger'}
                size="sm"
                onClick={() => handleToggleClientStatus(selectedOrg)}
              >
                {selectedOrg.status === 'suspendu' ? 'Réactiver le compte' : 'Suspendre le compte'}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* New member org modal */}
      <Modal
        open={newClientOpen}
        title="Ajouter une organisation membre"
        onClose={() => setNewClientOpen(false)}
      >
        <form onSubmit={handleCreateClient} className="space-y-4">
          <div>
            <label className="block text-[12.5px] font-medium mb-1">Nom de la marque</label>
            <input
              type="text"
              required
              value={ncName}
              onChange={(e) => setNcName(e.target.value)}
              placeholder="Ex. Atelier Teranga"
              className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[14px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Secteur</label>
              <select
                value={ncVertical}
                onChange={(e) => setNcVertical(e.target.value as VerticalId)}
                className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[13px]"
              >
                <option value="beaute">Beauté</option>
                <option value="mode">Mode</option>
                <option value="associations">Associations</option>
                <option value="commerces">Commerces</option>
              </select>
            </div>
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Pack</label>
              <select
                value={ncPack}
                onChange={(e) => setNcPack(e.target.value as PackId)}
                className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[13px]"
              >
                <option value="essentiel">Essentiel</option>
                <option value="croissance">Croissance</option>
                <option value="studio">Studio</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Ville</label>
              <input
                type="text"
                value={ncCity}
                onChange={(e) => setNcCity(e.target.value)}
                className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Pays</label>
              <input
                type="text"
                value={ncCountry}
                onChange={(e) => setNcCountry(e.target.value)}
                className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[13px]"
              />
            </div>
          </div>
          <div>
            <label className="block text-[12.5px] font-medium mb-1">Fuseau horaire</label>
            <select
              value={ncTz}
              onChange={(e) => setNcTz(e.target.value as TimezoneId)}
              className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[13px]"
            >
              {Object.entries(TIMEZONE_LABELS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="md" onClick={() => setNewClientOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" size="md">
              Créer le membre
            </Button>
          </div>
        </form>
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
            <div className="rounded-[10px] border border-[var(--flag)] p-3 text-[13px] text-[var(--ink)]">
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
                  className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">Prix (FCFA)</label>
                <input
                  type="number"
                  value={draftFcfa}
                  onChange={(e) => setDraftFcfa(Number(e.target.value))}
                  className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">Posts / mois</label>
                <input
                  type="number"
                  value={draftQuota}
                  onChange={(e) => setDraftQuota(Number(e.target.value))}
                  className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono"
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
