import { useState } from 'react';
import { Plus, Sparkles, Check, Calendar } from 'lucide-react';
import { CampaignItem, ChannelId, TimezoneId, ViewDataState } from '../../types';
import { TIMEZONE_LABELS } from '../../data/crealuxData';
import {
  Button,
  EmptyBlock,
  ErrorBlock,
  Modal,
  NeutralVisualThumb,
  SectionKicker,
  StatusPill,
} from '../ui/Primitives';

interface CampagnesViewProps {
  campaigns: CampaignItem[];
  brandName: string;
  viewState: ViewDataState;
  onRetry: () => void;
  onAddCampaign: (item: CampaignItem) => void;
  onUpdateCampaign: (id: string, patch: Partial<CampaignItem>) => void;
  onToast: (msg: string) => void;
}

export function CampagnesView({
  campaigns,
  brandName,
  viewState,
  onRetry,
  onAddCampaign,
  onUpdateCampaign,
  onToast,
}: CampagnesViewProps) {
  const [selectedId, setSelectedId] = useState<string>(campaigns[0]?.id || '');
  const [createOpen, setCreateOpen] = useState(false);

  const [name, setName] = useState('');
  const [objective, setObjective] = useState('');
  const [brief, setBrief] = useState('');
  const [tone, setTone] = useState('Sobre et précis');
  const [channel, setChannel] = useState<ChannelId>('Instagram');
  const [engineMode, setEngineMode] = useState<'IA' | 'REPLI DÉTERMINISTE'>('IA');

  const [schedDate, setSchedDate] = useState('2027-01-20T10:00');
  const [schedTz, setSchedTz] = useState<TimezoneId>('Africa/Dakar');

  if (viewState === 'error') return <ErrorBlock onRetry={onRetry} />;

  const selected = campaigns.find((c) => c.id === selectedId) || campaigns[0] || null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const item: CampaignItem = {
      id: `cmp-${Date.now()}`,
      name: name.trim(),
      objective: objective.trim() || 'Annoncer un temps fort',
      brief: brief.trim() || 'Présentation fidèle à la charte client.',
      tone,
      channel,
      status: 'en_attente',
      engine: engineMode,
      generatedCopy:
        engineMode === 'IA'
          ? `${name.trim()} — ${objective.trim() || 'disponible dès cette semaine'}. ${brief.trim()}`
          : `[Gabarit déterministe] ${name.trim()} : ${objective.trim() || 'découvrez notre nouveauté'}. Contactez ${brandName} pour réserver.`,
      rendersCount: 2,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onAddCampaign(item);
    setSelectedId(item.id);
    setCreateOpen(false);
    setName('');
    setObjective('');
    setBrief('');
    onToast(`Campagne créée (${engineMode}) — en attente de validation.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <SectionKicker>Création guidée</SectionKicker>
          <h1 className="cx-h2 mt-1">Campagnes</h1>
        </div>
        <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Nouvelle campagne
        </Button>
      </div>

      {viewState === 'empty' || campaigns.length === 0 ? (
        <EmptyBlock
          title="Aucune campagne active"
          message="Décrivez un brief court, choisissez le canal et générez vos rendus et textes en toute transparence (IA ou repli déterministe)."
          actionLabel="Créer une campagne"
          onAction={() => setCreateOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* List */}
          <div className="lg:col-span-5 space-y-2.5">
            {campaigns.map((c) => {
              const active = selected?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full rounded-[12px] border p-4 text-left cursor-pointer space-y-2 bg-[var(--panel)] ${
                    active ? 'border-[var(--live)]' : 'border-[var(--hair)] hover:bg-[var(--hover)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <StatusPill status={c.status} />
                    <span
                      className={`font-mono text-[10px] uppercase ${
                        c.engine === 'IA' ? 'text-[var(--live-text)]' : 'text-[var(--flag)]'
                      }`}
                    >
                      {c.engine}
                    </span>
                  </div>
                  <div className="text-[15px] font-semibold text-[var(--ink)]">{c.name}</div>
                  <div className="text-[13px] text-[var(--muted)] line-clamp-2">{c.objective}</div>
                  <div className="font-mono text-[11px] text-[var(--muted)]">
                    {c.channel} · {c.rendersCount} rendus · {c.createdAt}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail */}
          {selected && (
            <div className="lg:col-span-7 rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--hair)] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <StatusPill status={selected.status} />
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase ${
                        selected.engine === 'IA'
                          ? 'border-[var(--hair-strong)] text-[var(--ink)]'
                          : 'border-[var(--flag)] text-[var(--flag)]'
                      }`}
                    >
                      GÉNÉRATION : {selected.engine}
                    </span>
                  </div>
                  <h2 className="cx-h3">{selected.name}</h2>
                  <p className="text-[13px] text-[var(--muted)] mt-1">{selected.objective}</p>
                </div>
                <span className="font-mono text-[12px] text-[var(--muted)]">
                  {selected.channel}
                </span>
              </div>

              {/* Generated renders grid */}
              <div className="grid grid-cols-2 gap-3">
                <NeutralVisualThumb
                  tone="terracotta"
                  title={selected.name}
                  format={`${selected.channel} · 1:1`}
                  brandLabel={brandName}
                />
                <NeutralVisualThumb
                  tone="cream"
                  title={selected.objective}
                  format="Slide 2 · Charte client"
                  brandLabel={brandName}
                />
              </div>

              {/* Copy block */}
              <div className="rounded-[10px] border border-[var(--hair)] bg-[var(--page)] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase text-[var(--muted)]">
                    Copy générée ({selected.engine})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const nextEngine =
                        selected.engine === 'IA' ? 'REPLI DÉTERMINISTE' : 'IA';
                      onUpdateCampaign(selected.id, {
                        engine: nextEngine,
                        generatedCopy:
                          nextEngine === 'REPLI DÉTERMINISTE'
                            ? `[Repli déterministe vérifié] ${selected.name} : ${selected.objective}. Disponible chez ${brandName}.`
                            : `${selected.name}. ${selected.brief} Réservez dès maintenant auprès de ${brandName}.`,
                      });
                      onToast(`Mode affiché : ${nextEngine}`);
                    }}
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--ink)] underline underline-offset-4 cursor-pointer"
                  >
                    <Sparkles className="h-3 w-3" />
                    Basculer IA / Repli
                  </button>
                </div>
                <p className="text-[14px] text-[var(--ink)] leading-relaxed">
                  {selected.generatedCopy}
                </p>
              </div>

              {/* Validation & Scheduling */}
              <div className="border-t border-[var(--hair)] pt-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="datetime-local"
                    value={schedDate}
                    onChange={(e) => setSchedDate(e.target.value)}
                    aria-label="Date et heure"
                    className="h-[44px] rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[12px]"
                  />
                  <select
                    value={schedTz}
                    onChange={(e) => setSchedTz(e.target.value as TimezoneId)}
                    aria-label="Fuseau"
                    className="h-[44px] rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[12px]"
                  >
                    {Object.entries(TIMEZONE_LABELS).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={() => {
                      onUpdateCampaign(selected.id, { status: 'valide' });
                      onToast(`Campagne validée — ${selected.name}.`);
                    }}
                  >
                    <Check className="h-4 w-4" />
                    Valider la copy
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => {
                      onUpdateCampaign(selected.id, {
                        status: 'programme',
                        scheduledAt: schedDate,
                        timezone: schedTz,
                      });
                      onToast(
                        `Campagne programmée (${schedDate.replace('T', ' ')} · ${TIMEZONE_LABELS[schedTz]}).`
                      );
                    }}
                  >
                    <Calendar className="h-4 w-4" />
                    Programmer
                  </Button>
                </div>
                {selected.scheduledAt && (
                  <div className="font-mono text-[11px] text-[var(--muted)]">
                    Programmée : {selected.scheduledAt.replace('T', ' ')} ·{' '}
                    {selected.timezone ? TIMEZONE_LABELS[selected.timezone] : ''}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Creation Modal */}
      <Modal
        open={createOpen}
        title="Nouvelle campagne guidée"
        onClose={() => setCreateOpen(false)}
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium mb-1.5">Nom de la campagne</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex. Offre spéciale Korité"
              className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[14px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium mb-1.5">Objectif principal</label>
            <input
              type="text"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="Ex. Générer 15 réservations par message privé"
              className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[14px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium mb-1.5">Brief court</label>
            <textarea
              rows={3}
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Détails produit, prix en €/FCFA, lieux de livraison…"
              className="w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] p-3 text-[14px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-medium mb-1.5">Canal</label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value as ChannelId)}
                className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[14px]"
              >
                <option>Instagram</option>
                <option>TikTok</option>
                <option>Facebook</option>
                <option>LinkedIn</option>
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-medium mb-1.5">Ton</label>
              <input
                type="text"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[14px]"
              />
            </div>
          </div>
          <div>
            <label className="block text-[13px] font-medium mb-1.5">
              Mode de génération (affiché honnêtement)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['IA', 'REPLI DÉTERMINISTE'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setEngineMode(m)}
                  className={`h-[44px] rounded-[8px] border font-mono text-[11px] uppercase cursor-pointer ${
                    engineMode === m
                      ? 'border-[var(--live)] bg-[var(--hover)] text-[var(--ink)] font-medium'
                      : 'border-[var(--hair-strong)] text-[var(--muted)]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" size="md" onClick={() => setCreateOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" size="md">
              Générer la campagne
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
