import { useState } from 'react';
import {
  Plus,
  Check,
  X,
  Calendar as CalendarIcon,
  AlertCircle,
  Download,
  MessageCircle,
  Send,
} from 'lucide-react';
import {
  BrandVersion,
  ChannelId,
  MessagingSettings,
  PlanningEvent,
  SocialConnector,
  TimezoneId,
  ViewDataState,
} from '../../types';
import { TIMEZONE_LABELS } from '../../data/crealuxData';
import {
  buildTelegramShareUrl,
  buildWhatsAppUrl,
  formatPlanningDigestMessage,
  triggerIcsDownload,
} from '../../utils/messagingAndExports';
import {
  Button,
  EmptyBlock,
  ErrorBlock,
  Modal,
  SectionKicker,
} from '../ui/Primitives';

interface PlanningViewProps {
  events: PlanningEvent[];
  connectors: SocialConnector[];
  brand?: BrandVersion;
  messaging?: MessagingSettings;
  viewState: ViewDataState;
  onRetry: () => void;
  onUpdateEvent: (id: string, patch: Partial<PlanningEvent>) => void;
  onAddEvent: (ev: PlanningEvent) => void;
  onToast: (msg: string) => void;
}

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']; // Lundi-premier (Mars 2027 starts Monday!)

export function PlanningView({
  events,
  connectors,
  brand,
  messaging,
  viewState,
  onRetry,
  onUpdateEvent,
  onAddEvent,
  onToast,
}: PlanningViewProps) {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [addOpen, setAddOpen] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newDay, setNewDay] = useState(14);
  const [newTime, setNewTime] = useState('10:00');
  const [newChannel, setNewChannel] = useState<ChannelId>('Instagram');
  const [newTz, setNewTz] = useState<TimezoneId>('Africa/Dakar');

  if (viewState === 'error') return <ErrorBlock onRetry={onRetry} />;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const dayStr = String(newDay).padStart(2, '0');
    onAddEvent({
      id: `pl-${Date.now()}`,
      day: newDay,
      dateIso: `2027-03-${dayStr}`,
      title: newTitle.trim(),
      channel: newChannel,
      time: newTime,
      timezone: newTz,
      source: 'ÉVÉNEMENT CLIENT',
      state: 'acceptee',
      isClientEvent: true,
    });
    setAddOpen(false);
    setNewTitle('');
    onToast(`Événement client ajouté au ${dayStr} mars 2027.`);
  };

  const activeCount = connectors.filter((c) => c.connected).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <SectionKicker>Mars 2027 · Sources explicites</SectionKicker>
          <h1 className="cx-h2 mt-1">Planning éditorial</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-[8px] border border-[var(--hair-strong)] bg-[var(--panel)] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`h-[34px] px-3 rounded-[6px] text-[13px] font-medium cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[var(--ink)] text-[var(--page)]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Liste
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`h-[34px] px-3 rounded-[6px] text-[13px] font-medium cursor-pointer ${
                viewMode === 'calendar'
                  ? 'bg-[var(--ink)] text-[var(--page)]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Agenda mensuel
            </button>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              triggerIcsDownload(events, brand?.name || 'Ma Marque');
              onToast('Agenda .ics téléchargé (Google, Apple, Outlook).');
            }}
          >
            <Download className="h-3.5 w-3.5" />
            Export .ics
          </Button>
          {brand && (
            <>
              <a
                href={buildWhatsAppUrl(
                  messaging?.whatsappPhone || '+221 77 412 88 90',
                  formatPlanningDigestMessage(events, brand)
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[36px] items-center gap-1.5 rounded-[8px] bg-[#1B7A43] px-3 text-[12px] font-semibold text-white hover:bg-[#156436] whitespace-nowrap"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
              <a
                href={buildTelegramShareUrl(formatPlanningDigestMessage(events, brand))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[36px] items-center gap-1.5 rounded-[8px] bg-[#1D6DA8] px-3 text-[12px] font-semibold text-white hover:bg-[#175888] whitespace-nowrap"
              >
                <Send className="h-3.5 w-3.5" />
                Telegram
              </a>
            </>
          )}
          <Button variant="primary" size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Événement client
          </Button>
        </div>
      </div>

      {/* Honest connector status banner */}
      <div className="rounded-[10px] border border-[var(--hair-strong)] bg-[var(--panel)] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 text-[var(--flag)] mt-0.5" />
          <div className="font-mono text-[12px] text-[var(--ink)]">
            {activeCount} / {connectors.length} connecteur(s) actif(s) —{' '}
            <span className="text-[var(--muted)]">
              Instagram & LinkedIn en attente d’activation API (export manuel actif).
            </span>
          </div>
        </div>
      </div>

      {viewState === 'empty' || events.length === 0 ? (
        <EmptyBlock
          title="Aucune échéance au planning"
          message="Ajoutez un événement propre à votre activité (lancement, salon, promotion locale) ou chargez vos marronniers."
          actionLabel="Ajouter un événement"
          onAction={() => setAddOpen(true)}
        />
      ) : viewMode === 'list' ? (
        <div className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] divide-y divide-[var(--hair)]">
          {events
            .slice()
            .sort((a, b) => a.day - b.day)
            .map((ev) => (
              <div
                key={ev.id}
                className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] uppercase">
                    <span className="text-[var(--ink)] font-medium">
                      {ev.dateIso} · {ev.time}
                    </span>
                    <span className="text-[var(--muted)]">{TIMEZONE_LABELS[ev.timezone]}</span>
                    <span className="text-[var(--muted)]">· {ev.channel}</span>
                    {ev.state === 'programmee' && (
                      <span className="inline-flex items-center gap-1 text-[var(--live-text)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--live)]" />
                        Programmée
                      </span>
                    )}
                    {ev.state === 'acceptee' && (
                      <span className="inline-flex items-center gap-1 text-[var(--flag)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--flag)]" />
                        Acceptée
                      </span>
                    )}
                    {ev.state === 'suggestion' && (
                      <span className="text-[var(--muted)]">Suggestion</span>
                    )}
                    {ev.state === 'ecartee' && (
                      <span className="text-[var(--muted)] line-through">Écartée</span>
                    )}
                  </div>
                  <div
                    className={`text-[15px] font-medium ${
                      ev.state === 'ecartee'
                        ? 'text-[var(--muted)] line-through'
                        : 'text-[var(--ink)]'
                    }`}
                  >
                    {ev.title}
                  </div>
                  <div className="font-mono text-[11px] uppercase text-[var(--muted)]">
                    SOURCE : {ev.source}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    aria-label={`Déplacer ${ev.title}`}
                    value={ev.day}
                    onChange={(e) => {
                      const d = Number(e.target.value);
                      onUpdateEvent(ev.id, {
                        day: d,
                        dateIso: `2027-03-${String(d).padStart(2, '0')}`,
                      });
                      onToast(`Déplacé au ${String(d).padStart(2, '0')} mars.`);
                    }}
                    className="h-[36px] rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-2 font-mono text-[12px]"
                  >
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        {String(d).padStart(2, '0')} mars
                      </option>
                    ))}
                  </select>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      onUpdateEvent(ev.id, { state: 'acceptee' });
                      onToast(`Suggestion acceptée — « ${ev.title} ».`);
                    }}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Accepter
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label="Écarter"
                    onClick={() => {
                      onUpdateEvent(ev.id, { state: 'ecartee' });
                      onToast(`Écartée — « ${ev.title} ».`);
                    }}
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
        </div>
      ) : (
        <div className="space-y-3">
          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-[var(--muted)]">
            <span>Suggestion (texte atténué)</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--flag)]" />
              Acceptée
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--live)]" />
              Programmée + heure
            </span>
            <span className="line-through">Écartée</span>
          </div>

          <div className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] overflow-x-auto">
            <div className="min-w-[680px]">
              <div className="grid grid-cols-7 border-b border-[var(--hair-strong)]">
                {WEEKDAYS.map((w) => (
                  <div
                    key={w}
                    className="py-2.5 px-3 font-mono text-[11px] uppercase text-[var(--muted)] border-r border-[var(--hair)] last:border-r-0"
                  >
                    {w}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                  const dayEvents = events.filter((e) => e.day === day);
                  return (
                    <div
                      key={day}
                      className="min-h-[96px] p-2 border-r border-b border-[var(--hair)] last:border-r-0 flex flex-col gap-1.5"
                    >
                      <div className="font-mono text-[11px] text-[var(--muted)]">{day}</div>
                      {dayEvents.map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() =>
                            onUpdateEvent(ev.id, {
                              state:
                                ev.state === 'suggestion'
                                  ? 'acceptee'
                                  : ev.state === 'acceptee'
                                  ? 'programmee'
                                  : ev.state === 'programmee'
                                  ? 'ecartee'
                                  : 'suggestion',
                            })
                          }
                          className={`text-left text-[11px] leading-snug p-1.5 rounded-[6px] border border-[var(--hair)] hover:bg-[var(--hover)] cursor-pointer ${
                            ev.state === 'ecartee'
                              ? 'text-[var(--muted)] line-through opacity-70'
                              : ev.state === 'suggestion'
                              ? 'text-[var(--muted)]'
                              : 'text-[var(--ink)] font-medium'
                          }`}
                        >
                          <div className="flex items-center gap-1">
                            {ev.state === 'programmee' && (
                              <span className="h-1.5 w-1.5 rounded-full bg-[var(--live)] shrink-0" />
                            )}
                            {ev.state === 'acceptee' && (
                              <span className="h-1.5 w-1.5 rounded-full bg-[var(--flag)] shrink-0" />
                            )}
                            <span className="truncate">{ev.title}</span>
                          </div>
                          {ev.state === 'programmee' && (
                            <div className="font-mono text-[10px] text-[var(--muted)] mt-0.5">
                              {ev.time}
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <p className="font-mono text-[11px] text-[var(--muted)]">
            <CalendarIcon className="inline h-3 w-3 mr-1" />
            Cliquez sur une carte dans l’agenda pour faire avancer son statut.
          </p>
        </div>
      )}

      <Modal
        open={addOpen}
        title="Ajouter un événement client"
        onClose={() => setAddOpen(false)}
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium mb-1.5">Intitulé</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Ex. Vente privée boutique Almadies"
              className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[14px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-medium mb-1.5">Jour (mars 2027)</label>
              <input
                type="number"
                min={1}
                max={31}
                value={newDay}
                onChange={(e) => setNewDay(Number(e.target.value))}
                className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium mb-1.5">Heure locale</label>
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[14px]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-medium mb-1.5">Canal</label>
              <select
                value={newChannel}
                onChange={(e) => setNewChannel(e.target.value as ChannelId)}
                className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[14px]"
              >
                <option>Instagram</option>
                <option>Facebook</option>
                <option>TikTok</option>
                <option>LinkedIn</option>
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-medium mb-1.5">Fuseau</label>
              <select
                value={newTz}
                onChange={(e) => setNewTz(e.target.value as TimezoneId)}
                className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[12px]"
              >
                {Object.entries(TIMEZONE_LABELS).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" size="md" onClick={() => setAddOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" size="md">
              Ajouter au planning
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
