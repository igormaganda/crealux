import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { AppRoute } from '../../types';
import {
  Button,
  PricePair,
  SectionKicker,
  SkeletonLines,
  StatusPill,
} from '../ui/Primitives';

interface DesignSystemViewProps {
  onNavigate: (route: AppRoute) => void;
}

const TOKENS = [
  { name: '--page', dark: '#FBF5EE', light: '#F6F6F5', role: 'Fond de page (Warm Editorial / App claire)' },
  { name: '--panel', dark: '#FFFFFF', light: '#FFFFFF', role: 'Panneaux / cartes rounded-[20px]' },
  { name: '--cta', dark: '#C8430F', light: '#111113', role: 'Bouton primaire pill (AA blanc 5,1:1)' },
  { name: '--ink', dark: '#2B1D18', light: '#111113', role: 'Encre espresso profonde' },
  { name: '--muted', dark: '#6B5A52', light: '#5B5A56', role: 'Texte atténué (AA+)' },
  { name: '--peach', dark: '#FFE4D2', light: '#FFE4D2', role: 'Pastel Mode & surlignage .cx-hl' },
  { name: '--rose', dark: '#F8D7DE', light: '#F8D7DE', role: 'Pastel Beauté' },
  { name: '--sage', dark: '#DFEADB', light: '#DFEADB', role: 'Pastel Associations' },
  { name: '--sun', dark: '#FBE7B8', light: '#FBE7B8', role: 'Pastel Commerces' },
  { name: '--plum', dark: '#4A2341', light: '#4A2341', role: 'Bandeau Fondateurs éditorial' },
  { name: '--live', dark: '#FF6A2B', light: '#E8561D', role: 'Accent live (bordures & points)' },
  { name: '--danger', dark: '#9F1239', light: '#841B31', role: 'Erreur / refus' },
];

const CONTRAST_MATRIX = [
  { bg: '#FBF5EE (Warm)', fg: '#2B1D18', ratio: '14,8 : 1', verdict: 'OK — AAA' },
  { bg: '#FBF5EE (Warm)', fg: '#6B5A52', ratio: '5,9 : 1', verdict: 'OK — AA' },
  { bg: '#C8430F (CTA)', fg: '#FFFFFF', ratio: '5,1 : 1', verdict: 'OK — AA' },
  { bg: '#4A2341 (Plum)', fg: '#FAF8F4', ratio: '11,6 : 1', verdict: 'OK — AAA' },
  { bg: '#FFE4D2 (Peach)', fg: '#2B1D18', ratio: '12,7 : 1', verdict: 'OK — AAA' },
  { bg: '#FFFFFF', fg: '#9F1239', ratio: '7,8 : 1', verdict: 'OK — AAA' },
];

export function DesignSystemView({ onNavigate }: DesignSystemViewProps) {
  const [previewTheme, setPreviewTheme] = useState<'atelier' | 'light' | 'dark'>('atelier');

  return (
    <div data-theme={previewTheme} className="min-h-screen bg-[var(--page)] text-[var(--ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--hair)] bg-[var(--page)]/95 backdrop-blur-sm">
        <div className="cx-container h-[60px] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate({ zone: 'front', page: 'home' })}
            className="inline-flex items-center gap-2 text-[14px] text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour Créalux
          </button>

          <div className="inline-flex rounded-[8px] border border-[var(--hair-strong)] p-0.5 bg-[var(--panel)]">
            <button
              type="button"
              onClick={() => setPreviewTheme('atelier')}
              className={`h-[32px] px-3 rounded-[6px] font-mono text-[11px] uppercase cursor-pointer ${
                previewTheme === 'atelier'
                  ? 'bg-[var(--ink)] text-[var(--page)]'
                  : 'text-[var(--muted)]'
              }`}
            >
              Atelier (Vitrine)
            </button>
            <button
              type="button"
              onClick={() => setPreviewTheme('light')}
              className={`h-[32px] px-3 rounded-[6px] font-mono text-[11px] uppercase cursor-pointer ${
                previewTheme === 'light'
                  ? 'bg-[var(--ink)] text-[var(--page)]'
                  : 'text-[var(--muted)]'
              }`}
            >
              Clair (App)
            </button>
            <button
              type="button"
              onClick={() => setPreviewTheme('dark')}
              className={`h-[32px] px-3 rounded-[6px] font-mono text-[11px] uppercase cursor-pointer ${
                previewTheme === 'dark'
                  ? 'bg-[var(--ink)] text-[var(--page)]'
                  : 'text-[var(--muted)]'
              }`}
            >
              Sombre (Archive)
            </button>
          </div>
        </div>
      </header>

      <main className="cx-container py-12 space-y-14">
        <section>
          <SectionKicker>Spécification vivante · Atelier lumineux</SectionKicker>
          <h1 className="cx-hero-title mt-3">
            Design System Créalux v3.
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] text-[var(--muted)] leading-relaxed">
            Palette lumineuse ivoire chaud & sable adaptée aux univers créatifs, mode et beauté,
            encre espresso, filets fins 1 px sans ombres, accent terracotta et données vérifiables en Geist Mono.
          </p>
        </section>

        {/* Color Tokens */}
        <section className="space-y-4">
          <SectionKicker>Tokens de couleur (Atelier lumineux / App claire)</SectionKicker>
          <div className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase text-[var(--muted)]">
                  <th className="py-3 px-4 font-medium">Token</th>
                  <th className="py-3 px-4 font-medium">Atelier (Vitrine)</th>
                  <th className="py-3 px-4 font-medium">Clair (App)</th>
                  <th className="py-3 px-4 font-medium">Rôle</th>
                </tr>
              </thead>
              <tbody>
                {TOKENS.map((t) => (
                  <tr key={t.name} className="border-b border-[var(--hair)] last:border-b-0 h-[48px]">
                    <td className="px-4 font-mono text-[12px]">{t.name}</td>
                    <td className="px-4">
                      <span className="inline-flex items-center gap-2 font-mono text-[12px]">
                        <span
                          className="h-4 w-4 rounded-[4px] border border-[var(--hair-strong)]"
                          style={{ backgroundColor: t.dark.replace(' *', '') }}
                        />
                        {t.dark}
                      </span>
                    </td>
                    <td className="px-4">
                      <span className="inline-flex items-center gap-2 font-mono text-[12px]">
                        <span
                          className="h-4 w-4 rounded-[4px] border border-[var(--hair-strong)]"
                          style={{ backgroundColor: t.light.replace(' *', '') }}
                        />
                        {t.light}
                      </span>
                    </td>
                    <td className="px-4 text-[13px] text-[var(--muted)]">{t.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="font-mono text-[11px] text-[var(--muted)]">
            * Valeurs ajustées par rapport à l’extraction brute AdsGoo pour atteindre le contraste WCAG AA ≥ 4,5:1.
          </p>
        </section>

        {/* Components & States */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] p-6 space-y-5">
            <SectionKicker>Boutons & statuts</SectionKicker>
            <div className="flex flex-wrap gap-3">
              <Button variant="primary">Primaire inversé</Button>
              <Button variant="ghost">Fantôme 1 px</Button>
              <Button variant="live">Live (contour)</Button>
              <Button variant="danger">Refus / Erreur</Button>
              <Button variant="primary" disabled>
                Désactivé
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 pt-3 border-t border-[var(--hair)]">
              <StatusPill status="brouillon" />
              <StatusPill status="en_attente" />
              <StatusPill status="valide" />
              <StatusPill status="programme" />
              <StatusPill status="publie" />
              <StatusPill status="echec" />
            </div>
            <div className="pt-3 border-t border-[var(--hair)]">
              <PricePair eur={39} fcfa={25600} size="lg" />
            </div>
          </div>

          <div className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] p-6 space-y-4">
            <SectionKicker>Chargement (skeleton à filets)</SectionKicker>
            <SkeletonLines rows={4} />
          </div>
        </section>

        {/* AA Contrast Matrix */}
        <section className="space-y-4">
          <SectionKicker>Vérification des contrastes (annexe brief)</SectionKicker>
          <div className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[560px]">
              <thead>
                <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase text-[var(--muted)]">
                  <th className="py-3 px-4 font-medium">Fond</th>
                  <th className="py-3 px-4 font-medium">Texte</th>
                  <th className="py-3 px-4 font-medium text-right">Ratio</th>
                  <th className="py-3 px-4 font-medium text-right">Verdict</th>
                </tr>
              </thead>
              <tbody>
                {CONTRAST_MATRIX.map((row) => (
                  <tr key={`${row.bg}-${row.fg}`} className="border-b border-[var(--hair)] last:border-b-0 h-[46px]">
                    <td className="px-4 font-mono text-[12px]">{row.bg}</td>
                    <td className="px-4 font-mono text-[12px]">{row.fg}</td>
                    <td className="px-4 text-right cx-mono-data text-[12px]">{row.ratio}</td>
                    <td className="px-4 text-right font-mono text-[11px] text-[var(--live-text)]">
                      {row.verdict}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
