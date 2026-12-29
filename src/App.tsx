import { useCallback, useEffect, useState } from 'react';
import {
  AppRoute,
  AuditEntry,
  BrandAsset,
  BrandVersion,
  CampaignItem,
  ChannelId,
  MarronnierPost,
  MessageLogEntry,
  MessagingSettings,
  NotificationToast,
  PlanItem,
  PlanningEvent,
  SocialConnector,
  StaffIncident,
  VerticalId,
  ViewDataState,
} from './types';
import { DEFAULT_MESSAGING_SETTINGS } from './utils/messagingAndExports';
import { normalizeCampaign } from './utils/campaignFormats';
import {
  INITIAL_AUDIT,
  INITIAL_BRAND_ASSETS,
  INITIAL_BRAND_VERSIONS,
  INITIAL_CAMPAIGNS,
  INITIAL_CONNECTORS,
  INITIAL_INCIDENTS,
  INITIAL_MARRONNIERS,
  INITIAL_PAYMENTS,
  INITIAL_PLANNING,
  INITIAL_PLANS,
} from './data/crealuxData';
import { StorefrontHeader } from './components/layout/StorefrontHeader';
import { StorefrontFooter } from './components/layout/StorefrontFooter';
import { HomeView } from './components/storefront/HomeView';
import { ReseauxLandingView } from './components/storefront/ReseauxLandingView';
import { VerticalLandingView } from './components/storefront/VerticalLandingView';
import { RegistreView } from './components/storefront/RegistreView';
import { CheckoutView } from './components/storefront/CheckoutView';
import { AuthView } from './components/auth/AuthView';
import { MemberShell } from './components/member/MemberShell';
import { DashboardView } from './components/member/DashboardView';
import { BrandKitView } from './components/member/BrandKitView';
import { MarronniersView } from './components/member/MarronniersView';
import { CampagnesView } from './components/member/CampagnesView';
import { PlanningView } from './components/member/PlanningView';
import { ReseauxView } from './components/member/ReseauxView';
import { MessagingHubView } from './components/member/MessagingHubView';
import { AbonnementView } from './components/member/AbonnementView';
import { DonneesView } from './components/member/DonneesView';
import { BackofficeShell } from './components/backoffice/BackofficeShell';
import { StaffConsoleView } from './components/backoffice/StaffConsoleView';
import { AdminView } from './components/backoffice/AdminView';
import { DesignSystemView } from './components/system/DesignSystemView';
import { QuickCampaignModal } from './components/shared/QuickCampaignModal';

const STORAGE_KEY = 'crealux_studio_v3_state';

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed[key] !== undefined ? parsed[key] : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>({ zone: 'front', page: 'home' });
  const [viewState, setViewState] = useState<ViewDataState>('populated');

  const [plans, setPlans] = useState<PlanItem[]>(() => loadStored('plans', INITIAL_PLANS));
  const [brandVersions, setBrandVersions] = useState<BrandVersion[]>(() =>
    loadStored('brandVersions', INITIAL_BRAND_VERSIONS)
  );
  const [brandAssets, setBrandAssets] = useState<BrandAsset[]>(() =>
    loadStored('brandAssets', INITIAL_BRAND_ASSETS)
  );
  const [marronniers, setMarronniers] = useState<MarronnierPost[]>(() =>
    loadStored('marronniers', INITIAL_MARRONNIERS)
  );
  const [campaigns, setCampaigns] = useState<CampaignItem[]>(() => {
    const stored = loadStored<CampaignItem[]>('campaigns', INITIAL_CAMPAIGNS);
    const mergedIds = new Set(stored.map((c) => c.id));
    const withDefaults = [
      ...stored,
      ...INITIAL_CAMPAIGNS.filter((c) => !mergedIds.has(c.id)),
    ];
    return withDefaults.map((c) => normalizeCampaign(c));
  });
  const [planning, setPlanning] = useState<PlanningEvent[]>(() => {
    const stored = loadStored<PlanningEvent[]>('planning', INITIAL_PLANNING);
    const storedMonths = new Set(stored.map((e) => e.dateIso.slice(0, 7)));
    // Guarantee multi-month 2027 events exist when upgrading from an older single-month cache
    if (storedMonths.size <= 1) {
      const existingIds = new Set(stored.map((e) => e.id));
      return [...stored, ...INITIAL_PLANNING.filter((e) => !existingIds.has(e.id))];
    }
    return stored;
  });
  const [connectors, setConnectors] = useState<SocialConnector[]>(() =>
    loadStored('connectors', INITIAL_CONNECTORS)
  );
  const [audit, setAudit] = useState<AuditEntry[]>(() => loadStored('audit', INITIAL_AUDIT));
  const [incidents, setIncidents] = useState<StaffIncident[]>(() =>
    loadStored('incidents', INITIAL_INCIDENTS)
  );
  const [messagingSettings, setMessagingSettings] = useState<MessagingSettings>(() =>
    loadStored('messagingSettings', DEFAULT_MESSAGING_SETTINGS)
  );
  const [messageLogs, setMessageLogs] = useState<MessageLogEntry[]>(() =>
    loadStored('messageLogs', [])
  );
  const [quickCampaignOpen, setQuickCampaignOpen] = useState(false);
  const [toasts, setToasts] = useState<NotificationToast[]>([]);

  // Persist interactive state changes in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          plans,
          brandVersions,
          brandAssets,
          marronniers,
          campaigns,
          planning,
          connectors,
          audit,
          incidents,
          messagingSettings,
          messageLogs,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [
    plans,
    brandVersions,
    brandAssets,
    marronniers,
    campaigns,
    planning,
    connectors,
    audit,
    incidents,
    messagingSettings,
    messageLogs,
  ]);

  // Dualité de thème lumineuse : Atelier ivoire chaud (vitrine) / Clair papier de travail (membre & backoffice)
  const theme: 'atelier' | 'light' =
    route.zone === 'member' || route.zone === 'backoffice' ? 'light' : 'atelier';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const pushToast = useCallback(
    (message: string, tone: NotificationToast['tone'] = 'neutral') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const appendAudit = useCallback((action: string, target: string, detail: string) => {
    const entry: AuditEntry = {
      id: `AUD-${Math.floor(9100 + Math.random() * 800)}`,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' GMT',
      actor: 'Amina Diallo',
      role: 'Propriétaire',
      action,
      target,
      detail,
    };
    setAudit((prev) => [entry, ...prev]);
  }, []);

  const handleSaveBrandVersion = (draft: Omit<BrandVersion, 'version' | 'savedAt'>) => {
    const nextVersion = (brandVersions[0]?.version ?? 0) + 1;
    const saved: BrandVersion = {
      ...draft,
      version: nextVersion,
      savedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' GMT',
    };
    setBrandVersions((prev) => [saved, ...prev]);
    appendAudit('CHARTE_VERSION', `Charte v${nextVersion}`, draft.note);
    pushToast(`Charte v${nextVersion} enregistrée — aperçu sur objets & fichiers d’impression mis à jour.`);
  };

  const handleUpdatePost = (id: string, patch: Partial<MarronnierPost>) => {
    setMarronniers((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    if (patch.status) {
      appendAudit(
        'VALIDATION_POST',
        id,
        `Statut mis à jour vers ${patch.status}${patch.scheduledAt ? ` (${patch.scheduledAt})` : ''}.`
      );
    }
  };

  const handleUpdateCampaign = (id: string, patch: Partial<CampaignItem>) => {
    setCampaigns((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    if (patch.status) {
      appendAudit('CAMPAGNE_STATUT', id, `Statut mis à jour vers ${patch.status}.`);
    }
  };

  const handleUpdateEvent = (id: string, patch: Partial<PlanningEvent>) => {
    setPlanning((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  };

  const handleUpdateConnector = (channel: ChannelId, patch: Partial<SocialConnector>) => {
    setConnectors((prev) => prev.map((c) => (c.channel === channel ? { ...c, ...patch } : c)));
    appendAudit('CONNECTEUR_MAJ', channel, 'Informations de compte déclaré modifiées.');
  };

  const handleUpdatePlan = (id: string, eur: number, fcfa: number, quota: number) => {
    setPlans((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              priceEur: eur,
              priceFcfa: fcfa,
              postsPerMonth: quota,
              version: p.version + 1,
              updatedAt: new Date().toISOString().slice(0, 10),
            }
          : p
      )
    );
    appendAudit(
      'PLAN_VERSIONNE',
      id,
      `Tarif mis à jour : ${eur} € / ${fcfa} FCFA · ${quota} posts/mois.`
    );
  };

  const handleResolveIncident = (id: string) => {
    setIncidents((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'resolu' } : i)));
    appendAudit('INCIDENT_RESOLU', id, 'Incident marqué résolu depuis la console staff.');
    pushToast(`Incident ${id} marqué résolu.`);
  };

  const handleAuthenticate = (vertical: VerticalId, mode: 'login' | 'signup') => {
    if (mode === 'signup') {
      pushToast(`Compte créé (${vertical}). Étape suivante : kit de marque.`);
      navigate({ zone: 'member', tab: 'kit' });
    } else {
      pushToast('Connexion effectuée.');
      navigate({ zone: 'member', tab: 'dashboard' });
    }
  };

  const pendingMarronniersCount = marronniers.filter((p) => p.status === 'en_attente').length;
  const currentBrand = brandVersions[0] || INITIAL_BRAND_VERSIONS[0];

  const renderContent = () => {
    if (route.zone === 'system') {
      return <DesignSystemView onNavigate={navigate} />;
    }

    if (route.zone === 'auth') {
      return (
        <AuthView
          initialMode={route.mode}
          initialVertical={route.vertical}
          onNavigate={navigate}
          onAuthenticate={handleAuthenticate}
        />
      );
    }

    if (route.zone === 'front') {
      return (
        <div className="min-h-screen flex flex-col bg-[var(--page)] text-[var(--ink)]">
          <StorefrontHeader route={route} onNavigate={navigate} />
          <main className="flex-1">
            {route.page === 'home' && (
              <HomeView
                plans={plans}
                onNavigate={navigate}
                onLaunchCampaign={() => setQuickCampaignOpen(true)}
              />
            )}
            {route.page === 'reseaux' && (
              <ReseauxLandingView
                onNavigate={navigate}
                onLaunchCampaign={() => setQuickCampaignOpen(true)}
              />
            )}
            {route.page === 'vertical' && (
              <VerticalLandingView
                key={route.vertical}
                verticalId={route.vertical}
                plans={plans}
                onNavigate={navigate}
                onLaunchCampaign={() => setQuickCampaignOpen(true)}
              />
            )}
            {route.page === 'registre' && (
              <RegistreView
                plans={plans}
                onNavigate={navigate}
                onLaunchCampaign={() => setQuickCampaignOpen(true)}
              />
            )}
            {route.page === 'checkout' && (
              <CheckoutView
                vertical={route.vertical}
                pack={route.pack}
                plans={plans}
                onNavigate={navigate}
                onSuccessToast={(msg) => pushToast(msg, 'live')}
              />
            )}
          </main>
          <StorefrontFooter onNavigate={navigate} />
        </div>
      );
    }

    if (route.zone === 'member') {
      const activePlan =
        plans.find((p) => p.vertical === 'beaute' && p.pack === 'croissance') || plans[0];
      const activePlanLabel = activePlan
        ? `${activePlan.vertical === 'beaute' ? 'Beauté' : activePlan.vertical === 'mode' ? 'Mode' : activePlan.vertical === 'associations' ? 'Associations' : 'Commerces'} · ${activePlan.name}`
        : 'Beauté · Croissance';
      return (
        <MemberShell
          activeTab={route.tab}
          brandName={currentBrand.name}
          brand={currentBrand}
          activePlanLabel={activePlanLabel}
          viewState={viewState}
          onChangeViewState={setViewState}
          onNavigate={navigate}
          onLaunchCampaign={() => setQuickCampaignOpen(true)}
          pendingCount={pendingMarronniersCount}
        >
          {route.tab === 'dashboard' && (
            <DashboardView
              brand={currentBrand}
              posts={marronniers}
              campaigns={campaigns}
              planning={planning}
              connectors={connectors}
              activePlan={activePlan}
              messaging={messagingSettings}
              viewState={viewState}
              onRetry={() => setViewState('populated')}
              onNavigate={navigate}
              onUpdatePost={handleUpdatePost}
              onUpdateCampaign={handleUpdateCampaign}
              onLaunchCampaign={() => setQuickCampaignOpen(true)}
              onToast={pushToast}
            />
          )}
          {route.tab === 'kit' && (
            <BrandKitView
              versions={brandVersions}
              assets={brandAssets}
              posts={marronniers}
              events={planning}
              messaging={messagingSettings}
              viewState={viewState}
              onRetry={() => setViewState('populated')}
              onSaveVersion={handleSaveBrandVersion}
              onAddAsset={(a) => setBrandAssets((prev) => [a, ...prev])}
              onDeleteAsset={(id) => {
                setBrandAssets((prev) => prev.filter((a) => a.id !== id));
                pushToast('Média retiré de la bibliothèque.');
              }}
              onToast={pushToast}
              onGoToMarronniers={() => navigate({ zone: 'member', tab: 'marronniers' })}
            />
          )}
          {route.tab === 'marronniers' && (
            <MarronniersView
              posts={marronniers}
              brandName={currentBrand.name}
              brand={currentBrand}
              messaging={messagingSettings}
              viewState={viewState}
              onRetry={() => setViewState('populated')}
              onUpdatePost={handleUpdatePost}
              onToast={pushToast}
            />
          )}
          {route.tab === 'campagnes' && (
            <CampagnesView
              campaigns={campaigns}
              connectors={connectors}
              brandName={currentBrand.name}
              viewState={viewState}
              onRetry={() => setViewState('populated')}
              onAddCampaign={(item) => {
                setCampaigns((prev) => [item, ...prev]);
                appendAudit(
                  'CAMPAGNE_CREEE',
                  item.id,
                  `Campagne créée sur ${(item.channels || [item.channel]).join(', ')}${item.isPromo ? ' (Carrousel IG)' : ''}.`
                );
              }}
              onUpdateCampaign={handleUpdateCampaign}
              onToast={pushToast}
            />
          )}
          {route.tab === 'planning' && (
            <PlanningView
              events={planning}
              connectors={connectors}
              brand={currentBrand}
              messaging={messagingSettings}
              viewState={viewState}
              onRetry={() => setViewState('populated')}
              onUpdateEvent={handleUpdateEvent}
              onAddEvent={(ev) => setPlanning((prev) => [...prev, ev])}
              onToast={pushToast}
            />
          )}
          {route.tab === 'reseaux' && (
            <ReseauxView
              connectors={connectors}
              messaging={messagingSettings}
              viewState={viewState}
              onRetry={() => setViewState('populated')}
              onUpdateConnector={handleUpdateConnector}
              onOpenMessaging={() => navigate({ zone: 'member', tab: 'messagerie' })}
              onToast={pushToast}
            />
          )}
          {route.tab === 'messagerie' && (
            <MessagingHubView
              brand={currentBrand}
              posts={marronniers}
              events={planning}
              settings={messagingSettings}
              logs={messageLogs}
              viewState={viewState}
              onRetry={() => setViewState('populated')}
              onUpdateSettings={(patch) =>
                setMessagingSettings((prev) => ({ ...prev, ...patch }))
              }
              onLogMessage={(entry) =>
                setMessageLogs((prev) => [
                  {
                    ...entry,
                    id: `MSG-${Date.now().toString(36).toUpperCase()}`,
                    createdAt: new Date().toISOString().slice(11, 16) + ' GMT',
                  },
                  ...prev.slice(0, 19),
                ])
              }
              onUpdatePost={handleUpdatePost}
              onToast={pushToast}
            />
          )}
          {route.tab === 'abonnement' && (
            <AbonnementView
              plans={plans}
              payments={INITIAL_PAYMENTS}
              viewState={viewState}
              onRetry={() => setViewState('populated')}
              onNavigate={navigate}
              onToast={pushToast}
            />
          )}
          {route.tab === 'donnees' && (
            <DonneesView
              audit={audit}
              viewState={viewState}
              onRetry={() => setViewState('populated')}
              onToast={pushToast}
            />
          )}
        </MemberShell>
      );
    }

    return (
      <BackofficeShell
        section={route.section}
        viewState={viewState}
        onChangeViewState={setViewState}
        onNavigate={navigate}
      >
        {route.section === 'staff' ? (
          <StaffConsoleView
            incidents={incidents}
            viewState={viewState}
            onRetry={() => setViewState('populated')}
            onResolveIncident={handleResolveIncident}
            onToast={pushToast}
          />
        ) : (
          <AdminView
            plans={plans}
            audit={audit}
            campaigns={campaigns}
            connectors={connectors}
            viewState={viewState}
            onRetry={() => setViewState('populated')}
            onUpdatePlan={handleUpdatePlan}
            onAddCampaign={(item) => {
              setCampaigns((prev) => [item, ...prev]);
              appendAudit(
                'CAMPAGNE_BACKOFFICE',
                item.id,
                `Campagne créée (${(item.channels || [item.channel]).join(', ')}${item.isPromo ? ' · Carrousel IG' : ''}).`
              );
            }}
            onUpdateCampaign={handleUpdateCampaign}
            onUpdateConnector={handleUpdateConnector}
            onPushToPlanning={(ev) => {
              setPlanning((prev) => [...prev, ev]);
              appendAudit(
                'PLANNING_DEPUIS_CAMPAGNE',
                ev.title,
                `Ajouté au planning ${ev.dateIso} (${(ev.channels || [ev.channel]).join(', ')}).`
              );
            }}
            onToast={pushToast}
          />
        )}
      </BackofficeShell>
    );
  };

  return (
    <>
      {renderContent()}

      {/* Client quick campaign creation & scheduling modal accessible from storefront */}
      <QuickCampaignModal
        open={quickCampaignOpen}
        defaultBrandName={currentBrand.name}
        onClose={() => setQuickCampaignOpen(false)}
        onErrorToast={(msg) => pushToast(msg, 'danger')}
        onSubmit={(campaign, planningEvent) => {
          setCampaigns((prev) => [campaign, ...prev]);
          setPlanning((prev) => [...prev, planningEvent]);
          appendAudit(
            'CAMPAGNE_CLIENT_FRONT',
            campaign.id,
            `Campagne créée et programmée pour le ${planningEvent.dateIso} (${(campaign.channels || [campaign.channel]).join(', ')}).`
          );
          pushToast(
            `Campagne « ${campaign.name} » créée et ajoutée au planning (${planningEvent.dateIso}).`,
            'live'
          );
          navigate({ zone: 'member', tab: 'campagnes' });
        }}
      />

      {/* Minimal hairline toast notifications */}
      {toasts.length > 0 && (
        <div
          className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto z-50 flex flex-col gap-2 max-w-sm pointer-events-none"
          aria-live="polite"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className="rounded-[10px] border border-[var(--hair-strong)] bg-[var(--panel)] px-4 py-3 text-[13px] text-[var(--ink)] flex items-center gap-2.5"
            >
              <span
                className="h-1.5 w-1.5 rounded-full bg-[var(--live)] shrink-0"
                aria-hidden="true"
              />
              <span>{t.message}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
