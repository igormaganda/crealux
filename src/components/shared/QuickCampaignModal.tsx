import { useState } from 'react';
import { Calendar, Check, Layers, Sparkles, Zap } from 'lucide-react';
import { CampaignItem, ChannelId, PlanningEvent, TimezoneId } from '../../types';
import { TIMEZONE_LABELS } from '../../data/crealuxData';
import {
  ALL_CHANNELS,
  CAMPAIGN_VISUAL_PRESETS,
  DEFAULT_CAMPAIGN_CHANNELS,
  PLATFORM_SPECS,
  buildDeliverablesForCampaign,
} from '../../utils/campaignFormats';
import { SocialBrandGlyph } from '../storefront/SocialEcosystemSection';
import { Button, Modal } from '../ui/Primitives';

interface QuickCampaignModalProps {
  open: boolean;
  defaultBrandName: string;
  onClose: () => void;
  onSubmit: (campaign: CampaignItem, planningEvent: PlanningEvent) => void;
  onErrorToast: (msg: string) => void;
}

export function QuickCampaignModal({
  open,
  defaultBrandName,
  onClose,
  onSubmit,
  onErrorToast,
}: QuickCampaignModalProps) {
  const [name, setName] = useState('');
  const [objective, setObjective] = useState('');
  const [brief, setBrief] = useState('');
  const [channels, setChannels] = useState<ChannelId[]>([...DEFAULT_CAMPAIGN_CHANNELS]);
  const [isPromo, setIsPromo] = useState(true);
  const [autoPublish, setAutoPublish] = useState(true);
  const [imageUrl, setImageUrl] = useState<string>(CAMPAIGN_VISUAL_PRESETS[0].url);
  const [scheduledAt, setScheduledAt] = useState('2027-03-18T10:00');
  const [timezone, setTimezone] = useState<TimezoneId>('Africa/Dakar');
  const [engine, setEngine] = useState<'IA' | 'REPLI DÉTERMINISTE'>('IA');

  const toggleChannel = (ch: ChannelId) => {
    setChannels((prev) => {
      if (prev.includes(ch)) {
        if (prev.length <= 3) {
          onErrorToast('3 plateformes minimum par campagne (Facebook, Instagram, TikTok).');
          return prev;
        }
        return prev.filter((x) => x !== ch);
      }
      return [...prev, ch];
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const ensured = channels.length >= 3 ? channels : [...DEFAULT_CAMPAIGN_CHANNELS];
    const campId = `cmp-${Date.now()}`;
    const safeDate = scheduledAt && scheduledAt.length >= 16 ? scheduledAt : '2027-03-18T10:00';
    const targetMonth = safeDate.slice(0, 7);
    const dayNum = Math.max(1, Math.min(31, Number(safeDate.slice(8, 10)) || 18));
    const timeStr = safeDate.slice(11, 16) || '10:00';

    const campaign: CampaignItem = {
      id: campId,
      name: name.trim(),
      objective: objective.trim() || 'Générer des réservations sur WhatsApp & réseaux',
      brief:
        brief.trim() ||
        `Offre prête pour ${defaultBrandName}. Formats natifs Facebook, Instagram et TikTok.`,
      tone: 'Direct, chaleureux, transparent',
      channel: ensured.includes('Instagram') ? 'Instagram' : ensured[0],
      channels: ensured,
      isPromo,
      autoPublish,
      orgName: defaultBrandName,
      targetMonth,
      status: 'en_attente',
      engine,
      generatedCopy:
        engine === 'IA'
          ? `${name.trim()} — ${objective.trim() || 'édition limitée disponible dès cette semaine'}. ${brief.trim() || 'Écrivez-nous sur WhatsApp pour réserver.'}`
          : `[Repli déterministe] ${name.trim()} : ${objective.trim() || 'offre locale'}. Contactez ${defaultBrandName} pour réserver.`,
      scheduledAt: safeDate,
      timezone,
      rendersCount: ensured.length + (isPromo && ensured.includes('Instagram') ? 4 : 0),
      imageUrl,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    campaign.deliverables = buildDeliverablesForCampaign(
      ensured,
      isPromo,
      campaign.name,
      campaign.objective,
      undefined,
      autoPublish
    );

    const planningEvent: PlanningEvent = {
      id: `pl-front-${Date.now()}`,
      day: dayNum,
      dateIso: `${targetMonth}-${String(dayNum).padStart(2, '0')}`,
      title: campaign.name,
      channel: campaign.channel,
      channels: ensured,
      isPromo,
      autoPublish,
      time: timeStr,
      timezone,
      source: 'CRÉATION CLIENT',
      state: 'acceptee',
      isClientEvent: true,
    };

    onSubmit(campaign, planningEvent);

    // Reset for next launch
    setName('');
    setObjective('');
    setBrief('');
    setChannels([...DEFAULT_CAMPAIGN_CHANNELS]);
    setIsPromo(true);
    setImageUrl(CAMPAIGN_VISUAL_PRESETS[0].url);
    onClose();
  };

  return (
    <Modal
      open={open}
      title="Lancer & programmer une campagne"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-[13px] text-[var(--muted)] leading-relaxed">
          Préparez votre campagne sur <strong>Facebook, Instagram et TikTok</strong> avec un visuel
          et un créneau de publication. Rien ne part sans votre validation humaine.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[12.5px] font-medium mb-1">Nom de la campagne</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex. Promo week-end coffrets"
              className="h-[42px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[13.5px]"
            />
          </div>
          <div>
            <label className="block text-[12.5px] font-medium mb-1">Objectif / offre</label>
            <input
              type="text"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="Ex. −15 % + réservation WhatsApp"
              className="h-[42px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[13.5px]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[12.5px] font-medium mb-1">Détails / message clé</label>
          <textarea
            rows={2}
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            placeholder="Prix en € / FCFA, stock limité, retrait boutique ou livraison…"
            className="w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] p-3 text-[13.5px]"
          />
        </div>

        {/* Multi-platform selection (3 default) */}
        <div className="space-y-1.5">
          <label className="block text-[12.5px] font-medium">
            Réseaux cibles (3 minimum par défaut)
          </label>
          <div className="flex flex-wrap gap-2">
            {ALL_CHANNELS.map((ch) => {
              const spec = PLATFORM_SPECS[ch];
              const active = channels.includes(ch);
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => toggleChannel(ch)}
                  className={`h-[36px] px-3 rounded-full border text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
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

        {/* Schedule & Timezone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[12.5px] font-medium mb-1 inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[var(--cta)]" />
              Date &amp; heure souhaitées
            </label>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="h-[42px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[12px]"
            />
          </div>
          <div>
            <label className="block text-[12.5px] font-medium mb-1">Fuseau horaire</label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value as TimezoneId)}
              className="h-[42px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[12px]"
            >
              {Object.entries(TIMEZONE_LABELS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Promo & Auto-publish options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label className="flex items-start gap-2 rounded-[9px] border border-[#F5C1D9] bg-[#FFF0F6] p-2.5 text-[12px] cursor-pointer">
            <input
              type="checkbox"
              checked={isPromo}
              onChange={(e) => setIsPromo(e.target.checked)}
              className="mt-0.5 accent-[#A61A5B]"
            />
            <span className="leading-snug text-[#2B1D18]">
              <span className="inline-flex items-center gap-1 font-semibold">
                <Layers className="h-3 w-3 text-[#A61A5B]" />
                Date promo
              </span>
              <br />
              Ajoute le carrousel Instagram 4:5 (5 slides)
            </span>
          </label>
          <label className="flex items-start gap-2 rounded-[9px] border border-[#1B7A43]/30 bg-[#E2F1E8]/60 p-2.5 text-[12px] cursor-pointer">
            <input
              type="checkbox"
              checked={autoPublish}
              onChange={(e) => setAutoPublish(e.target.checked)}
              className="mt-0.5 accent-[#1B7A43]"
            />
            <span className="leading-snug text-[#2B1D18]">
              <span className="inline-flex items-center gap-1 font-semibold">
                <Zap className="h-3 w-3 text-[#1B7A43]" />
                Auto-publication
              </span>
              <br />
              Pages connectées après validation humaine
            </span>
          </label>
        </div>

        {/* Visual selector */}
        <div className="space-y-1.5">
          <label className="block text-[12.5px] font-medium">Visuel de départ</label>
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

        {/* Engine choice + actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[var(--hair)]">
          <div className="flex gap-1.5">
            {(['IA', 'REPLI DÉTERMINISTE'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setEngine(m)}
                className={`h-[34px] px-2.5 rounded-[7px] border font-mono text-[10px] uppercase cursor-pointer inline-flex items-center gap-1 ${
                  engine === m
                    ? 'border-[var(--cta)] bg-[var(--peach)]/50 text-[var(--ink)] font-semibold'
                    : 'border-[var(--hair-strong)] text-[var(--muted)]'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                {m}
              </button>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="md" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" size="md">
              Créer &amp; programmer
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
