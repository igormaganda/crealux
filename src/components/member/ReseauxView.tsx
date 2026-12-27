import { useState } from 'react';
import { Trash2, Edit3, Check, MessageCircle, Send, ArrowRight } from 'lucide-react';
import { ChannelId, MessagingSettings, SocialConnector, ViewDataState } from '../../types';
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
      <div>
        <SectionKicker>État réel des connecteurs</SectionKicker>
        <h1 className="cx-h2 mt-1">Réseaux sociaux</h1>
        <p className="mt-1 text-[14px] text-[var(--muted)]">
          Aucun badge décoratif : seul un connecteur vérifié affiche un point actif. Les autres
          indiquent la raison exacte et restent utilisables en export manuel.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {connectors.map((c) => {
          const isEditing = editing === c.channel;
          return (
            <div
              key={c.channel}
              className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[17px] font-semibold">{c.channel}</div>
                  <div className="mt-1 inline-flex items-center gap-2 font-mono text-[11px] uppercase">
                    {c.connected ? (
                      <>
                        <span
                          className="h-2 w-2 rounded-full bg-[var(--live)]"
                          aria-hidden="true"
                        />
                        <span className="text-[var(--ink)]">{c.statusLabel}</span>
                      </>
                    ) : (
                      <span className="text-[var(--flag)]">{c.statusLabel}</span>
                    )}
                  </div>
                </div>
                <span className="font-mono text-[10px] text-[var(--muted)] shrink-0">
                  Vérif. {c.lastCheck.slice(11)}
                </span>
              </div>

              <div className="rounded-[8px] border border-[var(--hair)] bg-[var(--page)] p-3 font-mono text-[12px] text-[var(--muted)]">
                {c.reason}
              </div>

              {isEditing ? (
                <div className="space-y-3 pt-1">
                  <div>
                    <label className="block text-[12px] font-medium mb-1">Compte déclaré (@pseudo)</label>
                    <input
                      type="text"
                      value={handleDraft}
                      onChange={(e) => setHandleDraft(e.target.value)}
                      className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium mb-1">Lien profil</label>
                    <input
                      type="url"
                      value={urlDraft}
                      onChange={(e) => setUrlDraft(e.target.value)}
                      className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[12px]"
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
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--hair)]">
                  <div className="min-w-0">
                    <div className="font-mono text-[13px] text-[var(--ink)] truncate">
                      {c.handle || 'Non déclaré'}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--muted)] truncate">
                      {c.profileUrl || '—'}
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
                        className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-[8px] border border-[var(--hair-strong)] text-[var(--muted)] hover:text-[var(--danger)] cursor-pointer"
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

      {/* Priority client messaging channels (honest status) */}
      <section className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <SectionKicker>Messagerie prioritaire client</SectionKicker>
            <h2 className="text-[17px] font-semibold mt-0.5">WhatsApp & Telegram</h2>
          </div>
          {onOpenMessaging && (
            <Button variant="primary" size="sm" onClick={onOpenMessaging}>
              Configurer & envoyer
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-[10px] border border-[var(--hair)] bg-[var(--surface-soft)] p-3.5 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#155E34]">
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </span>
              <span className="font-mono text-[10px] uppercase text-[#155E34]">wa.me actif</span>
            </div>
            <div className="font-mono text-[11px] text-[var(--muted)]">
              Numéro : {messaging?.whatsappPhone || '+221 77 412 88 90'} · API Cloud webhook en attente.
            </div>
          </div>
          <div className="rounded-[10px] border border-[var(--hair)] bg-[var(--surface-soft)] p-3.5 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#165380]">
                <Send className="h-4 w-4" />
                Telegram
              </span>
              <span className="font-mono text-[10px] uppercase text-[#165380]">t.me actif</span>
            </div>
            <div className="font-mono text-[11px] text-[var(--muted)]">
              Canal : @{messaging?.telegramHandle || 'atelierkarite_dakar'} · Bot Token non configuré.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
