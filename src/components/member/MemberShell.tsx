import React, { useState } from 'react';
import {
  LayoutGrid,
  Palette,
  Sparkles,
  Megaphone,
  Calendar,
  Share2,
  CreditCard,
  Shield,
  ArrowLeft,
  MessageCircle,
  Plus,
  SlidersHorizontal,
} from 'lucide-react';
import { AppRoute, BrandVersion, ViewDataState } from '../../types';

export type MemberTab =
  | 'dashboard'
  | 'kit'
  | 'marronniers'
  | 'campagnes'
  | 'planning'
  | 'reseaux'
  | 'messagerie'
  | 'abonnement'
  | 'donnees';

interface MemberShellProps {
  activeTab: MemberTab;
  brandName: string;
  brand?: BrandVersion;
  activePlanLabel?: string;
  viewState: ViewDataState;
  onChangeViewState: (s: ViewDataState) => void;
  onNavigate: (route: AppRoute) => void;
  onLaunchCampaign?: () => void;
  pendingCount: number;
  children: React.ReactNode;
}

const SIDEBAR_ITEMS: { id: MemberTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Tableau de bord', icon: LayoutGrid },
  { id: 'kit', label: 'Kit de marque', icon: Palette },
  { id: 'marronniers', label: 'Marronniers', icon: Sparkles },
  { id: 'campagnes', label: 'Campagnes', icon: Megaphone },
  { id: 'planning', label: 'Planning', icon: Calendar },
  { id: 'reseaux', label: 'Réseaux', icon: Share2 },
  { id: 'messagerie', label: 'WhatsApp / TG', icon: MessageCircle },
  { id: 'abonnement', label: 'Abonnement', icon: CreditCard },
  { id: 'donnees', label: 'Données (RGPD)', icon: Shield },
];

// Brief §5.4: tab bar mobile 5 entrées max (Accueil · Créer · Planning · Réseaux · Compte)
const MOBILE_TABS: {
  id: MemberTab;
  label: string;
  match: MemberTab[];
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Accueil', match: ['dashboard'], icon: LayoutGrid },
  { id: 'marronniers', label: 'Créer', match: ['marronniers', 'campagnes', 'kit'], icon: Sparkles },
  { id: 'planning', label: 'Planning', match: ['planning'], icon: Calendar },
  { id: 'reseaux', label: 'Réseaux', match: ['reseaux'], icon: Share2 },
  { id: 'abonnement', label: 'Compte', match: ['abonnement', 'donnees'], icon: CreditCard },
];

export function MemberShell({
  activeTab,
  brandName,
  brand,
  activePlanLabel = 'Beauté · Croissance',
  viewState,
  onChangeViewState,
  onNavigate,
  onLaunchCampaign,
  pendingCount,
  children,
}: MemberShellProps) {
  const [showMobileStatePicker, setShowMobileStatePicker] = useState(false);
  const currentTitle = SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label ?? 'Espace membre';
  const monogram =
    brand?.monogramText ||
    brandName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() ||
    'CX';

  return (
    <div className="min-h-screen bg-[var(--page)] text-[var(--ink)] flex flex-col lg:flex-row">
      {/* Desktop sidebar — rich espresso anchor for unmistakable separation */}
      <aside
        className="hidden lg:flex lg:w-[252px] lg:flex-col lg:fixed lg:inset-y-0 border-r border-black/15 text-[#FBF5EE]"
        style={{ backgroundColor: 'var(--sidebar-member)' }}
      >
        <div className="h-[58px] px-5 flex items-center justify-between border-b border-white/10">
          <button
            type="button"
            onClick={() => onNavigate({ zone: 'front', page: 'home' })}
            className="cx-display text-[19px] font-extrabold tracking-[-0.03em] text-[#FBF5EE] flex items-center gap-1.5 cursor-pointer"
          >
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--live)]" aria-hidden="true" />
            <span>Créalux</span>
          </button>
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#FBF5EE]/65">
            Membre
          </span>
        </div>

        <div className="px-5 py-4 border-b border-white/10 bg-black/15 flex items-center gap-3">
          {brand?.logoDataUrl ? (
            <img
              src={brand.logoDataUrl}
              alt={brandName}
              className="h-9 w-9 rounded-[10px] object-cover border border-white/20 bg-white shrink-0"
            />
          ) : (
            <div
              className="h-9 w-9 rounded-[10px] flex items-center justify-center font-mono text-[12px] font-bold text-[#FBF5EE] border border-white/20 shrink-0"
              style={{ backgroundColor: brand?.secondaryColor || '#C2622D' }}
            >
              {monogram}
            </div>
          )}
          <div className="min-w-0">
            <div className="text-[14px] font-semibold text-[#FBF5EE] truncate">{brandName}</div>
            <div className="font-mono text-[10.5px] text-[#FFE4D2]/80 mt-0.5 truncate">
              {activePlanLabel}
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Navigation espace membre">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate({ zone: 'member', tab: item.id })}
                className={`w-full flex items-center justify-between h-[42px] px-3 rounded-[10px] text-[14px] cursor-pointer ${
                  active
                    ? 'bg-[var(--sidebar-member-active)] text-[#FFFFFF] font-semibold shadow-sm'
                    : 'text-[#FBF5EE]/75 hover:bg-white/8 hover:text-[#FFFFFF]'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[var(--live)]' : 'opacity-80'}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  {item.id === 'marronniers' && pendingCount > 0 && (
                    <span className="cx-mono-data text-[11px] px-1.5 py-0.5 rounded-full bg-[var(--live)] text-white font-semibold">
                      {pendingCount}
                    </span>
                  )}
                  {active && item.id !== 'marronniers' && (
                    <span
                      className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--live)]"
                      aria-hidden="true"
                    />
                  )}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1 bg-black/15">
          <button
            type="button"
            onClick={() => onNavigate({ zone: 'backoffice', section: 'staff' })}
            className="w-full h-[38px] px-3 rounded-[8px] text-left text-[13px] text-[#FFE4D2]/85 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            Backoffice staff / admin
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ zone: 'front', page: 'home' })}
            className="w-full flex items-center gap-2 h-[38px] px-3 rounded-[8px] text-left text-[13px] text-[#FBF5EE]/75 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Retour vitrine
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 lg:pl-[252px] flex flex-col min-w-0">
        {/* Top bar (compact 52px mobile, 58px desktop) */}
        <header className="sticky top-0 z-30 h-[52px] lg:h-[58px] border-b border-[var(--hair-strong)] bg-[var(--panel)] px-4 sm:px-6 flex items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'front', page: 'home' })}
              className="lg:hidden cx-display text-[16px] font-bold tracking-[-0.02em] shrink-0 cursor-pointer"
            >
              Créalux
            </button>
            <span className="lg:hidden text-[var(--hair-strong)]" aria-hidden="true">
              /
            </span>
            <span className="text-[14px] lg:text-[16px] font-semibold text-[var(--ink)] truncate">
              {currentTitle}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onLaunchCampaign && (
              <button
                type="button"
                onClick={onLaunchCampaign}
                aria-label="Nouvelle campagne"
                className="inline-flex h-[34px] px-2.5 sm:px-3 items-center gap-1.5 rounded-[8px] bg-[var(--cta)] text-white text-[12px] font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Campagne</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'front', page: 'home' })}
              className="hidden sm:inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer px-2 h-[34px]"
            >
              Vitrine
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'member', tab: 'kit' })}
              className="hidden md:inline-flex items-center h-[34px] px-3 rounded-[8px] border border-[var(--hair-strong)] bg-[var(--surface-soft)] text-[12px] font-mono font-medium text-[var(--ink)] hover:bg-[var(--hover)] cursor-pointer whitespace-nowrap"
            >
              {brandName}
            </button>
          </div>
        </header>

        {/* Workspace sub-toolbar */}
        <div className="border-b border-[var(--hair)] bg-[var(--surface-soft)] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'member', tab: 'kit' })}
              className={`lg:hidden h-[32px] px-3 rounded-full border text-[12px] whitespace-nowrap cursor-pointer ${
                activeTab === 'kit'
                  ? 'border-[var(--live)] text-[var(--ink)] bg-[var(--panel)]'
                  : 'border-[var(--hair-strong)] text-[var(--muted)]'
              }`}
            >
              Kit
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'member', tab: 'marronniers' })}
              className={`lg:hidden h-[32px] px-3 rounded-full border text-[12px] whitespace-nowrap cursor-pointer ${
                activeTab === 'marronniers'
                  ? 'border-[var(--live)] text-[var(--ink)] bg-[var(--panel)]'
                  : 'border-[var(--hair-strong)] text-[var(--muted)]'
              }`}
            >
              Marronniers
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'member', tab: 'campagnes' })}
              className={`lg:hidden h-[32px] px-3 rounded-full border text-[12px] whitespace-nowrap cursor-pointer ${
                activeTab === 'campagnes'
                  ? 'border-[var(--live)] text-[var(--ink)] bg-[var(--panel)]'
                  : 'border-[var(--hair-strong)] text-[var(--muted)]'
              }`}
            >
              Campagnes
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'member', tab: 'messagerie' })}
              className={`lg:hidden h-[32px] px-3 rounded-full border text-[12px] whitespace-nowrap cursor-pointer ${
                activeTab === 'messagerie'
                  ? 'border-[#1B7A43] text-[#155E34] bg-[#E3F5E9] font-semibold'
                  : 'border-[var(--hair-strong)] text-[var(--muted)]'
              }`}
            >
              WhatsApp/TG
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'member', tab: 'donnees' })}
              className={`lg:hidden h-[32px] px-3 rounded-full border text-[12px] whitespace-nowrap cursor-pointer ${
                activeTab === 'donnees'
                  ? 'border-[var(--live)] text-[var(--ink)] bg-[var(--panel)]'
                  : 'border-[var(--hair-strong)] text-[var(--muted)]'
              }`}
            >
              RGPD
            </button>
            <span className="hidden lg:inline font-mono text-[11px] uppercase text-[var(--muted)]">
              Fuseau par défaut : Dakar (GMT) · Validation humaine obligatoire
            </span>
          </div>

          {/* Desktop always-visible demo state switcher */}
          <div
            className="hidden sm:inline-flex items-center rounded-[8px] border border-[var(--hair-strong)] bg-[var(--panel)] p-0.5 shrink-0"
            aria-label="Aperçu des variantes d’état"
          >
            {(['populated', 'empty', 'error'] as ViewDataState[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChangeViewState(s)}
                className={`h-[28px] px-2.5 rounded-[6px] font-mono text-[11px] uppercase cursor-pointer whitespace-nowrap ${
                  viewState === s
                    ? 'bg-[var(--ink)] text-[var(--page)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {s === 'populated' ? 'Peuplé' : s === 'empty' ? 'Vide' : 'Erreur'}
              </button>
            ))}
          </div>

          {/* Mobile compact toggle for demo states to free above-the-fold space */}
          <button
            type="button"
            onClick={() => setShowMobileStatePicker((v) => !v)}
            className="sm:hidden inline-flex items-center gap-1 h-[30px] px-2.5 rounded-[8px] border border-[var(--hair-strong)] bg-[var(--panel)] font-mono text-[10px] uppercase text-[var(--muted)] shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="h-3 w-3" />
            État
          </button>
        </div>

        {showMobileStatePicker && (
          <div className="sm:hidden px-4 py-2 border-b border-[var(--hair)] bg-[var(--panel)] flex items-center justify-end gap-1.5">
            {(['populated', 'empty', 'error'] as ViewDataState[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  onChangeViewState(s);
                  setShowMobileStatePicker(false);
                }}
                className={`h-[28px] px-3 rounded-[6px] font-mono text-[10.5px] uppercase cursor-pointer ${
                  viewState === s
                    ? 'bg-[var(--ink)] text-[var(--page)]'
                    : 'border border-[var(--hair-strong)] text-[var(--muted)]'
                }`}
              >
                {s === 'populated' ? 'Peuplé' : s === 'empty' ? 'Vide' : 'Erreur'}
              </button>
            ))}
          </div>
        )}

        {/* Viewport content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-[88px] lg:pb-10 max-w-[1200px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile bottom tab bar (5 entries max, compact 58px height) */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--hair-strong)] bg-[var(--panel)] pb-safe shadow-sm"
        aria-label="Navigation mobile"
      >
        <div className="grid grid-cols-5 h-[56px]">
          {MOBILE_TABS.map((t) => {
            const Icon = t.icon;
            const active = t.match.includes(activeTab);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onNavigate({ zone: 'member', tab: t.id })}
                className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer relative min-h-[44px] ${
                  active ? 'text-[var(--cta)] font-semibold' : 'text-[var(--muted)]'
                }`}
              >
                {active && (
                  <span
                    className="absolute top-0 h-[3px] w-8 rounded-b-full bg-[var(--cta)]"
                    aria-hidden="true"
                  />
                )}
                <Icon className="h-[19px] w-[19px] stroke-[1.7]" />
                <span className="text-[11px] leading-none">{t.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
