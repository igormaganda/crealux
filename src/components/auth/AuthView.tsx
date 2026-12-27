import { useState } from 'react';
import { ArrowLeft, Info } from 'lucide-react';
import { AppRoute, VerticalId } from '../../types';
import { VERTICALS } from '../../data/crealuxData';
import { Button, SectionKicker } from '../ui/Primitives';

interface AuthViewProps {
  initialMode: 'login' | 'signup';
  initialVertical?: VerticalId;
  onNavigate: (route: AppRoute) => void;
  onAuthenticate: (vertical: VerticalId, mode: 'login' | 'signup') => void;
}

export function AuthView({
  initialMode,
  initialVertical,
  onNavigate,
  onAuthenticate,
}: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [country, setCountry] = useState('Sénégal');
  const [vertical, setVertical] = useState<VerticalId>(initialVertical || 'beaute');
  const [neutralMsg, setNeutralMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || password.length < 4) {
      setNeutralMsg(
        'Vérifiez votre email et votre mot de passe (4 caractères minimum pour ce prototype). Aucun indice sur l’existence du compte n’est affiché.'
      );
      return;
    }
    setNeutralMsg(
      'Demande traitée de façon standardisée. Redirection vers votre espace Créalux…'
    );
    window.setTimeout(() => {
      onAuthenticate(vertical, mode);
    }, 350);
  };

  return (
    <div className="min-h-screen bg-[var(--page)] text-[var(--ink)] flex flex-col">
      <div className="border-b border-[var(--hair)]">
        <div className="cx-container h-[60px] flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate({ zone: 'front', page: 'home' })}
            className="text-[17px] font-semibold tracking-[-0.02em] cursor-pointer"
          >
            Créalux
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ zone: 'front', page: 'home' })}
            className="inline-flex items-center gap-1.5 text-[13px] text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour vitrine
          </button>
        </div>
      </div>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-6 sm:p-8 space-y-6">
          <div>
            <SectionKicker>
              {mode === 'signup' ? `Inscription · ${VERTICALS[vertical].monoLabel}` : 'Espace membre'}
            </SectionKicker>
            <h1 className="cx-h2 mt-2">
              {mode === 'signup' ? 'Créer votre espace.' : 'Se connecter.'}
            </h1>
          </div>

          <div className="grid grid-cols-2 rounded-[8px] border border-[var(--hair-strong)] p-1 bg-[var(--page)]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setNeutralMsg(null);
              }}
              className={`h-[38px] rounded-[6px] text-[13px] font-medium cursor-pointer ${
                mode === 'login'
                  ? 'bg-[var(--ink)] text-[var(--page)]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Connexion
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setNeutralMsg(null);
              }}
              className={`h-[38px] rounded-[6px] text-[13px] font-medium cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[var(--ink)] text-[var(--page)]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Inscription
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="auth-email"
                className="block text-[13px] font-medium text-[var(--ink)] mb-1.5"
              >
                Adresse email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@votre-marque.sn"
                className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3.5 text-[14px] text-[var(--ink)] font-mono focus:border-[var(--live)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-[13px] font-medium text-[var(--ink)] mb-1.5"
              >
                Mot de passe
              </label>
              <input
                id="auth-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3.5 text-[14px] text-[var(--ink)] focus:border-[var(--live)] focus:outline-none"
              />
            </div>

            {mode === 'signup' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="auth-country"
                      className="block text-[13px] font-medium text-[var(--ink)] mb-1.5"
                    >
                      Pays principal
                    </label>
                    <select
                      id="auth-country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[14px] text-[var(--ink)] focus:border-[var(--live)] focus:outline-none"
                    >
                      <option value="Sénégal">Sénégal</option>
                      <option value="Côte d’Ivoire">Côte d’Ivoire</option>
                      <option value="Burkina Faso">Burkina Faso</option>
                      <option value="France">France</option>
                      <option value="Belgique">Belgique</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-vertical"
                      className="block text-[13px] font-medium text-[var(--ink)] mb-1.5"
                    >
                      Secteur
                    </label>
                    <select
                      id="auth-vertical"
                      value={vertical}
                      onChange={(e) => setVertical(e.target.value as VerticalId)}
                      className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[14px] text-[var(--ink)] focus:border-[var(--live)] focus:outline-none"
                    >
                      <option value="beaute">Beauté</option>
                      <option value="mode">Mode & créateurs</option>
                      <option value="associations">Associations</option>
                      <option value="commerces">Commerces</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {neutralMsg && (
              <div className="flex items-start gap-2.5 rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] p-3 text-[13px] text-[var(--muted)]">
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-[var(--ink)]" />
                <span>{neutralMsg}</span>
              </div>
            )}

            <Button type="submit" variant="primary" size="md" fullWidth>
              {mode === 'signup' ? 'Créer mon compte et ouvrir le kit' : 'Accéder à l’espace membre'}
            </Button>
          </form>

          <div className="border-t border-[var(--hair)] pt-4 flex items-center justify-between text-[12px] text-[var(--muted)]">
            <span className="font-mono">Message anti-énumération actif</span>
            <button
              type="button"
              onClick={() => onAuthenticate(vertical, 'login')}
              className="underline underline-offset-4 hover:text-[var(--ink)] cursor-pointer"
            >
              Entrer en démo
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
