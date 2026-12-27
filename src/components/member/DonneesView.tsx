import { useState } from 'react';
import { Download, Trash2, Check } from 'lucide-react';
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
      <div>
        <SectionKicker>Conformité RGPD</SectionKicker>
        <h1 className="cx-h2 mt-1">Données & traçabilité</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Export */}
        <section className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-[16px] font-semibold">Exporter mes données</h2>
            <p className="mt-1 text-[13px] text-[var(--muted)] leading-relaxed">
              Récupérez votre charte (toutes versions), vos médias, campagnes, plannings et le
              journal d’audit complet.
            </p>
          </div>
          <div className="font-mono text-[12px] text-[var(--muted)]">
            ÉTAT :{' '}
            <span className={exportState === 'ready' ? 'text-[var(--live-text)]' : 'text-[var(--ink)]'}>
              {exportState === 'idle'
                ? 'NON DEMANDÉ'
                : exportState === 'preparing'
                ? 'PRÉPARATION EN COURS…'
                : 'ARCHIVE PRÊTE'}
            </span>
          </div>
          <Button variant="primary" size="md" onClick={handleExport} disabled={exportState === 'preparing'}>
            {exportState === 'ready' ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
            {exportState === 'ready' ? 'Télécharger à nouveau' : 'Préparer l’export RGPD'}
          </Button>
        </section>

        {/* Delete */}
        <section className="rounded-[12px] border border-[var(--danger)] bg-[var(--panel)] p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-[16px] font-semibold text-[var(--ink)]">Supprimer le compte</h2>
            <p className="mt-1 text-[13px] text-[var(--muted)] leading-relaxed">
              Action définitive avec double confirmation. Toutes vos chartes, médias et historiques
              sont effacés sous 7 jours.
            </p>
          </div>
          <Button variant="danger" size="md" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="h-4 w-4" />
            Demander la suppression
          </Button>
        </section>
      </div>

      {/* Consents */}
      <section className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] p-5 sm:p-6 space-y-3">
        <SectionKicker>Consentements</SectionKicker>
        <div className="divide-y divide-[var(--hair)]">
          <label className="flex items-center justify-between gap-4 py-3 cursor-pointer">
            <div>
              <div className="text-[14px] font-medium">Journal d’audit de validation humaine</div>
              <div className="text-[12px] text-[var(--muted)]">
                Requis pour tracer l’auteur et l’heure de chaque validation avant publication.
              </div>
            </div>
            <input
              type="checkbox"
              checked={consentAudit}
              onChange={(e) => setConsentAudit(e.target.checked)}
              className="h-5 w-5 accent-[var(--live)]"
            />
          </label>
          <label className="flex items-center justify-between gap-4 py-3 cursor-pointer">
            <div>
              <div className="text-[14px] font-medium">Lettre produit trimestrielle</div>
              <div className="text-[12px] text-[var(--muted)]">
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
              className="h-5 w-5 accent-[var(--live)]"
            />
          </label>
        </div>
      </section>

      {/* Audit log */}
      <section className="space-y-3">
        <SectionKicker>Journal d’audit lisible</SectionKicker>
        {viewState === 'empty' ? (
          <EmptyBlock
            title="Aucune entrée d’audit"
            message="Toutes les validations, changements de charte et paiements s’inscriront ici avec un horodatage monospace."
          />
        ) : (
          <div className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase text-[var(--muted)]">
                  <th className="py-3 px-4 font-medium">Horodatage</th>
                  <th className="py-3 px-4 font-medium">ID</th>
                  <th className="py-3 px-4 font-medium">Action</th>
                  <th className="py-3 px-4 font-medium">Auteur</th>
                  <th className="py-3 px-4 font-medium">Détail</th>
                </tr>
              </thead>
              <tbody>
                {audit.map((entry) => (
                  <tr
                    key={entry.id}
                    className="border-b border-[var(--hair)] last:border-b-0 min-h-[48px]"
                  >
                    <td className="py-3 px-4 cx-mono-data text-[12px] text-[var(--muted)] whitespace-nowrap">
                      {entry.timestamp}
                    </td>
                    <td className="py-3 px-4 cx-mono-data text-[12px]">{entry.id}</td>
                    <td className="py-3 px-4 font-mono text-[11px] uppercase text-[var(--ink)]">
                      {entry.action}
                    </td>
                    <td className="py-3 px-4 text-[13px]">{entry.actor}</td>
                    <td className="py-3 px-4 text-[13px] text-[var(--muted)]">{entry.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
              className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[14px]"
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
