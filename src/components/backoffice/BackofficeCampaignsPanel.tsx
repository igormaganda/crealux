import { useState } from 'react';
import {
  AlertCircle,
  CalendarPlus,
  Check,
  Layers,
  Plus,
  Send,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  CampaignItem,
  ChannelId,
  PlanningEvent,
  SocialConnector,
  TimezoneId,
} from '../../types';
import { ADMIN_CLIENTS, TIMEZONE_LABELS } from '../../data/crealuxData';
import {
  ALL_CHANNELS,
  CAMPAIGN_VISUAL_PRESETS,
  DEFAULT_CAMPAIGN_CHANNELS,
  MONTHS_2027,
  PLATFORM_SPECS,
  buildDeliverablesForCampaign,
  getCampaignImage,
  getMonthOption,
  normalizeCampaign,
} from '../../utils/campaignFormats';
import { SocialBrandGlyph } from '../storefront/SocialEcosystemSection';
import { CampaignPostVisuals } from '../shared/CampaignPostVisuals';
import { Button, Modal, SectionKicker, StatusPill } from '../ui/Primitives';

interface BackofficeCampaignsPanelProps {
  campaigns: CampaignItem[];
  connectors: SocialConnector[];
  onAddCampaign: (item: CampaignItem) => void;
  onUpdateCampaign: (id: string, patch: Partial<CampaignItem>) => void;
  onUpdateConnector: (channel: ChannelId, patch: Partial<SocialConnector>) => void;
  onPushToPlanning: (ev: PlanningEvent) => void;
  onToast: (msg: string, tone?: 'neutral' | 'live' | 'danger') => void;
}

export function BackofficeCampaignsPanel({
  campaigns,
  connectors,
  onAddCampaign,
  onUpdateCampaign,
  onUpdateConnector,
  onPushToPlanning,
  onToast,
}: BackofficeCampaignsPanelProps) {
  const normalized = campaigns.map((c) => normalizeCampaign(c, connectors));
  const [selectedId, setSelectedId] = useState<string>(normalized[0]?.id || '');
  const [filterMode, setFilterMode] = useState<'all' | 'promo' | 'auto'>('all');
  const [createOpen, setCreateOpen] = useState(false);

  // Create form state (defaulting to Facebook, Instagram, TikTok)
  const [name, setName] = useState('');
  const [objective, setObjective] = useState('');
  const [brief, setBrief] = useState('');
  const [orgName, setOrgName] = useState(ADMIN_CLIENTS[0].name);
  const [targetMonth, setTargetMonth] = useState('2027-03');
  const [targetDay, setTargetDay] = useState(18);
  const [timezone, setTimezone] = useState<TimezoneId>('Africa/Dakar');
  const [channels, setChannels] = useState<ChannelId[]>([...DEFAULT_CAMPAIGN_CHANNELS]);
  const [isPromo, setIsPromo] = useState(true);
  const [autoPublish, setAutoPublish] = useState(true);
  const [engineMode, setEngineMode] = useState<'IA' | 'REPLI DÉTERMINISTE'>('IA');
  const [imageUrl, setImageUrl] = useState<string>(CAMPAIGN_VISUAL_PRESETS[0].url);

  const filtered = normalized.filter((c) => {
    if (filterMode === 'promo') return Boolean(c.isPromo);
    if (filterMode === 'auto') return Boolean(c.autoPublish);
    return true;
  });

  const selected = filtered.find((c) => c.id === selectedId) || filtered[0] || null;
  const connectedCount = connectors.filter((c) => c.connected).length;

  const toggleCreateChannel = (ch: ChannelId) => {
    setChannels((prev) => {
      if (prev.includes(ch)) {
        if (prev.length <= 3) {
          onToast('Minimum 3 plateformes requises par campagne (Facebook, Instagram, TikTok).', 'danger');
          return prev;
        }
        return prev.filter((x) => x !== ch);
      }
      return [...prev, ch];
    });
  };

  const toggleSelectedChannel = (camp: CampaignItem, ch: ChannelId) => {
    const current = camp.channels || [...DEFAULT_CAMPAIGN_CHANNELS];
    let next: ChannelId[];
    if (current.includes(ch)) {
      if (current.length <= 3) {
        onToast('Règle backoffice : au moins 3 plateformes obligatoires par campagne.', 'danger');
        return;
      }
      next = current.filter((x) => x !== ch);
    } else {
      next = [...current, ch];
    }
    onUpdateCampaign(camp.id, {
      channels: next,
      channel: next[0],
      deliverables: buildDeliverablesForCampaign(
        next,
        Boolean(camp.isPromo),
        camp.name,
        camp.objective,
        connectors,
        camp.autoPublish,
        camp.autoPublishedChannels
      ),
      rendersCount: next.length + (camp.isPromo && next.includes('Instagram') ? 4 : 0),
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const ensured = channels.length >= 3 ? channels : [...DEFAULT_CAMPAIGN_CHANNELS];
    const dayStr = String(Math.max(1, Math.min(28, targetDay))).padStart(2, '0');
    const scheduledAt = `${targetMonth}-${dayStr}T10:00`;
    const newId = `cmp-${Date.now()}`;
    const item: CampaignItem = {
      id: newId,
      name: name.trim(),
      objective: objective.trim() || 'Animer l’audience multi-plateformes',
      brief: brief.trim() || 'Déclinaison fidèle à la charte client sur 3 plateformes minimum.',
      tone: 'Direct, transparent, engageant',
      channel: ensured.includes('Instagram') ? 'Instagram' : ensured[0],
      channels: ensured,
      isPromo,
      autoPublish,
      orgName,
      targetMonth,
      status: 'en_attente',
      engine: engineMode,
      generatedCopy:
        engineMode === 'IA'
          ? `${name.trim()} — ${objective.trim() || 'découvrez notre offre'}. Prévu sur ${ensured.join(', ')}${isPromo ? ' avec Carrousel Instagram 4:5 (5 slides)' : ''}.`
          : `[Repli déterministe] ${name.trim()} : ${objective.trim() || 'offre locale'} — disponible sur ${ensured.join(', ')}.`,
      scheduledAt,
      timezone,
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
    setSelectedId(newId);
    setCreateOpen(false);
    setName('');
    setObjective('');
    setBrief('');
    setChannels([...DEFAULT_CAMPAIGN_CHANNELS]);
    setIsPromo(true);
    setImageUrl(CAMPAIGN_VISUAL_PRESETS[0].url);
    onToast(
      `Campagne créée sur ${ensured.length} plateformes${isPromo ? ' (Carrousel Instagram inclus)' : ''}.`,
      'live'
    );
  };

  const handleAutoPublishNow = (camp: CampaignItem) => {
    if (camp.status === 'brouillon' || camp.status === 'en_attente') {
      onToast('Validation humaine obligatoire avant toute publication automatique.', 'danger');
      return;
    }
    const campChannels = camp.channels || DEFAULT_CAMPAIGN_CHANNELS;
    const readyConnected = campChannels.filter((ch) =>
      connectors.some((c) => c.channel === ch && c.connected)
    );
    const manualOnly = campChannels.filter((ch) => !readyConnected.includes(ch));

    if (readyConnected.length === 0) {
      onToast(
        'Aucune page sociale connectée pour cette campagne — export manuel requis.',
        'danger'
      );
      return;
    }

    const updatedPublished = Array.from(
      new Set([...(camp.autoPublishedChannels || []), ...readyConnected])
    );

    onUpdateCampaign(camp.id, {
      status: manualOnly.length === 0 ? 'publie' : 'programme',
      autoPublishedChannels: updatedPublished,
      deliverables: buildDeliverablesForCampaign(
        campChannels,
        Boolean(camp.isPromo),
        camp.name,
        camp.objective,
        connectors,
        true,
        updatedPublished
      ),
    });

    onToast(
      `Auto-publié sur ${readyConnected.join(', ')}${
        manualOnly.length ? ` · Export manuel requis pour ${manualOnly.join(', ')}.` : ' !'
      }`,
      'live'
    );
  };

  const handlePushToPlanning = (camp: CampaignItem) => {
    const monthKey = camp.targetMonth || camp.scheduledAt?.slice(0, 7) || '2027-03';
    const dayNum = Number(camp.scheduledAt?.slice(8, 10)) || 15;
    const timeStr = camp.scheduledAt?.slice(11, 16) || '10:00';
    const ev: PlanningEvent = {
      id: `pl-cmp-${Date.now()}`,
      day: dayNum,
      dateIso: `${monthKey}-${String(dayNum).padStart(2, '0')}`,
      title: camp.name,
      channel: camp.channel,
      channels: camp.channels || [...DEFAULT_CAMPAIGN_CHANNELS],
      isPromo: camp.isPromo,
      autoPublish: camp.autoPublish,
      time: timeStr,
      timezone: camp.timezone || 'Africa/Dakar',
      source: `BACKOFFICE · ${camp.id.toUpperCase()}`,
      state: camp.status === 'programme' || camp.status === 'publie' ? 'programmee' : 'acceptee',
    };
    onPushToPlanning(ev);
    onToast(
      `Campagne ajoutée au planning (${getMonthOption(monthKey).label}) avec ${(camp.channels || DEFAULT_CAMPAIGN_CHANNELS).length} plateformes.`,
      'live'
    );
  };

  return (
    <div className="space-y-5">
      {/* Header & rule reminder */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <SectionKicker>Règle studio · 3 plateformes min. + carrousel IG promo</SectionKicker>
          <p className="text-[13.5px] text-[var(--muted)]">
            Chaque campagne est préparée par défaut pour <strong>Facebook, Instagram et TikTok</strong>{' '}
            dans leurs formats natifs. Les dates promotionnelles activent automatiquement le{' '}
            <strong>Carrousel Instagram 4:5 (5 slides)</strong>.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Nouvelle campagne
        </Button>
      </div>

      {/* Company social pages connection strip (honest state + toggle for testing) */}
      <div className="rounded-[14px] border border-[var(--hair-strong)] bg-[var(--panel)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-[var(--cta)]" />
            <span className="text-[13.5px] font-semibold text-[var(--ink)]">
              Pages sociales de l’entreprise — Publication automatique
            </span>
          </div>
          <span className="font-mono text-[11px] uppercase text-[var(--muted)]">
            {connectedCount} / {connectors.length} page(s) connectée(s) · Validation humaine requise
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {connectors.map((conn) => {
            const spec = PLATFORM_SPECS[conn.channel];
            return (
              <div
                key={conn.channel}
                className="rounded-[10px] border p-3 flex flex-col justify-between gap-2.5 bg-[var(--page)]"
                style={{ borderColor: conn.connected ? '#1B7A43' : 'var(--hair-strong)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <SocialBrandGlyph id={spec.glyphId} className="h-5 w-5 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold truncate">{conn.channel}</div>
                      <div className="font-mono text-[10px] text-[var(--muted)] truncate">
                        {conn.handle}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-[10px] uppercase font-semibold shrink-0 ${
                      conn.connected ? 'text-[#1B7A43]' : 'text-[var(--flag)]'
                    }`}
                  >
                    {conn.connected ? 'Connectée' : 'Hors API'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const nextConnected = !conn.connected;
                    onUpdateConnector(conn.channel, {
                      connected: nextConnected,
                      statusLabel: nextConnected ? 'Connecteur actif' : 'Non connecté',
                      reason: nextConnected
                        ? 'Page entreprise reliée (prototype local) — prête pour auto-publication après accord humain.'
                        : 'Aucun jeton OAuth actif — export manuel disponible.',
                      lastCheck: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' GMT',
                    });
                    onToast(
                      nextConnected
                        ? `Page ${conn.channel} activée pour l’auto-publication (après validation).`
                        : `Page ${conn.channel} déconnectée (retour en export manuel).`
                    );
                  }}
                  className={`h-[32px] w-full rounded-[7px] border font-mono text-[10.5px] uppercase cursor-pointer transition-colors ${
                    conn.connected
                      ? 'border-[var(--hair-strong)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--danger)]'
                      : 'border-[var(--cta)] bg-[var(--peach)]/40 text-[var(--ink)] font-semibold hover:bg-[var(--peach)]/70'
                  }`}
                >
                  {conn.connected ? 'Couper la liaison' : 'Connecter la page'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['all', `Toutes (${normalized.length})`],
            ['promo', `Promotionnelles · Carrousel IG (${normalized.filter((c) => c.isPromo).length})`],
            ['auto', `Auto-publication (${normalized.filter((c) => c.autoPublish).length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilterMode(key)}
            className={`h-[34px] px-3.5 rounded-full border text-[12px] font-medium cursor-pointer ${
              filterMode === key
                ? 'bg-[var(--ink)] border-[var(--ink)] text-[var(--page)]'
                : 'bg-[var(--panel)] border-[var(--hair-strong)] text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Split view: List + Detailed multi-platform view */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-5 space-y-2.5">
          {filtered.map((camp) => {
            const active = selected?.id === camp.id;
            const campChannels = camp.channels || DEFAULT_CAMPAIGN_CHANNELS;
            return (
              <button
                key={camp.id}
                type="button"
                onClick={() => setSelectedId(camp.id)}
                className={`w-full rounded-[14px] border p-4 text-left cursor-pointer space-y-2.5 bg-[var(--panel)] transition-colors ${
                  active
                    ? 'border-[var(--cta)] ring-1 ring-[var(--cta)]/25'
                    : 'border-[var(--hair-strong)] hover:bg-[var(--surface-soft)]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusPill status={camp.status} />
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase">
                    {camp.isPromo && (
                      <span className="rounded-full bg-[#FFF0F6] border border-[#F5C1D9] text-[#A61A5B] px-2 py-0.5 font-semibold">
                        Promo · Carrousel IG
                      </span>
                    )}
                    <span className="text-[var(--muted)]">
                      {getMonthOption(camp.targetMonth || '2027-03').shortLabel}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-14 w-14 rounded-[10px] overflow-hidden border border-[var(--hair)] bg-[#231916] shrink-0">
                    <img
                      src={getCampaignImage(camp)}
                      alt={camp.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-semibold text-[var(--ink)] truncate">
                      {camp.name}
                    </div>
                    <div className="text-[12.5px] text-[var(--muted)] mt-0.5 line-clamp-2">
                      {camp.orgName ? `${camp.orgName} · ` : ''}
                      {camp.objective}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--hair)]">
                  <div className="flex items-center gap-1.5">
                    {campChannels.map((ch) => {
                      const spec = PLATFORM_SPECS[ch];
                      return (
                        <span
                          key={ch}
                          className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-mono font-semibold"
                          style={{
                            backgroundColor: spec.softBg,
                            color: spec.textColor,
                            borderColor: spec.borderColor,
                          }}
                        >
                          <SocialBrandGlyph id={spec.glyphId} className="h-3 w-3" />
                          {spec.short}
                        </span>
                      );
                    })}
                  </div>
                  <span className="font-mono text-[10px] text-[var(--muted)]">
                    {camp.autoPublish ? 'AUTO ON' : 'MANUEL'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right detail editor */}
        {selected && (
          <div className="xl:col-span-7 rounded-[14px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[var(--hair)] pb-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill status={selected.status} />
                  <span className="font-mono text-[11px] uppercase text-[var(--muted)]">
                    {selected.orgName || 'Organisation client'} ·{' '}
                    {getMonthOption(selected.targetMonth || '2027-03').label}
                  </span>
                </div>
                <h2 className="cx-h3">{selected.name}</h2>
                <p className="text-[13px] text-[var(--muted)]">{selected.objective}</p>
              </div>
              <span className="font-mono text-[11px] uppercase text-[var(--live-text)] shrink-0">
                {selected.engine}
              </span>
            </div>

            {/* Platform selector & promo / auto-publish toggles */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="font-mono text-[10.5px] uppercase text-[var(--muted)]">
                  Plateformes prévues (min. 3 par défaut)
                </div>
                <div className="flex flex-wrap gap-2">
                  {ALL_CHANNELS.map((ch) => {
                    const spec = PLATFORM_SPECS[ch];
                    const active = (selected.channels || DEFAULT_CAMPAIGN_CHANNELS).includes(ch);
                    return (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => toggleSelectedChannel(selected, ch)}
                        className={`h-[34px] px-3 rounded-full border text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                          active
                            ? 'text-[var(--ink)] font-semibold'
                            : 'border-[var(--hair-strong)] bg-[var(--page)] text-[var(--muted)] opacity-70'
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
                        {active && <Check className="h-3 w-3" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-mono text-[10.5px] uppercase text-[var(--muted)]">
                  Options backoffice
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const nextPromo = !selected.isPromo;
                      const chs = selected.channels || DEFAULT_CAMPAIGN_CHANNELS;
                      onUpdateCampaign(selected.id, {
                        isPromo: nextPromo,
                        deliverables: buildDeliverablesForCampaign(
                          chs,
                          nextPromo,
                          selected.name,
                          selected.objective,
                          connectors,
                          selected.autoPublish,
                          selected.autoPublishedChannels
                        ),
                      });
                      onToast(
                        nextPromo
                          ? 'Date promotionnelle activée : Carrousel Instagram 4:5 (5 slides) ajouté.'
                          : 'Carrousel Instagram désactivé (retour au format portrait 4:5 simple).'
                      );
                    }}
                    className={`h-[34px] px-3 rounded-full border text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                      selected.isPromo
                        ? 'bg-[#FFF0F6] border-[#DD2A7B]/45 text-[#A61A5B]'
                        : 'bg-[var(--page)] border-[var(--hair-strong)] text-[var(--muted)]'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    {selected.isPromo ? 'Promo · Carrousel IG ON' : 'Marquer promotionnelle'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const nextAuto = !selected.autoPublish;
                      const chs = selected.channels || DEFAULT_CAMPAIGN_CHANNELS;
                      onUpdateCampaign(selected.id, {
                        autoPublish: nextAuto,
                        deliverables: buildDeliverablesForCampaign(
                          chs,
                          Boolean(selected.isPromo),
                          selected.name,
                          selected.objective,
                          connectors,
                          nextAuto,
                          selected.autoPublishedChannels
                        ),
                      });
                      onToast(
                        nextAuto
                          ? 'Publication automatique activée (après validation humaine).'
                          : 'Publication automatique désactivée (export manuel).'
                      );
                    }}
                    className={`h-[34px] px-3 rounded-full border text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                      selected.autoPublish
                        ? 'bg-[#E2F1E8] border-[#1B7A43]/40 text-[#156436]'
                        : 'bg-[var(--page)] border-[var(--hair-strong)] text-[var(--muted)]'
                    }`}
                  >
                    <Zap className="h-3.5 w-3.5" />
                    {selected.autoPublish ? 'Auto-publication ON' : 'Auto-publication OFF'}
                  </button>
                </div>
              </div>
            </div>

            {/* Visual post mockups per platform (with interactive IG carousel) */}
            <CampaignPostVisuals
              campaign={selected}
              brandLabel={selected.orgName || 'Créalux Client'}
              onChangeImage={(nextUrl) => {
                onUpdateCampaign(selected.id, { imageUrl: nextUrl });
                onToast('Visuel appliqué à tous les formats de la campagne.', 'live');
              }}
            />

            {/* Deliverables per platform (exact native formats + IG Carousel slides) */}
            <div className="space-y-2.5 pt-2 border-t border-[var(--hair)]">
              <div className="font-mono text-[10.5px] uppercase text-[var(--muted)]">
                Spécifications par plateforme ({selected.deliverables?.length || 3})
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(selected.deliverables || []).map((del) => {
                  const spec = PLATFORM_SPECS[del.channel];
                  return (
                    <div
                      key={del.channel}
                      className="rounded-[12px] border p-3.5 space-y-2"
                      style={{
                        backgroundColor: spec.softBg,
                        borderColor: spec.borderColor,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <SocialBrandGlyph id={spec.glyphId} className="h-4.5 w-4.5" />
                          <span className="text-[13.5px] font-bold" style={{ color: spec.textColor }}>
                            {del.channel}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] uppercase font-semibold text-[#1B7A43]">
                          {del.autoPublishStatus === 'publie_auto'
                            ? 'Publié auto'
                            : del.autoPublishStatus === 'pret_auto'
                            ? 'Prêt auto'
                            : del.autoPublishStatus === 'en_attente_api'
                            ? 'API en attente'
                            : 'Export manuel'}
                        </span>
                      </div>

                      <div className="text-[12.5px] font-semibold text-[var(--ink)]">{del.format}</div>
                      <div className="font-mono text-[10.5px] text-[var(--muted)]">
                        {del.dimensions}
                      </div>

                      {del.slides && (
                        <ul className="mt-2 pt-2 border-t border-black/10 space-y-1 text-[11.5px] text-[var(--ink)]/90">
                          {del.slides.map((slide) => (
                            <li key={slide} className="leading-snug">
                              • {slide}
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="pt-1.5 border-t border-black/10 font-mono text-[10px] text-[var(--ink)]/70">
                        {del.statusNote}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Honest validation & auto-publish actions */}
            <div className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--page)] p-4 space-y-3">
              <div className="flex items-start gap-2 text-[12px] text-[var(--muted)]">
                <AlertCircle className="h-4 w-4 text-[var(--flag)] shrink-0 mt-0.5" />
                <span>
                  L’auto-publication ne part jamais tant que la campagne n’est pas{' '}
                  <strong>validée humainement</strong>. Les pages non connectées basculent
                  automatiquement en export manuel.
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {(selected.status === 'brouillon' || selected.status === 'en_attente') && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      onUpdateCampaign(selected.id, { status: 'valide' });
                      onToast(`Campagne « ${selected.name} » validée humainement.`, 'live');
                    }}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Valider humainement
                  </Button>
                )}

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleAutoPublishNow(selected)}
                >
                  <Send className="h-3.5 w-3.5" />
                  Publier sur les pages connectées
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePushToPlanning(selected)}
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Envoyer au planning
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create Campaign Modal */}
      <Modal
        open={createOpen}
        title="Nouvelle campagne multi-plateformes"
        onClose={() => setCreateOpen(false)}
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Nom de la campagne</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex. Promo Fête des mères"
                className="h-[42px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Organisation</label>
              <select
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="h-[42px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[13.5px]"
              >
                {ADMIN_CLIENTS.map((org) => (
                  <option key={org.id} value={org.name}>
                    {org.name} ({org.city})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[12.5px] font-medium mb-1">Objectif / offre</label>
            <input
              type="text"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="Ex. −15 % sur les coffrets jusqu’à dimanche"
              className="h-[42px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[13.5px]"
            />
          </div>

          <div>
            <label className="block text-[12.5px] font-medium mb-1">Brief court</label>
            <textarea
              rows={2}
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Prix exacts en € / FCFA, zone de livraison, appel à l’action WhatsApp…"
              className="w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] p-3 text-[13.5px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Mois cible</label>
              <select
                value={targetMonth}
                onChange={(e) => setTargetMonth(e.target.value)}
                className="h-[42px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[12px]"
              >
                {MONTHS_2027.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Jour</label>
              <input
                type="number"
                min={1}
                max={28}
                value={targetDay}
                onChange={(e) => setTargetDay(Number(e.target.value))}
                className="h-[42px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Fuseau</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value as TimezoneId)}
                className="h-[42px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[11.5px]"
              >
                {Object.entries(TIMEZONE_LABELS).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 3+ default platforms */}
          <div className="space-y-2">
            <label className="block text-[12.5px] font-medium">
              Plateformes cibles (3 minimum par défaut : Facebook, Instagram, TikTok)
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
                    className={`h-[38px] px-3.5 rounded-full border text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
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
                    <SocialBrandGlyph id={spec.glyphId} className="h-4 w-4" />
                    {ch}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Promo & Auto-publish checkboxes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="flex items-start gap-2.5 rounded-[10px] border border-[#F5C1D9] bg-[#FFF0F6] p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isPromo}
                onChange={(e) => setIsPromo(e.target.checked)}
                className="mt-0.5 accent-[#A61A5B]"
              />
              <span className="text-[12px] text-[#2B1D18] leading-snug">
                <strong>Date promotionnelle</strong>
                <br />
                Active le Carrousel Instagram 4:5 (5 slides)
              </span>
            </label>

            <label className="flex items-start gap-2.5 rounded-[10px] border border-[#1B7A43]/30 bg-[#E2F1E8]/60 p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={autoPublish}
                onChange={(e) => setAutoPublish(e.target.checked)}
                className="mt-0.5 accent-[#1B7A43]"
              />
              <span className="text-[12px] text-[#2B1D18] leading-snug">
                <strong>Auto-publication</strong>
                <br />
                Sur pages connectées après validation humaine
              </span>
            </label>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[12.5px] font-medium">Visuel de campagne</label>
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

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex gap-1.5">
              {(['IA', 'REPLI DÉTERMINISTE'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setEngineMode(m)}
                  className={`h-[34px] px-3 rounded-[7px] border font-mono text-[10px] uppercase cursor-pointer inline-flex items-center gap-1 ${
                    engineMode === m
                      ? 'border-[var(--cta)] bg-[var(--peach)]/50 text-[var(--ink)] font-semibold'
                      : 'border-[var(--hair-strong)] text-[var(--muted)]'
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  {m}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="ghost" size="md" onClick={() => setCreateOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" variant="primary" size="md">
                Créer sur {channels.length} plateformes
              </Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
