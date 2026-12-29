import { useMemo, useState } from 'react';
import {
  Archive,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Send,
  Terminal,
  AlertCircle,
  Clock,
} from 'lucide-react';
import {
  BrandVersion,
  MarronnierPost,
  MessageLogEntry,
  MessagingSettings,
  PlanningEvent,
  TimezoneId,
  ViewDataState,
} from '../../types';
import { TIMEZONE_LABELS } from '../../data/crealuxData';
import {
  buildTelegramDirectUrl,
  buildTelegramShareUrl,
  buildWhatsAppUrl,
  formatBatchValidationMessage,
  formatKitSummaryMessage,
  formatPlanningDigestMessage,
  formatPostValidationMessage,
  sanitizeTelegramHandle,
  triggerIcsDownload,
  triggerMonthlyPackZip,
} from '../../utils/messagingAndExports';
import { SocialBrandGlyph } from '../storefront/SocialEcosystemSection';
import { Button, EmptyBlock, ErrorBlock, SectionKicker } from '../ui/Primitives';

interface MessagingHubViewProps {
  brand: BrandVersion;
  posts: MarronnierPost[];
  events: PlanningEvent[];
  settings: MessagingSettings;
  logs: MessageLogEntry[];
  viewState: ViewDataState;
  onRetry: () => void;
  onUpdateSettings: (patch: Partial<MessagingSettings>) => void;
  onLogMessage: (entry: Omit<MessageLogEntry, 'id' | 'createdAt'>) => void;
  onUpdatePost: (id: string, patch: Partial<MarronnierPost>) => void;
  onToast: (msg: string) => void;
}

type ComposerTemplate = 'batch' | 'single' | 'planning' | 'kit';

const WEEK_DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

export function MessagingHubView({
  brand,
  posts,
  events,
  settings,
  logs,
  viewState,
  onRetry,
  onUpdateSettings,
  onLogMessage,
  onUpdatePost,
  onToast,
}: MessagingHubViewProps) {
  const [previewPlatform, setPreviewPlatform] = useState<'whatsapp' | 'telegram'>(
    settings.preferredChannel
  );
  const [template, setTemplate] = useState<ComposerTemplate>('batch');
  const [selectedPostId, setSelectedPostId] = useState<string>(posts[0]?.id ?? '');
  const [cmdInput, setCmdInput] = useState('');
  const [cmdResult, setCmdResult] = useState<string | null>(null);

  const pendingPosts = useMemo(
    () => posts.filter((p) => p.status === 'en_attente' || p.status === 'brouillon'),
    [posts]
  );

  const selectedPost = useMemo(
    () => posts.find((p) => p.id === selectedPostId) || pendingPosts[0] || posts[0] || null,
    [posts, pendingPosts, selectedPostId]
  );

  const composedMessage = useMemo(() => {
    if (template === 'batch') return formatBatchValidationMessage(posts, brand);
    if (template === 'single' && selectedPost) {
      const idx = pendingPosts.findIndex((p) => p.id === selectedPost.id);
      const ref = idx >= 0 ? `P${idx + 1}` : selectedPost.id.toUpperCase();
      return formatPostValidationMessage(selectedPost, brand, ref);
    }
    if (template === 'planning') return formatPlanningDigestMessage(events, brand);
    return formatKitSummaryMessage(brand);
  }, [template, posts, pendingPosts, selectedPost, events, brand]);

  if (viewState === 'error') return <ErrorBlock onRetry={onRetry} />;
  if (viewState === 'empty') {
    return (
      <EmptyBlock
        title="Aucun canal client configuré"
        message="Renseignez votre numéro WhatsApp ou votre identifiant Telegram pour préparer vos validations mobiles."
      />
    );
  }

  const waHref = buildWhatsAppUrl(settings.whatsappPhone, composedMessage);
  const tgHref = buildTelegramShareUrl(composedMessage);
  const tgDirectHref = buildTelegramDirectUrl(settings.telegramHandle);

  const handleCopy = () => {
    navigator.clipboard?.writeText(composedMessage).catch(() => {});
    onLogMessage({
      channel: previewPlatform,
      kind: template === 'batch' ? 'lot' : template === 'single' ? 'validation' : template,
      recipient:
        previewPlatform === 'whatsapp'
          ? settings.whatsappPhone
          : `@${sanitizeTelegramHandle(settings.telegramHandle)}`,
      summary: `Modèle « ${template} » copié dans le presse-papiers.`,
      mode: 'copie',
    });
    onToast('Message prêt à coller copié.');
  };

  const handleLogLaunch = (channel: 'whatsapp' | 'telegram') => {
    onLogMessage({
      channel,
      kind: template === 'batch' ? 'lot' : template === 'single' ? 'validation' : template,
      recipient:
        channel === 'whatsapp'
          ? settings.whatsappPhone
          : `@${sanitizeTelegramHandle(settings.telegramHandle)}`,
      summary: `Ouverture lien direct (${template}) avec ${composedMessage.length} car.`,
      mode: 'lien_direct',
    });
    onToast(`Message ouvert dans ${channel === 'whatsapp' ? 'WhatsApp' : 'Telegram'}.`);
  };

  const executeCommand = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    const upper = clean.toUpperCase();

    if (upper === 'VALIDE TOUT') {
      if (pendingPosts.length === 0) {
        setCmdResult('Aucun post en attente à valider.');
        return;
      }
      pendingPosts.forEach((p) =>
        onUpdatePost(p.id, {
          status: 'valide',
          validatedBy: `Client via ${previewPlatform === 'whatsapp' ? 'WhatsApp' : 'Telegram'} (sim.)`,
          validatedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' GMT',
          rejectionReason: undefined,
        })
      );
      const msg = `${pendingPosts.length} post(s) passés au statut Validé et inscrits dans le journal d’audit.`;
      setCmdResult(msg);
      onLogMessage({
        channel: previewPlatform,
        kind: 'commande',
        recipient: 'Studio Créalux',
        summary: `Commande « ${clean} » → ${pendingPosts.length} validé(s).`,
        mode: 'simulation_commande',
      });
      onToast(msg);
      return;
    }

    const valideMatch = upper.match(/^VALIDE\s+P(\d+)$/);
    if (valideMatch) {
      const idx = Number(valideMatch[1]) - 1;
      const target = pendingPosts[idx];
      if (!target) {
        setCmdResult(`Référence P${idx + 1} introuvable dans les posts en attente.`);
        return;
      }
      onUpdatePost(target.id, {
        status: 'valide',
        validatedBy: `Client via ${previewPlatform === 'whatsapp' ? 'WhatsApp' : 'Telegram'} (sim.)`,
        validatedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' GMT',
        rejectionReason: undefined,
      });
      const msg = `« ${target.title} » (P${idx + 1}) validé — audit mis à jour.`;
      setCmdResult(msg);
      onLogMessage({
        channel: previewPlatform,
        kind: 'commande',
        recipient: 'Studio Créalux',
        summary: `Commande « ${clean} » → ${target.title} validé.`,
        mode: 'simulation_commande',
      });
      onToast(msg);
      return;
    }

    const modifMatch = clean.match(/^MODIF\s+P(\d+)(?:\s+(.+))?$/i);
    if (modifMatch) {
      const idx = Number(modifMatch[1]) - 1;
      const note = modifMatch[2]?.trim() || 'Ajustement demandé via messagerie client.';
      const target = pendingPosts[idx];
      if (!target) {
        setCmdResult(`Référence P${idx + 1} introuvable dans les posts en attente.`);
        return;
      }
      onUpdatePost(target.id, {
        status: 'brouillon',
        rejectionReason: `Retour client (${previewPlatform}) : ${note}`,
      });
      const msg = `« ${target.title} » renvoyé en brouillon avec votre consigne.`;
      setCmdResult(msg);
      onLogMessage({
        channel: previewPlatform,
        kind: 'commande',
        recipient: 'Studio Créalux',
        summary: `Commande « ${clean} » → renvoyé en brouillon.`,
        mode: 'simulation_commande',
      });
      onToast(msg);
      return;
    }

    if (upper === 'PLANNING') {
      setTemplate('planning');
      setCmdResult('Récapitulatif Planning chargé dans l’aperçu mobile.');
      return;
    }

    if (upper === 'PACK') {
      triggerMonthlyPackZip({ brand, posts, events, settings });
      setCmdResult('Pack mensuel (.zip) généré et téléchargé.');
      onToast('Pack mensuel (.zip) téléchargé.');
      return;
    }

    setCmdResult(
      'Commande non reconnue. Essayez : VALIDE P1, VALIDE TOUT, MODIF P1 texte plus court, PLANNING ou PACK.'
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <SectionKicker>Interface client prioritaire</SectionKicker>
          <h1 className="cx-h2 mt-1">WhatsApp & Telegram</h1>
          <p className="mt-1 text-[14px] text-[var(--muted)]">
            Validez vos visuels, envoyez un planning ou transmettez un BAT d’impression directement
            dans la messagerie que votre client utilise déjà — sans lui imposer de nouveau mot de
            passe.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              triggerIcsDownload(events, brand.name);
              onToast('Calendrier .ics téléchargé (Google / Apple / Outlook).');
            }}
          >
            <Calendar className="h-3.5 w-3.5" />
            Export .ics
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              triggerMonthlyPackZip({ brand, posts, events, settings });
              onToast('Pack mensuel complet (.zip) généré.');
            }}
          >
            <Archive className="h-3.5 w-3.5" />
            Pack mensuel (.zip)
          </Button>
        </div>
      </div>

      {/* Honest connector status cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-[16px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="h-10 w-10 rounded-[12px] bg-[#E3F5E9] border border-[#1E7E45]/25 flex items-center justify-center">
                <SocialBrandGlyph id="whatsapp" className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-[16px] font-semibold">WhatsApp</h2>
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase text-[#1B6E3C]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1B6E3C]" />
                  Lien direct wa.me actif
                </div>
              </div>
            </div>
            <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded-full bg-[var(--surface-soft)] border border-[var(--hair-strong)] text-[var(--muted)]">
              Priorité #1
            </span>
          </div>
          <div className="rounded-[10px] border border-[var(--hair)] bg-[var(--page)] p-3 font-mono text-[11px] text-[var(--muted)] space-y-1">
            <div className="text-[var(--ink)] font-medium">
              Envoi 1-clic vers {settings.whatsappPhone}
            </div>
            <div>API Cloud WhatsApp Business (webhook bidirectionnel) : NON CONFIGURÉE</div>
          </div>
        </div>

        <div className="rounded-[16px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="h-10 w-10 rounded-[12px] bg-[#E4F0FA] border border-[#1D6DA8]/25 flex items-center justify-center">
                <SocialBrandGlyph id="telegram" className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-[16px] font-semibold">Telegram</h2>
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase text-[#1A5E91]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1A5E91]" />
                  Lien de partage t.me actif
                </div>
              </div>
            </div>
            <a
              href={tgDirectHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[11px] text-[#1A5E91] underline underline-offset-4"
            >
              Ouvrir canal
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <div className="rounded-[8px] border border-[var(--hair)] bg-[var(--page)] p-3 font-mono text-[11px] text-[var(--muted)] space-y-1">
            <div className="text-[var(--ink)] font-medium">
              Canal déclaré : @{sanitizeTelegramHandle(settings.telegramHandle) || 'non-defini'}
            </div>
            <div>Bot Token Telegram (réception automatique des réponses) : NON CONFIGURÉ</div>
          </div>
        </div>
      </section>

      {/* Main Composer + Live Phone Bubble Preview */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left: Composer & Settings */}
        <div className="xl:col-span-7 space-y-5">
          <div className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SectionKicker>Préparer un message client</SectionKicker>
              <span className="font-mono text-[11px] text-[var(--muted)]">
                {composedMessage.length} caractères
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'batch', label: `Lot (${pendingPosts.length})` },
                  { id: 'single', label: 'Post précis' },
                  { id: 'planning', label: 'Planning' },
                  { id: 'kit', label: 'Kit marque' },
                ] as { id: ComposerTemplate; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTemplate(item.id)}
                  className={`h-[40px] rounded-[8px] border text-[13px] font-medium cursor-pointer ${
                    template === item.id
                      ? 'border-[var(--cta)] bg-[var(--peach)]/70 text-[var(--ink)]'
                      : 'border-[var(--hair-strong)] bg-[var(--surface-soft)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {template === 'single' && (
              <div>
                <label className="block font-mono text-[11px] uppercase text-[var(--muted)] mb-1.5">
                  Publication à soumettre
                </label>
                <select
                  value={selectedPost?.id ?? ''}
                  onChange={(e) => setSelectedPostId(e.target.value)}
                  className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[13px]"
                >
                  {posts.map((p) => (
                    <option key={p.id} value={p.id}>
                      [{p.status}] {p.channel} — {p.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <textarea
              readOnly
              value={composedMessage}
              rows={9}
              aria-label="Contenu du message généré"
              className="w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] p-3.5 font-mono text-[12px] leading-relaxed text-[var(--ink)]"
            />

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleLogLaunch('whatsapp')}
                className="inline-flex h-[44px] items-center justify-center gap-2 rounded-[10px] bg-[#1B7A43] px-4 text-[13px] font-semibold text-white hover:bg-[#156436] whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" />
                Envoyer sur WhatsApp
              </a>
              <a
                href={tgHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleLogLaunch('telegram')}
                className="inline-flex h-[44px] items-center justify-center gap-2 rounded-[10px] bg-[#1D6DA8] px-4 text-[13px] font-semibold text-white hover:bg-[#175888] whitespace-nowrap"
              >
                <Send className="h-4 w-4" />
                Envoyer sur Telegram
              </a>
              <Button variant="ghost" size="md" onClick={handleCopy}>
                <Copy className="h-4 w-4" />
                Copier
              </Button>
            </div>
          </div>

          {/* Client contact & notification settings */}
          <div className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 space-y-4">
            <SectionKicker>Coordonnées & alertes automatiques prévues</SectionKicker>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[12px] font-medium mb-1">
                  Numéro WhatsApp client (indicatif)
                </label>
                <input
                  type="tel"
                  value={settings.whatsappPhone}
                  onChange={(e) => onUpdateSettings({ whatsappPhone: e.target.value })}
                  placeholder="+221 77 000 00 00"
                  className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">
                  Identifiant Telegram (@canal ou @client)
                </label>
                <input
                  type="text"
                  value={settings.telegramHandle}
                  onChange={(e) => onUpdateSettings({ telegramHandle: e.target.value })}
                  placeholder="atelierkarite_dakar"
                  className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">
                  Jour & heure du récapitulatif hebdo
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={settings.digestDay}
                    onChange={(e) => onUpdateSettings({ digestDay: e.target.value })}
                    className="h-[44px] rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-2.5 text-[13px]"
                  >
                    {WEEK_DAYS.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                  <input
                    type="time"
                    value={settings.digestTime}
                    onChange={(e) => onUpdateSettings({ digestTime: e.target.value })}
                    className="h-[44px] rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-2.5 font-mono text-[13px]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">Fuseau des alertes</label>
                <select
                  value={settings.timezone}
                  onChange={(e) =>
                    onUpdateSettings({ timezone: e.target.value as TimezoneId })
                  }
                  className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-2.5 font-mono text-[12px]"
                >
                  {Object.entries(TIMEZONE_LABELS).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[var(--hair)]">
              {(
                [
                  { key: 'notifyNewDrafts', label: 'Nouveaux brouillons prêts à valider' },
                  { key: 'notifyReminder48h', label: 'Rappel 48h avant un marronnier' },
                  { key: 'notifyValidationReceipt', label: 'Accusé de validation horodaté' },
                  { key: 'notifyPublishFailure', label: 'Alerte immédiate en cas d’échec' },
                  { key: 'notifyWeeklyDigest', label: 'Récapitulatif hebdomadaire' },
                ] as { key: keyof MessagingSettings; label: string }[]
              ).map((toggle) => (
                <label
                  key={toggle.key}
                  className="flex items-center gap-2.5 rounded-[8px] border border-[var(--hair)] bg-[var(--surface-soft)] px-3 py-2.5 text-[13px] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(settings[toggle.key])}
                    onChange={(e) => onUpdateSettings({ [toggle.key]: e.target.checked })}
                    className="h-4 w-4 accent-[var(--cta)]"
                  />
                  <span>{toggle.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Phone Bubble Preview + Command Simulator */}
        <div className="xl:col-span-5 space-y-5">
          {/* Phone preview */}
          <div className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <SectionKicker>Rendu sur téléphone</SectionKicker>
              <div className="inline-flex rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] p-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewPlatform('whatsapp')}
                  className={`h-[30px] px-2.5 rounded-[6px] text-[12px] font-medium cursor-pointer ${
                    previewPlatform === 'whatsapp'
                      ? 'bg-[#1B7A43] text-white'
                      : 'text-[var(--muted)]'
                  }`}
                >
                  WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewPlatform('telegram')}
                  className={`h-[30px] px-2.5 rounded-[6px] text-[12px] font-medium cursor-pointer ${
                    previewPlatform === 'telegram'
                      ? 'bg-[#1D6DA8] text-white'
                      : 'text-[var(--muted)]'
                  }`}
                >
                  Telegram
                </button>
              </div>
            </div>

            <div className="rounded-[22px] border-[4px] border-[#2B1D18] overflow-hidden shadow-md">
              {/* Chat header */}
              <div
                className={`px-4 py-3 flex items-center justify-between text-white ${
                  previewPlatform === 'whatsapp' ? 'bg-[#075E54]' : 'bg-[#2B6CB0]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-[11px] shrink-0">
                    CX
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold truncate">
                      Créalux · {brand.name}
                    </div>
                    <div className="text-[10px] opacity-80 truncate">
                      {previewPlatform === 'whatsapp'
                        ? settings.whatsappGroupLabel
                        : `@${sanitizeTelegramHandle(settings.telegramHandle) || 'canal'}`}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 rounded bg-white/15">
                  Aperçu
                </span>
              </div>

              {/* Chat body */}
              <div
                className={`p-3.5 space-y-2.5 max-h-[340px] overflow-y-auto ${
                  previewPlatform === 'whatsapp' ? 'bg-[#ECE5DD]' : 'bg-[#E6EEF5]'
                }`}
              >
                <div
                  className={`rounded-[10px] p-3 text-[11.5px] leading-relaxed whitespace-pre-wrap shadow-xs ${
                    previewPlatform === 'whatsapp'
                      ? 'bg-[#DCF8C6] text-[#1A2618] ml-4'
                      : 'bg-white text-[#1A202C] mr-4'
                  }`}
                >
                  {composedMessage}
                  <div className="mt-1.5 flex items-center justify-end gap-1 font-mono text-[9px] opacity-60">
                    <span>{settings.digestTime}</span>
                    <Check className="h-2.5 w-2.5" />
                  </div>
                </div>

                {previewPlatform === 'whatsapp' ? (
                  <div className="bg-white rounded-[10px] px-3 py-2 text-[11.5px] text-[#241712] mr-12 shadow-xs">
                    VALIDE P1
                    <div className="font-mono text-[9px] text-right opacity-50 mt-0.5">09:04</div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-1.5 mr-4">
                    <button
                      type="button"
                      onClick={() => executeCommand('VALIDE P1')}
                      className="rounded-[8px] bg-white/95 border border-[#1D6DA8]/30 py-1.5 text-[11px] font-semibold text-[#1D6DA8] cursor-pointer hover:bg-white"
                    >
                      Valider P1
                    </button>
                    <button
                      type="button"
                      onClick={() => executeCommand('PLANNING')}
                      className="rounded-[8px] bg-white/95 border border-[#1D6DA8]/30 py-1.5 text-[11px] font-semibold text-[#1D6DA8] cursor-pointer hover:bg-white"
                    >
                      Voir planning
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Interactive quick-reply tester */}
          <div className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-[var(--cta)]" />
                <span className="text-[14px] font-semibold">Testeur de réponses client</span>
              </div>
              <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded-full bg-[var(--peach)] text-[var(--cta)]">
                Simulation locale
              </span>
            </div>

            <p className="text-[12px] text-[var(--muted)]">
              Essayez ce qui se passera lorsqu’un client répond sur WhatsApp ou Telegram (met à
              jour vos vrais statuts dans Marronniers).
            </p>

            <div className="flex flex-wrap gap-1.5">
              {['VALIDE P1', 'MODIF P1 ton plus chaleureux', 'PLANNING', 'PACK'].map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => {
                    setCmdInput(cmd);
                    executeCommand(cmd);
                  }}
                  className="font-mono text-[11px] px-2.5 py-1.5 rounded-[6px] border border-[var(--hair-strong)] bg-[var(--surface-soft)] hover:bg-[var(--peach)]/50 cursor-pointer"
                >
                  {cmd}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                executeCommand(cmdInput);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={cmdInput}
                onChange={(e) => setCmdInput(e.target.value)}
                placeholder="Ex. VALIDE P1"
                className="flex-1 h-[40px] rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[12px]"
              />
              <Button type="submit" variant="primary" size="sm">
                Tester
              </Button>
            </form>

            {cmdResult && (
              <div className="rounded-[8px] border border-[var(--hair-strong)] bg-[var(--surface-soft)] px-3 py-2 text-[12px] text-[var(--ink)] flex items-start gap-2">
                <AlertCircle className="h-3.5 w-3.5 text-[var(--cta)] shrink-0 mt-0.5" />
                <span>{cmdResult}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Activity log */}
      <section className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <SectionKicker>Journal local des envois & copies</SectionKicker>
          <span className="font-mono text-[11px] text-[var(--muted)]">{logs.length} entrée(s)</span>
        </div>

        {logs.length === 0 ? (
          <p className="text-[13px] text-[var(--muted)] py-2">
            Aucun message envoyé ou copié durant cette session.
          </p>
        ) : (
          <div className="divide-y divide-[var(--hair)] border-t border-[var(--hair)]">
            {logs.slice(0, 6).map((entry) => (
              <div
                key={entry.id}
                className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[13px]"
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span
                    className={`font-mono text-[10px] uppercase px-2 py-0.5 rounded-full font-semibold ${
                      entry.channel === 'whatsapp'
                        ? 'bg-[#E3F5E9] text-[#1B6E3C]'
                        : 'bg-[#E4F0FA] text-[#1A5E91]'
                    }`}
                  >
                    {entry.channel}
                  </span>
                  <span className="font-medium text-[var(--ink)] truncate">{entry.summary}</span>
                  <span className="font-mono text-[10px] text-[var(--muted)]">
                    → {entry.recipient}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-[var(--muted)] inline-flex items-center gap-1 shrink-0">
                  <Clock className="h-3 w-3" />
                  {entry.createdAt}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
