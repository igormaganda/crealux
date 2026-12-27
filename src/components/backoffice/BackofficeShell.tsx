import React from 'react';
import { Activity, ShieldCheck, ArrowLeft, Layers } from 'lucide-react';
import { AppRoute, ViewDataState } from '../../types';

interface BackofficeShellProps {
  section: 'staff' | 'admin';
  viewState: ViewDataState;
  onChangeViewState: (s: ViewDataState) => void;
  onNavigate: (route: AppRoute) => void;
  children: React.ReactNode;
}

export function BackofficeShell({
  section,
  viewState,
  onChangeViewState,
  onNavigate,
  children,
}: BackofficeShellProps) {
  return (
    <div className="min-h-screen bg-[var(--page)] text-[var(--ink)] flex flex-col lg:flex-row">
      {/* Desktop sidebar — deep plum anchor matching Créalux signature accent */}
      <aside
        className="hidden lg:flex lg:w-[252px] lg:flex-col lg:fixed lg:inset-y-0 border-r border-black/20 text-[#FBF5EE]"
        style={{ backgroundColor: 'var(--sidebar-bo)' }}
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
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#F8D7DE]/80">
            Backoffice
          </span>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          <button
            type="button"
            onClick={() => onNavigate({ zone: 'backoffice', section: 'staff' })}
            className={`w-full flex items-center justify-between h-[42px] px-3 rounded-[10px] text-[14px] cursor-pointer ${
              section === 'staff'
                ? 'bg-[var(--sidebar-bo-active)] text-white font-semibold shadow-sm'
                : 'text-[#FBF5EE]/75 hover:bg-white/10 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Activity className={`h-4 w-4 ${section === 'staff' ? 'text-[var(--live)]' : 'opacity-80'}`} />
              Console staff
            </span>
            {section === 'staff' && <span className="h-1.5 w-1.5 rounded-full bg-[var(--live)]" />}
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ zone: 'backoffice', section: 'admin' })}
            className={`w-full flex items-center justify-between h-[42px] px-3 rounded-[10px] text-[14px] cursor-pointer ${
              section === 'admin'
                ? 'bg-[var(--sidebar-bo-active)] text-white font-semibold shadow-sm'
                : 'text-[#FBF5EE]/75 hover:bg-white/10 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <ShieldCheck className={`h-4 w-4 ${section === 'admin' ? 'text-[var(--live)]' : 'opacity-80'}`} />
              Administration
            </span>
            {section === 'admin' && <span className="h-1.5 w-1.5 rounded-full bg-[var(--live)]" />}
          </button>

          <div className="pt-3 mt-3 border-t border-white/10 space-y-1">
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'member', tab: 'dashboard' })}
              className="w-full h-[38px] px-3 rounded-[8px] text-left text-[13px] text-[#FBF5EE]/80 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              Ouvrir espace membre
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'system', page: 'design-system' })}
              className="w-full flex items-center gap-2 h-[38px] px-3 rounded-[8px] text-left text-[13px] text-[#FBF5EE]/80 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5" />
              Design system v3
            </button>
          </div>
        </nav>

        <div className="p-3 border-t border-white/10 bg-black/15">
          <button
            type="button"
            onClick={() => onNavigate({ zone: 'front', page: 'home' })}
            className="w-full flex items-center gap-2 h-[38px] px-3 rounded-[8px] text-[13px] text-[#FBF5EE]/75 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Retour vitrine
          </button>
        </div>
      </aside>

      <div className="flex-1 lg:pl-[252px] flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-[58px] border-b border-[var(--hair-strong)] bg-[var(--panel)] px-4 sm:px-6 flex items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="lg:hidden cx-display text-[16px] font-bold">Créalux</span>
            <span className="lg:hidden text-[var(--hair-strong)]">/</span>
            <span className="text-[14px] lg:text-[16px] font-semibold text-[var(--ink)]">
              {section === 'staff' ? 'Console staff (/staff)' : 'Administration (/admin)'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onNavigate({
                  zone: 'backoffice',
                  section: section === 'staff' ? 'admin' : 'staff',
                })
              }
              className="lg:hidden h-[34px] px-3 rounded-[8px] border border-[var(--hair-strong)] text-[12px] font-mono cursor-pointer"
            >
              {section === 'staff' ? 'Admin' : 'Staff'}
            </button>
            <div className="inline-flex items-center rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] p-0.5">
              {(['populated', 'empty', 'error'] as ViewDataState[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onChangeViewState(s)}
                  className={`h-[28px] px-2.5 rounded-[6px] font-mono text-[10px] uppercase cursor-pointer ${
                    viewState === s
                      ? 'bg-[var(--ink)] text-[var(--page)]'
                      : 'text-[var(--muted)]'
                  }`}
                >
                  {s === 'populated' ? 'Peuplé' : s === 'empty' ? 'Vide' : 'Erreur'}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-20 lg:pb-10 max-w-[1280px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
