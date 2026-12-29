import { useState } from 'react';
import { Plus, Sparkles, Check, Calendar } from 'lucide-react';
import { CampaignItem, ChannelId, SocialConnector, TimezoneId, ViewDataState } from '../../types';
import { TIMEZONE_LABELS } from '../../data/crealuxData';
import {
  ALL_CHANNELS,
  CAMPAIGN_VISUAL_PRESETS,
  DEFAULT_CAMPAIGN_CHANNELS,
  PLATFORM_SPECS,
  buildDeliverablesForCampaign,
  getCampaignImage,
  normalizeCampaign,
} from '../../utils/campaignFormats';
import { SocialBrandGlyph } from '../storefront/SocialEcosystemSection';
import { CampaignPostVisuals } from '../shared/CampaignPostVisuals';
import {
  Button,
  EmptyBlock,
  ErrorBlock,
  Modal,
  SectionKicker,
  StatusPill,
} from '../ui/Primitives';

interface CampagnesViewProps {
  campaigns: CampaignItem[];
  connectors?: SocialConnector[];
  brandName: string;
  viewState: ViewDataState;
  onRetry: () => void;
  onAddCampaign: (item: CampaignItem) => void;
  onUpdateCampaign: (id: string, patch: Partial<CampaignItem>) => void;
  onToast: (msg: string) => void;
}

export function CampagnesView({
  campaigns,
  connectors,
  brandName,
  viewState,
  onRetry,
  onAddCampaign,
  onUpdateCampaign,
  onToast,
}: CampagnesViewProps) {
  const normalizedCampaigns = campaigns.map((c) => normalizeCampaign(c, connectors));
  const [selectedId, setSelectedId] = useState<string>(normalizedCampaigns[0]?.id || '');
  const [createOpen, setCreateOpen] = useState(false);

  const [name, setName] = useState('');
  const [objective, setObjective] = useState('');
  const [brief, setBrief] = useState('');
  const [tone, setTone] = useState('Sobre et précis');
  const [channels, setChannels] = useState<ChannelId[]>([...DEFAULT_CAMPAIGN_CHANNELS]);
  const [isPromo, setIsPromo] = useState(false);
  const [autoPublish, setAutoPublish] = useState(true);
  const [engineMode, setEngineMode] = useState<'IA' | 'REPLI DÉTERMINISTE'>('IA');
  const [imageUrl, setImageUrl] = useState<string>(CAMPAIGN_VISUAL_PRESETS[0].url);

  const [schedDate, setSchedDate] = useState('2027-01-20T10:00');
  const [schedTz, setSchedTz] = useState<TimezoneId>('Africa/Dakar');

  if (viewState === 'error') return <ErrorBlock onRetry={onRetry} />;

  const selected =
    normalizedCampaigns.find((c) => c.id === selectedId) || normalizedCampaigns[0] || null;

  const toggleCreateChannel = (ch: ChannelId) => {
    setChannels((prev) => {
      if (prev.includes(ch)) {
        if (prev.length <= 3) {
          onToast('3 plateformes minimum par campagne (Facebook, Instagram, TikTok).');
          return prev;
        }
        return prev.filter((x) => x !== ch);
      }
      return [...prev, ch];
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const ensured = channels.length >= 3 ? channels : [...DEFAULT_CAMPAIGN_CHANNELS];
    const item: CampaignItem = {
      id: `cmp-${Date.now()}`,
      name: name.trim(),
      objective: objective.trim() || 'Annoncer un temps fort',
      brief: brief.trim() || 'Présentation fidèle à la charte client.',
      tone,
      channel: ensured.includes('Instagram') ? 'Instagram' : ensured[0],
      channels: ensured,
      isPromo,
      autoPublish,
      status: 'en_attente',
      engine: engineMode,
      generatedCopy:
        engineMode === 'IA'
          ? `${name.trim()} — ${objective.trim() || 'disponible dès cette semaine'}. ${brief.trim()}`
          : `[Gabarit déterministe] ${name.trim()} : ${objective.trim() || 'découvrez notre nouveauté'}. Contactez ${brandName} pour réserver.`,
      rendersCount: ensured.length + (isPromo && ensured.includes('Instagram') ? 4 : 0),
      imageUrl,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    item.deliverables = buildDeliverablesForCampaign(
      ensured,
      isPromo,
      item.name,
      item.objective,
      connectors,
      autoPublish
    );
    onAddCampaign(item);
    setSelectedId(item.id);
    setCreateOpen(false);
    setName('');
    setObjective('');
    setBrief('');
    setChannels([...DEFAULT_CAMPAIGN_CHANNELS]);
    setIsPromo(false);
    setImageUrl(CAMPAIGN_VISUAL_PRESETS[0].url);
    onToast(`Campagne créée sur ${ensured.length} plateformes (${engineMode}).`);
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
            {normalizedCampaigns.map((c) => {
              const active = selected?.id === c.id;
              const chList = c.channels || DEFAULT_CAMPAIGN_CHANNELS;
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
                  <div className="flex items-start gap-3">
                    <div className="h-14 w-14 rounded-[10px] overflow-hidden border border-[var(--hair)] bg-[#231916] shrink-0">
                      <img
                        src={getCampaignImage(c)}
                        alt={c.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[15px] font-semibold text-[var(--ink)] truncate">
                        {c.name}
                      </div>
                      <div className="text-[13px] text-[var(--muted)] line-clamp-2 mt-0.5">
                        {c.objective}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {chList.map((ch) => {
                      const spec = PLATFORM_SPECS[ch];
                      return (
                        <span
                          key={ch}
                          className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold"
                          style={{
                            backgroundColor: spec.softBg,
                            borderColor: spec.borderColor,
                            color: spec.textColor,
                          }}
                        >
                          <SocialBrandGlyph id={spec.glyphId} className="h-3 w-3" />
                          {spec.short}
                        </span>
                      );
                    })}
                    {c.isPromo && (
                      <span className="rounded-full bg-[#FFF0F6] border border-[#F5C1D9] text-[#A61A5B] px-2 py-0.5 font-mono text-[10px] font-semibold">
                        Carrousel IG
                      </span>
                    )}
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

              {/* Per-platform native formats (3+ default + IG Carousel for promos) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(selected.deliverables || []).map((del) => {
                  const spec = PLATFORM_SPECS[del.channel];
                  return (
                    <div
                      key={del.channel}
                      className="rounded-[10px] border p-3 space-y-1"
                      style={{
                        backgroundColor: spec.softBg,
                        borderColor: spec.borderColor,
                      }}
                    >
                      <div className="flex items-center gap-1.5 font-semibold text-[12.5px]" style={{ color: spec.textColor }}>
                        <SocialBrandGlyph id={spec.glyphId} className="h-3.5 w-3.5" />
                        {del.channel}
                      </div>
                      <div className="text-[11.5px] font-medium text-[var(--ink)] leading-snug">
                        {del.format}
                      </div>
                      <div className="font-mono text-[10px] text-[var(--muted)]">
                        {del.dimensions}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Generated renders preview per platform */}
              <CampaignPostVisuals
                campaign={selected}
                brandLabel={brandName}
                onChangeImage={(nextUrl) => {
                  onUpdateCampaign(selected.id, { imageUrl: nextUrl });
                  onToast('Visuel de campagne mis à jour sur tous les formats.');
                }}
              />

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
          <div className="space-y-2">
            <label className="block text-[13px] font-medium">
              Plateformes cibles (3 par défaut : Facebook, Instagram, TikTok)
            </label>
            <div className="flex flex-wrap gap-2">
              {ALL_CHANNELS.map((ch) => {
                const spec = PLATFORM_SPECS[ch];
                const active = channels.includes(ch);
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => toggleCreateChannel(ch)}
                    className={`h-[38px] px-3 rounded-full border text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                      active
                        ? 'font-semibold'
                        : 'border-[var(--hair-strong)] bg-[var(--page)] text-[var(--muted)]'
                    }`}
                    style={
                      active
                        ? {
                            backgroundColor: spec.softBg,
                            borderColor: spec.borderColor,
                            color: spec.textColor,
                          }
                        : undefined
                    }
                  >
                    <SocialBrandGlyph id={spec.glyphId} className="h-3.5 w-3.5" />
                    {ch}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="flex items-center gap-2 rounded-[8px] border border-[#F5C1D9] bg-[#FFF0F6] px-3 py-2.5 text-[12px] cursor-pointer">
              <input
                type="checkbox"
                checked={isPromo}
                onChange={(e) => setIsPromo(e.target.checked)}
                className="accent-[#A61A5B]"
              />
              <span>Date promo (Carrousel Instagram 4:5)</span>
            </label>
            <label className="flex items-center gap-2 rounded-[8px] border border-[#1B7A43]/30 bg-[#E2F1E8]/60 px-3 py-2.5 text-[12px] cursor-pointer">
              <input
                type="checkbox"
                checked={autoPublish}
                onChange={(e) => setAutoPublish(e.target.checked)}
                className="accent-[#1B7A43]"
              />
              <span>Auto-publication (pages connectées)</span>
            </label>
          </div>
          <div>
            <label className="block text-[13px] font-medium mb-1.5">Visuel principal</label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {CAMPAIGN_VISUAL_PRESETS.map((preset) => {
                const active = imageUrl === preset.url;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setImageUrl(preset.url)}
                    title={preset.label}
                    aria-label={`Choisir le visuel ${preset.label}`}
                    className={`relative aspect-square rounded-[8px] overflow-hidden border-2 cursor-pointer ${
                      active ? 'border-[var(--cta)] ring-2 ring-[var(--cta)]/25' : 'border-transparent'
                    }`}
                  >
                    <img
                      src={preset.url}
                      alt={preset.label}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    {active && (
                      <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-[var(--cta)] text-white flex items-center justify-center shadow">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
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
