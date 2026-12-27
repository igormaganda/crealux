import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppRoute, VerticalId } from '../../types';
import { Button } from '../ui/Primitives';

interface StorefrontHeaderProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

const NAV_ITEMS: { label: string; route: AppRoute; key: string }[] = [
  { label: 'Réseaux sociaux', route: { zone: 'front', page: 'reseaux' }, key: 'reseaux' },
  { label: 'Beauté', route: { zone: 'front', page: 'vertical', vertical: 'beaute' }, key: 'beaute' },
  { label: 'Mode', route: { zone: 'front', page: 'vertical', vertical: 'mode' }, key: 'mode' },
  { label: 'Associations', route: { zone: 'front', page: 'vertical', vertical: 'associations' }, key: 'associations' },
  { label: 'Commerces', route: { zone: 'front', page: 'vertical', vertical: 'commerces' }, key: 'commerces' },
  { label: 'Tarifs', route: { zone: 'front', page: 'registre' }, key: 'registre' },
];

export function StorefrontHeader({ route, onNavigate }: StorefrontHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (key: string) => {
    if (route.zone !== 'front') return false;
    if (route.page === 'reseaux' && key === 'reseaux') return true;
    if (route.page === 'registre' && key === 'registre') return true;
    if (route.page === 'vertical' && route.vertical === (key as VerticalId)) return true;
    return false;
  };

  const handleGo = (target: AppRoute) => {
    setMenuOpen(false);
    onNavigate(target);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--hair)] bg-[var(--page)]/95 backdrop-blur-sm">
      <div className="cx-container flex h-[60px] items-center justify-between gap-8">
        {/* Zone 1: single text wordmark */}
        <button
          type="button"
          onClick={() => handleGo({ zone: 'front', page: 'home' })}
          className="cx-display text-[20px] font-extrabold tracking-[-0.04em] text-[var(--ink)] whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
        >
          <span
            className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--cta)]"
            aria-hidden="true"
          />
          <span>Créalux</span>
        </button>

        {/* Zone 2: concise single-line nav links */}
        <nav className="hidden lg:flex items-center gap-5" aria-label="Navigation principale">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.key);
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleGo(item.route)}
                className={`text-[14px] whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-[var(--ink)] font-medium underline underline-offset-8 decoration-[var(--live)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Auth pills matching reference (+ mobile menu trigger) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleGo({ zone: 'auth', page: 'auth', mode: 'login' })}
            className="hidden sm:inline-flex h-[36px] items-center justify-center rounded-full border border-[var(--hair-strong)] bg-[var(--panel)] px-4 text-[13px] font-medium text-[var(--ink)] hover:bg-[var(--hover)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Connexion
          </button>
          <Button
            variant="primary"
            size="pill"
            onClick={() =>
              handleGo({
                zone: 'auth',
                page: 'auth',
                mode: 'signup',
                vertical: route.zone === 'front' && route.page === 'vertical' ? route.vertical : undefined,
              })
            }
          >
            Commencer
          </Button>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="inline-flex lg:hidden h-[44px] w-[44px] items-center justify-center rounded-[8px] border border-[var(--hair-strong)] text-[var(--ink)] hover:bg-[var(--hover)] cursor-pointer shrink-0"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {menuOpen && (
        <div className="lg:hidden border-t border-[var(--hair)] bg-[var(--panel)]">
          <div className="cx-container py-4 flex flex-col divide-y divide-[var(--hair)]">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleGo(item.route)}
                className="flex h-[48px] items-center justify-between text-left text-[15px] text-[var(--ink)] hover:text-[var(--live-text)] cursor-pointer"
              >
                <span>{item.label}</span>
                {isActive(item.key) && (
                  <span className="font-mono text-[11px] uppercase text-[var(--live-text)]">Actif</span>
                )}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleGo({ zone: 'auth', page: 'auth', mode: 'login' })}
              className="flex h-[48px] items-center justify-between text-left text-[15px] text-[var(--muted)] cursor-pointer"
            >
              <span>Connexion espace membre</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
