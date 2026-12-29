import { useState } from 'react';
import { ArrowLeft, Check, Info, ShieldCheck } from 'lucide-react';
import { AppRoute, VerticalId } from '../../types';
import { IMAGES, VERTICALS } from '../../data/crealuxData';
import { SocialBrandGlyph, SocialGlyphId } from '../storefront/SocialEcosystemSection';
import { Button, SectionKicker } from '../ui/Primitives';

interface AuthViewProps {
  initialMode: 'login' | 'signup';
  initialVertical?: VerticalId;
  onNavigate: (route: AppRoute) => void;
  onAuthenticate: (vertical: VerticalId, mode: 'login' | 'signup') => void;
}

const AUTH_GLYPHS: SocialGlyphId[] = ['facebook', 'instagram', 'tiktok', 'whatsapp', 'telegram'];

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
      <div className="border-b border-[var(--hair)] bg-[var(--panel)]/80 backdrop-blur-sm">
        <div className="cx-container h-[60px] flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate({ zone: 'front', page: 'home' })}
            className="text-[17px] font-bold tracking-[-0.02em] cursor-pointer"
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

      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:py-12">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-[24px] border border-[var(--hair-strong)] bg-[var(--panel)] overflow-hidden shadow-lg">
          {/* Left editorial brand panel (desktop) */}
          <aside
            className="hidden lg:flex lg:col-span-5 flex-col justify-between p-7 text-[#FBF5EE]"
            style={{
              background:
                'radial-gradient(circle at 85% 12%, rgba(255,106,43,0.24), transparent 46%), linear-gradient(160deg, #2D1728 0%, #241712 100%)',
            }}
          >
            <div className="space-y-4">
              <div className="flex items-center -space-x-1.5">
                {AUTH_GLYPHS.map((gid) => (
                  <span
                    key={gid}
                    className="h-7 w-7 rounded-full bg-white/10 border border-white/20 flex items-center justify-center"
                  >
                    <SocialBrandGlyph id={gid} className="h-4 w-4" />
                  </span>
                ))}
              </div>
              <h2 className="text-[24px] font-bold leading-snug text-[#FBF5EE]">
                Publiez sans effort pour attirer plus de clients.
              </h2>
              <ul className="space-y-2.5 text-[13.5px] text-[#FBF5EE]/85 pt-1">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#FF9E70] shrink-0" />
                  <span>3 formats calibrés (FB, IG, TikTok)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#FF9E70] shrink-0" />
                  <span>Validation humaine sur WhatsApp / Telegram</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#FF9E70] shrink-0" />
                  <span>Prix fixe en € et FCFA</span>
                </li>
              </ul>
            </div>

            <div className="space-y-3 pt-6">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="aspect-[4/3] rounded-[12px] overflow-hidden border border-white/15">
                  <img
                    src={IMAGES.campaignSerum}
                    alt="Aperçu visuel campagne beauté"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="aspect-[4/3] rounded-[12px] overflow-hidden border border-white/15">
                  <img
                    src={IMAGES.campaignKorite}
                    alt="Aperçu visuel campagne fête"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[10.5px] text-[#FBF5EE]/65">
                <ShieldCheck className="h-3.5 w-3.5 text-[#8DF0B2]" />
                <span>Aucune publication sans votre accord</span>
              </div>
            </div>
          </aside>

          {/* Right: Auth form */}
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-6">
            <div>
              <SectionKicker>
                {mode === 'signup' ? `Inscription · ${VERTICALS[vertical].monoLabel}` : 'Espace membre'}
              </SectionKicker>
              <h1 className="cx-h2 mt-2">
                {mode === 'signup' ? 'Créer votre espace.' : 'Se connecter.'}
              </h1>
            </div>

            <div className="grid grid-cols-2 rounded-[10px] border border-[var(--hair-strong)] p-1 bg-[var(--page)]">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setNeutralMsg(null);
                }}
                className={`h-[38px] rounded-[8px] text-[13px] font-medium cursor-pointer transition-colors ${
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
                className={`h-[38px] rounded-[8px] text-[13px] font-medium cursor-pointer transition-colors ${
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
                  className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3.5 text-[14px] text-[var(--ink)] font-mono focus:border-[var(--cta)] focus:outline-none"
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
                  className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3.5 text-[14px] text-[var(--ink)] focus:border-[var(--cta)] focus:outline-none"
                />
              </div>

              {mode === 'signup' && (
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
                      className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[14px] text-[var(--ink)] focus:border-[var(--cta)] focus:outline-none"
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
                      className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[14px] text-[var(--ink)] focus:border-[var(--cta)] focus:outline-none"
                    >
                      <option value="beaute">Beauté</option>
                      <option value="mode">Mode &amp; créateurs</option>
                      <option value="associations">Associations</option>
                      <option value="commerces">Commerces</option>
                    </select>
                  </div>
                </div>
              )}

              {neutralMsg && (
                <div className="flex items-start gap-2.5 rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] p-3 text-[13px] text-[var(--muted)]">
                  <Info className="h-4 w-4 shrink-0 mt-0.5 text-[var(--ink)]" />
                  <span>{neutralMsg}</span>
                </div>
              )}

              <Button type="submit" variant="primary" size="md" fullWidth>
                {mode === 'signup' ? 'Créer mon compte et ouvrir le kit' : 'Accéder à l’espace membre'}
              </Button>
            </form>

            <div className="border-t border-[var(--hair)] pt-4 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--muted)]">
              <span className="font-mono">Message anti-énumération actif</span>
              <button
                type="button"
                onClick={() => onAuthenticate(vertical, 'login')}
                className="font-medium text-[var(--ink)] underline underline-offset-4 hover:text-[var(--cta)] cursor-pointer"
              >
                Entrer en démo
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
