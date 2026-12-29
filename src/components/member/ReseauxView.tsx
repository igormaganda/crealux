import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Edit3,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { ChannelId, MessagingSettings, SocialConnector, ViewDataState } from '../../types';
import { PLATFORM_SPECS } from '../../utils/campaignFormats';
import { SocialBrandGlyph } from '../storefront/SocialEcosystemSection';
import { Button, EmptyBlock, ErrorBlock, SectionKicker } from '../ui/Primitives';

interface ReseauxViewProps {
  connectors: SocialConnector[];
  messaging?: MessagingSettings;
  viewState: ViewDataState;
  onRetry: () => void;
  onUpdateConnector: (channel: ChannelId, patch: Partial<SocialConnector>) => void;
  onOpenMessaging?: () => void;
  onToast: (msg: string) => void;
}

const CHANNEL_ACCENT_BG: Record<ChannelId, string> = {
  Facebook: 'bg-[#EEF4FC] border-[#1877F2]/20',
  Instagram: 'bg-[#FDF0F5] border-[#E4405F]/20',
  TikTok: 'bg-[#F2F2F2] border-black/15',
  LinkedIn: 'bg-[#EDF4FA] border-[#0A66C2]/20',
};

export function ReseauxView({
  connectors,
  messaging,
  viewState,
  onRetry,
  onUpdateConnector,
  onOpenMessaging,
  onToast,
}: ReseauxViewProps) {
  const [editing, setEditing] = useState<ChannelId | null>(null);
  const [handleDraft, setHandleDraft] = useState('');
  const [urlDraft, setUrlDraft] = useState('');

  if (viewState === 'error') return <ErrorBlock onRetry={onRetry} />;
  if (viewState === 'empty') {
    return (
      <EmptyBlock
        title="Aucun compte déclaré"
        message="Déclarez vos comptes Instagram, TikTok, Facebook ou LinkedIn. Leur état réel d’activation API reste affiché honnêtement."
      />
    );
  }

  const connectedCount = connectors.filter((c) => c.connected).length;
  const declaredCount = connectors.filter((c) => Boolean(c.handle?.trim())).length;

  const startEdit = (c: SocialConnector) => {
    setEditing(c.channel);
    setHandleDraft(c.handle);
    setUrlDraft(c.profileUrl);
  };

  const saveEdit = (channel: ChannelId) => {
    onUpdateConnector(channel, {
      handle: handleDraft.trim(),
      profileUrl: urlDraft.trim(),
    });
    setEditing(null);
    onToast(`Compte ${channel} mis à jour.`);
  };

  return (
    <div className="space-y-6">
      {/* Header + quick summary */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <SectionKicker>État réel des connecteurs · Zéro badge fictif</SectionKicker>
          <h1 className="cx-h2 mt-1">Réseaux sociaux</h1>
          <p className="mt-1 text-[14px] text-[var(--muted)] leading-relaxed">
            Seul un connecteur vérifié affiche un point actif. Les autres indiquent la raison
            exacte et restent immédiatement exploitables en export manuel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] px-3.5 py-2 font-mono text-[11px] flex items-center gap-2">
            <span className="text-[var(--muted)]">DÉCLARÉS</span>
            <span className="font-semibold text-[var(--ink)]">
              {declaredCount} / {connectors.length}
            </span>
          </div>
          <div className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] px-3.5 py-2 font-mono text-[11px] flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                connectedCount > 0 ? 'bg-[#1B7A43]' : 'bg-[var(--flag)]'
              }`}
              aria-hidden="true"
            />
            <span className="font-semibold text-[var(--ink)]">
              {connectedCount} API active{connectedCount > 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </header>

      {/* Connector cards with official social glyphs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {connectors.map((c) => {
          const isEditing = editing === c.channel;
          const spec = PLATFORM_SPECS[c.channel];
          return (
            <div
              key={c.channel}
              className="rounded-[18px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`h-11 w-11 rounded-[14px] border flex items-center justify-center shrink-0 ${CHANNEL_ACCENT_BG[c.channel]}`}
                    >
                      <SocialBrandGlyph id={spec.glyphId} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-[17px] font-semibold text-[var(--ink)]">
                          {c.channel}
                        </h2>
                        <span className="font-mono text-[10px] uppercase text-[var(--muted)]">
                          {spec.defaultFormat}
                        </span>
                      </div>
                      <div className="mt-1 inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            c.connected ? 'bg-[#1B7A43]' : 'bg-[var(--flag)]'
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={
                            c.connected ? 'text-[#156436] font-semibold' : 'text-[var(--flag)]'
                          }
                        >
                          {c.statusLabel}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-[var(--muted)] shrink-0">
                    Vérif. {c.lastCheck.slice(11)}
                  </span>
                </div>

                <div className="rounded-[10px] border border-[var(--hair)] bg-[var(--page)] p-3 font-mono text-[11.5px] text-[var(--muted)] leading-relaxed">
                  {c.reason}
                </div>
              </div>

              {isEditing ? (
                <div className="space-y-3 pt-2 border-t border-[var(--hair)]">
                  <div>
                    <label className="block text-[12px] font-medium mb-1">
                      Compte déclaré (@pseudo)
                    </label>
                    <input
                      type="text"
                      value={handleDraft}
                      onChange={(e) => setHandleDraft(e.target.value)}
                      placeholder={`@votremarque_${c.channel.toLowerCase()}`}
                      className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium mb-1">Lien profil</label>
                    <input
                      type="url"
                      value={urlDraft}
                      onChange={(e) => setUrlDraft(e.target.value)}
                      placeholder="https://..."
                      className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[12px]"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="primary" size="sm" onClick={() => saveEdit(c.channel)}>
                      <Check className="h-3.5 w-3.5" />
                      Enregistrer
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setEditing(null)}>
                      Annuler
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--hair)]">
                  <div className="min-w-0">
                    <div className="font-mono text-[13px] font-medium text-[var(--ink)] truncate">
                      {c.handle || 'Non déclaré'}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--muted)] truncate">
                      {c.profileUrl || 'Aucun lien enregistré'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button variant="ghost" size="sm" onClick={() => startEdit(c)}>
                      <Edit3 className="h-3.5 w-3.5" />
                      Éditer
                    </Button>
                    {c.handle && (
                      <button
                        type="button"
                        aria-label={`Effacer le compte ${c.channel}`}
                        onClick={() => {
                          onUpdateConnector(c.channel, { handle: '', profileUrl: '' });
                          onToast(`Compte déclaré retiré (${c.channel}).`);
                        }}
                        className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-[10px] border border-[var(--hair-strong)] text-[var(--muted)] hover:text-[var(--danger)] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Priority client messaging banner in signature dark-plum style */}
      <section
        className="rounded-[20px] border border-white/10 p-5 sm:p-6 space-y-4 text-[#FBF5EE]"
        style={{
          background:
            'radial-gradient(circle at 90% 12%, rgba(255,106,43,0.20), transparent 45%), linear-gradient(160deg, #2D1728 0%, #241712 100%)',
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#FFBE94]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Messagerie prioritaire client</span>
            </div>
            <h2 className="text-[20px] font-bold text-[#FBF5EE]">
              WhatsApp &amp; Telegram pour valider sans friction
            </h2>
          </div>
          {onOpenMessaging && (
            <Button variant="primary" size="sm" onClick={onOpenMessaging}>
              Configurer &amp; envoyer
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-[12px] border border-white/12 bg-white/[0.06] p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#FBF5EE]">
                <SocialBrandGlyph id="whatsapp" className="h-5 w-5" />
                WhatsApp
              </span>
              <span className="rounded-full bg-[#25D366]/20 border border-[#25D366]/40 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#8DF0B2]">
                wa.me actif
              </span>
            </div>
            <div className="font-mono text-[11px] text-[#FBF5EE]/70">
              {messaging?.whatsappPhone || '+221 77 412 88 90'} · API Cloud webhook en attente.
            </div>
          </div>
          <div className="rounded-[12px] border border-white/12 bg-white/[0.06] p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#FBF5EE]">
                <SocialBrandGlyph id="telegram" className="h-5 w-5" />
                Telegram
              </span>
              <span className="rounded-full bg-[#229ED9]/20 border border-[#229ED9]/40 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#9AD9FA]">
                t.me actif
              </span>
            </div>
            <div className="font-mono text-[11px] text-[#FBF5EE]/70">
              @{messaging?.telegramHandle || 'atelierkarite_dakar'} · Bot Token non configuré.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
