import { useState } from 'react';
import { Plus, Tag, Trash2 } from 'lucide-react';
import { PromoCodeItem, VerticalId } from '../../types';
import { VERTICALS } from '../../data/crealuxData';
import { Button, Modal, SectionKicker } from '../ui/Primitives';

interface AdminPromoCodesPanelProps {
  promos: PromoCodeItem[];
  onChangePromos: (next: PromoCodeItem[]) => void;
  onToast: (msg: string, tone?: 'neutral' | 'live' | 'danger') => void;
}

export function AdminPromoCodesPanel({
  promos,
  onChangePromos,
  onToast,
}: AdminPromoCodesPanelProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percent' | 'fixed_eur'>('percent');
  const [discountValue, setDiscountValue] = useState(15);
  const [targetVertical, setTargetVertical] = useState<'all' | VerticalId>('all');
  const [maxUses, setMaxUses] = useState(50);
  const [expiresAt, setExpiresAt] = useState('2027-06-30');

  const handleToggle = (id: string) => {
    onChangePromos(
      promos.map((p) => (p.id === id ? { ...p, active: !p.active } : p))
    );
    onToast('Statut du code promo mis à jour.');
  };

  const handleDelete = (id: string, label: string) => {
    onChangePromos(promos.filter((p) => p.id !== id));
    onToast(`Code promo « ${label} » supprimé.`);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!cleanCode) return;
    const item: PromoCodeItem = {
      id: `PRM-${Date.now()}`,
      code: cleanCode,
      discountType,
      discountValue: Math.max(1, discountValue),
      targetVertical,
      uses: 0,
      maxUses: Math.max(1, maxUses),
      expiresAt,
      active: true,
    };
    onChangePromos([item, ...promos]);
    setModalOpen(false);
    setCode('');
    onToast(`Code promo « ${cleanCode} » créé.`, 'live');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <SectionKicker>Remises &amp; campagnes d’acquisition</SectionKicker>
          <p className="text-[13.5px] text-[var(--muted)] mt-0.5">
            Gérez vos codes de réduction saisonniers (Tabaski, Fondateurs, Diaspora) et leur quota
            d’utilisation.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Nouveau code promo
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {promos.map((p) => {
          const pct = Math.min(100, Math.round((p.uses / Math.max(1, p.maxUses)) * 100));
          return (
            <div
              key={p.id}
              className="rounded-[18px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="inline-flex items-center gap-2">
                    <span className="h-9 w-9 rounded-[10px] bg-[var(--peach)] text-[var(--cta)] flex items-center justify-center">
                      <Tag className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="font-mono text-[15px] font-bold text-[var(--ink)]">
                        {p.code}
                      </div>
                      <div className="font-mono text-[10px] uppercase text-[var(--muted)]">
                        {p.targetVertical === 'all'
                          ? 'Tous les secteurs'
                          : VERTICALS[p.targetVertical].label}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                      p.active
                        ? 'bg-[#E2F1E8] text-[#156436]'
                        : 'bg-[var(--page)] text-[var(--muted)] border border-[var(--hair)]'
                    }`}
                  >
                    {p.active ? 'Actif' : 'Pause'}
                  </span>
                </div>

                <div className="text-[22px] font-bold text-[var(--cta)]">
                  {p.discountType === 'percent'
                    ? `−${p.discountValue} %`
                    : `−${p.discountValue} €`}
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-[11px] text-[var(--muted)]">
                    <span>Utilisations</span>
                    <span>
                      {p.uses} / {p.maxUses}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[var(--hover)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--cta)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="font-mono text-[11px] text-[var(--muted)]">
                  Expire le : <span className="text-[var(--ink)]">{p.expiresAt}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--hair)] flex items-center justify-between gap-2">
                <Button variant="ghost" size="sm" onClick={() => handleToggle(p.id)}>
                  {p.active ? 'Mettre en pause' : 'Réactiver'}
                </Button>
                <button
                  type="button"
                  aria-label={`Supprimer ${p.code}`}
                  onClick={() => handleDelete(p.id, p.code)}
                  className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-[10px] border border-[var(--hair-strong)] text-[var(--muted)] hover:text-[var(--danger)] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        title="Créer un code promo SaaS"
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-[12.5px] font-medium mb-1">Code (majuscules)</label>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="TABASKI20"
              className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[14px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Type de remise</label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as 'percent' | 'fixed_eur')}
                className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[13px]"
              >
                <option value="percent">Pourcentage (%)</option>
                <option value="fixed_eur">Montant fixe (€)</option>
              </select>
            </div>
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Valeur</label>
              <input
                type="number"
                min={1}
                value={discountValue}
                onChange={(e) => setDiscountValue(Number(e.target.value))}
                className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[14px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Secteur cible</label>
              <select
                value={targetVertical}
                onChange={(e) => setTargetVertical(e.target.value as 'all' | VerticalId)}
                className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[13px]"
              >
                <option value="all">Tous secteurs</option>
                <option value="beaute">Beauté</option>
                <option value="mode">Mode</option>
                <option value="associations">Associations</option>
                <option value="commerces">Commerces</option>
              </select>
            </div>
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Limite d’usages</label>
              <input
                type="number"
                min={1}
                value={maxUses}
                onChange={(e) => setMaxUses(Number(e.target.value))}
                className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[14px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12.5px] font-medium mb-1">Date d’expiration</label>
            <input
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[13px]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="md" onClick={() => setModalOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" size="md">
              Créer le code
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
