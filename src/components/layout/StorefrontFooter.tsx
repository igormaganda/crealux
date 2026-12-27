import { AppRoute } from '../../types';

export function StorefrontFooter({ onNavigate }: { onNavigate: (route: AppRoute) => void }) {
  return (
    <footer className="border-t border-[var(--hair)] bg-[var(--page)] text-[var(--ink)]">
      <div className="cx-container py-[50px] grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* Narrow brand column (AdsGoo asymmetric footer) */}
        <div className="md:col-span-4 space-y-3">
          <div className="text-[18px] font-semibold tracking-[-0.02em]">Créalux Studio</div>
          <p className="text-[14px] text-[var(--muted)] max-w-xs leading-relaxed">
            Studio de marque et de contenu externalisé. Dakar, Abidjan, Ouagadougou et diaspora.
          </p>
          <p className="font-mono text-[12px] text-[var(--muted-subtle)]">
            Prix affichés en € et FCFA · Validation humaine obligatoire
          </p>
        </div>

        {/* Wide links column */}
        <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--muted)]">
              Secteurs
            </div>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ zone: 'front', page: 'vertical', vertical: 'beaute' })}
                  className="text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  Beauté
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ zone: 'front', page: 'vertical', vertical: 'mode' })}
                  className="text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  Mode & créateurs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ zone: 'front', page: 'vertical', vertical: 'associations' })
                  }
                  className="text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  Associations
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ zone: 'front', page: 'vertical', vertical: 'commerces' })
                  }
                  className="text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  Commerces
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--muted)]">
              Produit
            </div>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ zone: 'front', page: 'reseaux' })}
                  className="text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  Réseaux sociaux & planning
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ zone: 'front', page: 'registre' })}
                  className="text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  Registre des 12 plans
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({
                      zone: 'front',
                      page: 'checkout',
                      vertical: 'beaute',
                      pack: 'croissance',
                    })
                  }
                  className="text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  Checkout Stripe / Wave
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ zone: 'auth', page: 'auth', mode: 'login' })}
                  className="text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  Connexion membre
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--muted)]">
              Espaces démo
            </div>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ zone: 'member', tab: 'dashboard' })}
                  className="text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  Espace membre
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ zone: 'backoffice', section: 'staff' })}
                  className="text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  Console staff
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ zone: 'backoffice', section: 'admin' })}
                  className="text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  Administration
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--muted)]">
              Spécifications
            </div>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ zone: 'system', page: 'design-system' })}
                  className="text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  Design system v3
                </button>
              </li>
              <li className="text-[var(--muted)] font-mono text-[12px]">
                Dakar · Abidjan · Paris
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--hair)]">
        <div className="cx-container py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[12px] text-[var(--muted)]">
          <span>© 2026 Créalux Studio. Tous droits réservés.</span>
          <span className="font-mono">Prix affiché = prix payé · Français (MVP)</span>
        </div>
      </div>
    </footer>
  );
}
