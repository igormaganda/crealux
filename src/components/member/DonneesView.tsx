import { useState } from 'react';
import { Check, Download, ShieldCheck, Trash2 } from 'lucide-react';
import { AuditEntry, ViewDataState } from '../../types';
import {
  Button,
  EmptyBlock,
  ErrorBlock,
  Modal,
  SectionKicker,
} from '../ui/Primitives';

interface DonneesViewProps {
  audit: AuditEntry[];
  viewState: ViewDataState;
  onRetry: () => void;
  onToast: (msg: string) => void;
}

export function DonneesView({ audit, viewState, onRetry, onToast }: DonneesViewProps) {
  const [exportState, setExportState] = useState<'idle' | 'preparing' | 'ready'>('idle');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmWord, setConfirmWord] = useState('');
  const [consentNews, setConsentNews] = useState(false);
  const [consentAudit, setConsentAudit] = useState(true);

  if (viewState === 'error') return <ErrorBlock onRetry={onRetry} />;

  const handleExport = () => {
    setExportState('preparing');
    window.setTimeout(() => {
      setExportState('ready');
      onToast('Archive RGPD prête au téléchargement (JSON + médias).');
    }, 800);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <SectionKicker>Conformité RGPD · Maîtrise totale</SectionKicker>
          <h1 className="cx-h2 mt-1">Données &amp; traçabilité</h1>
        </div>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--muted)]">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--cta)]" />
          {audit.length} événement(s) tracé(s)
        </span>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Export */}
        <section className="rounded-[18px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="h-10 w-10 rounded-[12px] bg-[var(--peach)] text-[var(--cta)] flex items-center justify-center">
                <Download className="h-5 w-5" />
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase border ${
                  exportState === 'ready'
                    ? 'bg-[#E2F1E8] text-[#156436] border-[#156436]/20'
                    : exportState === 'preparing'
                    ? 'bg-[var(--sun)] text-[var(--ink)] border-[var(--hair-strong)]'
                    : 'bg-[var(--page)] text-[var(--muted)] border-[var(--hair)]'
                }`}
              >
                {exportState === 'idle'
                  ? 'Non demandé'
                  : exportState === 'preparing'
                  ? 'Préparation…'
                  : 'Archive prête'}
              </span>
            </div>
            <div>
              <h2 className="text-[17px] font-semibold text-[var(--ink)]">Exporter mes données</h2>
              <p className="mt-1 text-[13px] text-[var(--muted)] leading-relaxed">
                Récupérez votre charte (toutes versions), vos médias, campagnes, plannings et le
                journal d’audit complet au format JSON + médias.
              </p>
            </div>
          </div>
          <Button
            variant="primary"
            size="md"
            fullWidth
            onClick={handleExport}
            disabled={exportState === 'preparing'}
          >
            {exportState === 'ready' ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
            {exportState === 'ready' ? 'Télécharger à nouveau' : 'Préparer l’export RGPD'}
          </Button>
        </section>

        {/* Delete */}
        <section className="rounded-[18px] border border-[var(--danger)]/45 bg-[var(--panel)] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="h-10 w-10 rounded-[12px] bg-[#FDECEF] text-[var(--danger)] flex items-center justify-center">
                <Trash2 className="h-5 w-5" />
              </span>
              <span className="rounded-full bg-[#FDECEF] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--danger)] border border-[var(--danger)]/20">
                Irréversible
              </span>
            </div>
            <div>
              <h2 className="text-[17px] font-semibold text-[var(--ink)]">Supprimer le compte</h2>
              <p className="mt-1 text-[13px] text-[var(--muted)] leading-relaxed">
                Action définitive avec double confirmation. Toutes vos chartes, médias et historiques
                sont effacés sous 7 jours (hors conservation légale des factures).
              </p>
            </div>
          </div>
          <Button variant="danger" size="md" fullWidth onClick={() => setDeleteOpen(true)}>
            <Trash2 className="h-4 w-4" />
            Demander la suppression
          </Button>
        </section>
      </div>

      {/* Consents */}
      <section className="rounded-[18px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 space-y-3">
        <SectionKicker>Consentements &amp; préférences</SectionKicker>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <label className="flex items-start justify-between gap-4 rounded-[12px] border border-[var(--hair)] bg-[var(--page)] p-4 cursor-pointer">
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Journal d’audit de validation humaine
              </div>
              <div className="text-[12.5px] text-[var(--muted)] mt-0.5 leading-relaxed">
                Trace l’auteur et l’heure exacte de chaque accord avant publication.
              </div>
            </div>
            <input
              type="checkbox"
              checked={consentAudit}
              onChange={(e) => setConsentAudit(e.target.checked)}
              className="h-5 w-5 mt-0.5 accent-[var(--cta)] shrink-0"
            />
          </label>
          <label className="flex items-start justify-between gap-4 rounded-[12px] border border-[var(--hair)] bg-[var(--page)] p-4 cursor-pointer">
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Lettre produit trimestrielle
              </div>
              <div className="text-[12.5px] text-[var(--muted)] mt-0.5 leading-relaxed">
                Désactivé par défaut. Aucun démarchage sans votre accord explicite.
              </div>
            </div>
            <input
              type="checkbox"
              checked={consentNews}
              onChange={(e) => {
                setConsentNews(e.target.checked);
                onToast('Préférence de consentement mise à jour.');
              }}
              className="h-5 w-5 mt-0.5 accent-[var(--cta)] shrink-0"
            />
          </label>
        </div>
      </section>

      {/* Audit log — Desktop table + Mobile stacked cards */}
      <section className="space-y-3">
        <SectionKicker>Journal d’audit lisible</SectionKicker>
        {viewState === 'empty' ? (
          <EmptyBlock
            title="Aucune entrée d’audit"
            message="Toutes les validations, changements de charte et paiements s’inscriront ici avec un horodatage monospace."
          />
        ) : (
          <>
            <div className="hidden md:block rounded-[16px] border border-[var(--hair-strong)] bg-[var(--panel)] overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--muted)]">
                    <th className="py-3.5 px-4 font-medium">Horodatage</th>
                    <th className="py-3.5 px-4 font-medium">ID</th>
                    <th className="py-3.5 px-4 font-medium">Action</th>
                    <th className="py-3.5 px-4 font-medium">Auteur</th>
                    <th className="py-3.5 px-4 font-medium">Détail</th>
                  </tr>
                </thead>
                <tbody>
                  {audit.map((entry) => (
                    <tr
                      key={entry.id}
                      className="border-b border-[var(--hair)] last:border-b-0 hover:bg-[var(--hover)]"
                    >
                      <td className="py-3 px-4 cx-mono-data text-[12px] text-[var(--muted)] whitespace-nowrap">
                        {entry.timestamp}
                      </td>
                      <td className="py-3 px-4 cx-mono-data text-[12px]">{entry.id}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex rounded-full bg-[var(--surface-soft)] border border-[var(--hair)] px-2.5 py-0.5 font-mono text-[10px] uppercase text-[var(--ink)]">
                          {entry.action}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[13px] font-medium">{entry.actor}</td>
                      <td className="py-3 px-4 text-[13px] text-[var(--muted)]">{entry.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden space-y-2.5">
              {audit.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-[14px] border border-[var(--hair-strong)] bg-[var(--panel)] p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex rounded-full bg-[var(--surface-soft)] border border-[var(--hair)] px-2.5 py-0.5 font-mono text-[10px] uppercase text-[var(--ink)]">
                      {entry.action}
                    </span>
                    <span className="cx-mono-data text-[11px] text-[var(--muted)] shrink-0">
                      {entry.id}
                    </span>
                  </div>
                  <p className="text-[13px] text-[var(--ink)] leading-snug">{entry.detail}</p>
                  <div className="pt-2 border-t border-[var(--hair)] flex items-center justify-between gap-2 text-[11px] font-mono text-[var(--muted)]">
                    <span>{entry.actor}</span>
                    <span>{entry.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <Modal
        open={deleteOpen}
        title="Double confirmation de suppression"
        onClose={() => setDeleteOpen(false)}
      >
        <div className="space-y-4">
          <ul className="list-disc pl-5 text-[14px] text-[var(--muted)] space-y-1">
            <li>Suppression de toutes les versions de charte et médias importés.</li>
            <li>Arrêt immédiat des publications programmées non envoyées.</li>
            <li>Conservation légale minimale des factures selon la réglementation.</li>
          </ul>
          <div>
            <label className="block text-[13px] font-medium mb-1.5">
              Tapez <span className="font-mono">SUPPRIMER</span> pour confirmer
            </label>
            <input
              type="text"
              value={confirmWord}
              onChange={(e) => setConfirmWord(e.target.value)}
              className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[14px]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="md" onClick={() => setDeleteOpen(false)}>
              Annuler
            </Button>
            <Button
              variant="danger"
              size="md"
              disabled={confirmWord !== 'SUPPRIMER'}
              onClick={() => {
                setDeleteOpen(false);
                setConfirmWord('');
                onToast('Simulation : demande de suppression enregistrée dans l’audit.');
              }}
            >
              Confirmer définitivement
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
