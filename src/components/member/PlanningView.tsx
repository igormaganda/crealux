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
  ChevronLeft,
  ChevronRight,
  Layers,
  Zap,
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
  ALL_CHANNELS,
  DEFAULT_CAMPAIGN_CHANNELS,
  MONTHS_2027,
  PLATFORM_SPECS,
  buildPromoCarouselSlides,
  getEventChannels,
  getMonthOption,
} from '../../utils/campaignFormats';
import {
  buildTelegramShareUrl,
  buildWhatsAppUrl,
  formatPlanningDigestMessage,
  triggerIcsDownload,
} from '../../utils/messagingAndExports';
import { SocialBrandGlyph } from '../storefront/SocialEcosystemSection';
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

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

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
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('calendar');
  const [selectedMonth, setSelectedMonth] = useState<string>('2027-03');
  const [platformFilter, setPlatformFilter] = useState<'all' | ChannelId>('all');
  const [detailEvent, setDetailEvent] = useState<PlanningEvent | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newMonth, setNewMonth] = useState('2027-03');
  const [newDay, setNewDay] = useState(14);
  const [newTime, setNewTime] = useState('10:00');
  const [newChannels, setNewChannels] = useState<ChannelId[]>([...DEFAULT_CAMPAIGN_CHANNELS]);
  const [newIsPromo, setNewIsPromo] = useState(false);
  const [newAutoPublish, setNewAutoPublish] = useState(true);
  const [newTz, setNewTz] = useState<TimezoneId>('Africa/Dakar');

  if (viewState === 'error') return <ErrorBlock onRetry={onRetry} />;

  const monthIdx = MONTHS_2027.findIndex((m) => m.key === selectedMonth);
  const activeMonthMeta = getMonthOption(selectedMonth === 'all' ? '2027-03' : selectedMonth);

  const filteredEvents = events.filter((ev) => {
    const evMonth = ev.dateIso.slice(0, 7);
    const matchesMonth =
      viewMode === 'list' && selectedMonth === 'all' ? true : evMonth === activeMonthMeta.key;
    if (!matchesMonth) return false;
    if (platformFilter === 'all') return true;
    return getEventChannels(ev).includes(platformFilter);
  });

  const stepMonth = (delta: number) => {
    const currentIndex = monthIdx === -1 ? 2 : monthIdx;
    const nextIdx = Math.max(0, Math.min(MONTHS_2027.length - 1, currentIndex + delta));
    setSelectedMonth(MONTHS_2027[nextIdx].key);
  };

  const toggleNewChannel = (ch: ChannelId) => {
    setNewChannels((prev) => {
      if (prev.includes(ch)) {
        if (prev.length <= 1) return prev;
        return prev.filter((x) => x !== ch);
      }
      return [...prev, ch];
    });
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const targetMeta = getMonthOption(newMonth);
    const clampedDay = Math.max(1, Math.min(targetMeta.daysInMonth, newDay));
    const dayStr = String(clampedDay).padStart(2, '0');
    const chosen = newChannels.length > 0 ? newChannels : [...DEFAULT_CAMPAIGN_CHANNELS];
    onAddEvent({
      id: `pl-${Date.now()}`,
      day: clampedDay,
      dateIso: `${newMonth}-${dayStr}`,
      title: newTitle.trim(),
      channel: chosen.includes('Instagram') ? 'Instagram' : chosen[0],
      channels: chosen,
      isPromo: newIsPromo,
      autoPublish: newAutoPublish,
      time: newTime,
      timezone: newTz,
      source: 'ÉVÉNEMENT CLIENT',
      state: 'acceptee',
      isClientEvent: true,
    });
    setSelectedMonth(newMonth);
    setAddOpen(false);
    setNewTitle('');
    setNewIsPromo(false);
    setNewChannels([...DEFAULT_CAMPAIGN_CHANNELS]);
    onToast(`Événement ajouté au ${dayStr} ${targetMeta.label} (${chosen.join(', ')}).`);
  };

  const activeCount = connectors.filter((c) => c.connected).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <SectionKicker>
            {selectedMonth === 'all' && viewMode === 'list'
              ? 'Année 2027 · Tous les mois'
              : `${activeMonthMeta.label} · Sources explicites`}
          </SectionKicker>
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
              onClick={() => {
                setViewMode('calendar');
                if (selectedMonth === 'all') setSelectedMonth('2027-03');
              }}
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
              triggerIcsDownload(filteredEvents.length ? filteredEvents : events, brand?.name || 'Ma Marque');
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
                  formatPlanningDigestMessage(filteredEvents, brand)
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[36px] items-center gap-1.5 rounded-[8px] bg-[#1B7A43] px-3 text-[12px] font-semibold text-white hover:bg-[#156436] whitespace-nowrap"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
              <a
                href={buildTelegramShareUrl(formatPlanningDigestMessage(filteredEvents, brand))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[36px] items-center gap-1.5 rounded-[8px] bg-[#1D6DA8] px-3 text-[12px] font-semibold text-white hover:bg-[#175888] whitespace-nowrap"
              >
                <Send className="h-3.5 w-3.5" />
                Telegram
              </a>
            </>
          )}
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setNewMonth(activeMonthMeta.key);
              setAddOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Événement client
          </Button>
        </div>
      </div>

      {/* Month & Platform Filters Toolbar */}
      <div className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-3.5 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Month filter */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-[10.5px] uppercase text-[var(--muted)] mr-1">
              Mois :
            </span>
            <button
              type="button"
              onClick={() => stepMonth(-1)}
              aria-label="Mois précédent"
              className="h-[34px] w-[34px] rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] inline-flex items-center justify-center hover:bg-[var(--hover)] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <select
              aria-label="Filtrer par mois"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="h-[34px] rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[12px] font-semibold text-[var(--ink)] cursor-pointer"
            >
              {viewMode === 'list' && <option value="all">Tous les mois (2027)</option>}
              {MONTHS_2027.map((m) => {
                const count = events.filter((e) => e.dateIso.slice(0, 7) === m.key).length;
                return (
                  <option key={m.key} value={m.key}>
                    {m.label} ({count})
                  </option>
                );
              })}
            </select>
            <button
              type="button"
              onClick={() => stepMonth(1)}
              aria-label="Mois suivant"
              className="h-[34px] w-[34px] rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] inline-flex items-center justify-center hover:bg-[var(--hover)] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="font-mono text-[11px] text-[var(--muted)] ml-1">
              {filteredEvents.length} campagne(s) affichée(s)
            </span>
          </div>

          {/* Platform filter chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPlatformFilter('all')}
              className={`h-[32px] px-3 rounded-full border text-[11.5px] font-medium cursor-pointer ${
                platformFilter === 'all'
                  ? 'bg-[var(--ink)] border-[var(--ink)] text-[var(--page)]'
                  : 'bg-[var(--page)] border-[var(--hair-strong)] text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Toutes
            </button>
            {ALL_CHANNELS.map((ch) => {
              const spec = PLATFORM_SPECS[ch];
              const active = platformFilter === ch;
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setPlatformFilter(active ? 'all' : ch)}
                  className="h-[32px] px-2.5 rounded-full border text-[11.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  style={
                    active
                      ? {
                          backgroundColor: spec.dotColor,
                          borderColor: spec.dotColor,
                          color: '#FFFFFF',
                        }
                      : {
                          backgroundColor: spec.softBg,
                          borderColor: spec.borderColor,
                          color: spec.textColor,
                        }
                  }
                >
                  <SocialBrandGlyph id={spec.glyphId} className="h-3.5 w-3.5 shrink-0" />
                  <span>{ch}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick month pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2 border-t border-[var(--hair)]">
          {MONTHS_2027.map((m) => {
            const count = events.filter(
              (e) =>
                e.dateIso.slice(0, 7) === m.key &&
                (platformFilter === 'all' || getEventChannels(e).includes(platformFilter))
            ).length;
            const active = selectedMonth === m.key;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setSelectedMonth(m.key)}
                className={`h-[30px] px-2.5 rounded-full border font-mono text-[10.5px] whitespace-nowrap cursor-pointer shrink-0 inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-[var(--cta)] border-[var(--cta)] text-white font-semibold'
                    : count > 0
                    ? 'bg-[var(--page)] border-[var(--hair-strong)] text-[var(--ink)] hover:bg-[var(--hover)]'
                    : 'bg-transparent border-[var(--hair)] text-[var(--muted)]/70 hover:text-[var(--ink)]'
                }`}
              >
                <span>{m.shortLabel}</span>
                {count > 0 && (
                  <span className={`text-[9.5px] ${active ? 'text-white/90' : 'text-[var(--muted)]'}`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Honest connector status banner */}
      <div className="rounded-[10px] border border-[var(--hair-strong)] bg-[var(--panel)] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 text-[var(--flag)] mt-0.5" />
          <div className="font-mono text-[11.5px] text-[var(--ink)]">
            {activeCount} / {connectors.length} page(s) connectée(s) —{' '}
            <span className="text-[var(--muted)]">
              Auto-publication active uniquement sur les pages reliées après validation humaine.
            </span>
          </div>
        </div>
      </div>

      {viewState === 'empty' ? (
        <EmptyBlock
          title="Aucune échéance au planning"
          message="Ajoutez un événement propre à votre activité (lancement, salon, promotion locale) ou changez de mois."
          actionLabel="Ajouter un événement"
          onAction={() => setAddOpen(true)}
        />
      ) : viewMode === 'list' ? (
        filteredEvents.length === 0 ? (
          <EmptyBlock
            title={`Aucune publication pour ${selectedMonth === 'all' ? 'ce filtre' : activeMonthMeta.label}`}
            message="Changez de mois ou de plateforme, ou planifiez une nouvelle campagne."
            actionLabel="Ajouter un événement"
            onAction={() => {
              setNewMonth(activeMonthMeta.key);
              setAddOpen(true);
            }}
          />
        ) : (
          <div className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] divide-y divide-[var(--hair)]">
            {filteredEvents
              .slice()
              .sort((a, b) => a.dateIso.localeCompare(b.dateIso))
              .map((ev) => {
                const evChannels = getEventChannels(ev);
                return (
                  <div
                    key={ev.id}
                    className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] uppercase">
                        <span className="text-[var(--ink)] font-semibold">
                          {ev.dateIso} · {ev.time}
                        </span>
                        <span className="text-[var(--muted)]">{TIMEZONE_LABELS[ev.timezone]}</span>
                        {ev.state === 'programmee' && (
                          <span className="text-[var(--live-text)] font-semibold">Programmée</span>
                        )}
                        {ev.state === 'acceptee' && (
                          <span className="text-[var(--flag)] font-semibold">Acceptée</span>
                        )}
                        {ev.state === 'suggestion' && (
                          <span className="text-[var(--muted)]">Suggestion</span>
                        )}
                        {ev.state === 'ecartee' && (
                          <span className="text-[var(--muted)] line-through">Écartée</span>
                        )}
                      </div>

                      <div
                        className={`text-[15px] font-semibold ${
                          ev.state === 'ecartee'
                            ? 'text-[var(--muted)] line-through'
                            : 'text-[var(--ink)]'
                        }`}
                      >
                        {ev.title}
                      </div>

                      {/* Platform visual badges + Promo IG Carousel badge */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {evChannels.map((ch) => {
                          const spec = PLATFORM_SPECS[ch];
                          return (
                            <span
                              key={ch}
                              className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10.5px] font-semibold"
                              style={{
                                backgroundColor: spec.softBg,
                                borderColor: spec.borderColor,
                                color: spec.textColor,
                              }}
                            >
                              <SocialBrandGlyph id={spec.glyphId} className="h-3 w-3" />
                              {ch}
                            </span>
                          );
                        })}
                        {ev.isPromo && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#F5C1D9] bg-[#FFF0F6] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#A61A5B]">
                            <Layers className="h-3 w-3" />
                            Carrousel IG
                          </span>
                        )}
                        {ev.autoPublish && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#1B7A43]/30 bg-[#E2F1E8] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#156436]">
                            <Zap className="h-3 w-3" />
                            Auto-pub
                          </span>
                        )}
                      </div>

                      <div className="font-mono text-[10.5px] uppercase text-[var(--muted)]">
                        SOURCE : {ev.source}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Button variant="ghost" size="sm" onClick={() => setDetailEvent(ev)}>
                        Détails
                      </Button>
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
                );
              })}
          </div>
        )
      ) : (
        <div className="space-y-3">
          {/* Visual Platform + State Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-[var(--muted)]">
            <div className="flex flex-wrap items-center gap-3">
              {ALL_CHANNELS.map((ch) => {
                const spec = PLATFORM_SPECS[ch];
                return (
                  <span key={ch} className="inline-flex items-center gap-1.5 text-[var(--ink)]">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: spec.dotColor }}
                    />
                    {ch}
                  </span>
                );
              })}
              <span className="inline-flex items-center gap-1 text-[#A61A5B]">
                <Layers className="h-3 w-3" /> Promo = Carrousel IG
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span>Suggestion</span>
              <span className="text-[var(--flag)] font-semibold">Acceptée</span>
              <span className="text-[var(--live-text)] font-semibold">Programmée</span>
              <span className="line-through">Écartée</span>
            </div>
          </div>

          <div className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] overflow-x-auto">
            <div className="min-w-[740px]">
              <div className="grid grid-cols-7 border-b border-[var(--hair-strong)] bg-[var(--surface-soft)]">
                {WEEKDAYS.map((w) => (
                  <div
                    key={w}
                    className="py-2.5 px-3 font-mono text-[11px] uppercase font-semibold text-[var(--muted)] border-r border-[var(--hair)] last:border-r-0"
                  >
                    {w}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {/* Leading blank cells so day 1 aligns to its real weekday */}
                {Array.from({ length: activeMonthMeta.startOffsetMonday }).map((_, i) => (
                  <div
                    key={`pad-${i}`}
                    className="min-h-[112px] p-2 border-r border-b border-[var(--hair)] bg-[var(--surface-soft)]/50"
                  />
                ))}
                {Array.from({ length: activeMonthMeta.daysInMonth }, (_, i) => i + 1).map((day) => {
                  const dayEvents = filteredEvents.filter((e) => e.day === day);
                  return (
                    <div
                      key={day}
                      className="min-h-[112px] p-2 border-r border-b border-[var(--hair)] flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-semibold text-[var(--muted)]">
                          {day}
                        </span>
                        {dayEvents.length > 0 && (
                          <span className="font-mono text-[9.5px] text-[var(--muted)]">
                            {dayEvents.length}
                          </span>
                        )}
                      </div>
                      {dayEvents.map((ev) => {
                        const evChannels = getEventChannels(ev);
                        const primarySpec = PLATFORM_SPECS[evChannels[0]];
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => setDetailEvent(ev)}
                            className={`text-left p-2 rounded-[8px] border transition-transform hover:-translate-y-0.5 cursor-pointer space-y-1.5 ${
                              ev.state === 'ecartee' ? 'opacity-55 line-through' : ''
                            }`}
                            style={{
                              backgroundColor: primarySpec.softBg,
                              borderColor: primarySpec.borderColor,
                            }}
                          >
                            {/* Distinct platform icons row */}
                            <div className="flex items-center justify-between gap-1">
                              <div className="flex items-center gap-0.5 flex-wrap">
                                {evChannels.map((ch) => (
                                  <span
                                    key={ch}
                                    title={ch}
                                    className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-white border border-black/10"
                                  >
                                    <SocialBrandGlyph
                                      id={PLATFORM_SPECS[ch].glyphId}
                                      className="h-3 w-3"
                                    />
                                  </span>
                                ))}
                              </div>
                              {ev.autoPublish && (
                                <Zap
                                  className="h-3 w-3 text-[#1B7A43] shrink-0"
                                  aria-label="Auto-publication"
                                />
                              )}
                            </div>

                            <div className="text-[11px] font-semibold leading-tight text-[var(--ink)] line-clamp-2">
                              {ev.title}
                            </div>

                            <div className="flex items-center justify-between gap-1 font-mono text-[9.5px]">
                              <span
                                className={
                                  ev.state === 'programmee'
                                    ? 'text-[var(--live-text)] font-semibold'
                                    : ev.state === 'acceptee'
                                    ? 'text-[var(--flag)] font-semibold'
                                    : 'text-[var(--muted)]'
                                }
                              >
                                {ev.time}
                              </span>
                              {ev.isPromo && (
                                <span className="text-[#A61A5B] font-semibold uppercase">
                                  IG Carrousel
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="font-mono text-[11px] text-[var(--muted)]">
            <CalendarIcon className="inline h-3 w-3 mr-1" />
            Cliquez sur une carte dans l’agenda pour voir les plateformes, le carrousel Instagram et
            modifier la date ou le statut.
          </p>
        </div>
      )}

      {/* Event detail modal */}
      <Modal
        open={Boolean(detailEvent)}
        title={detailEvent ? detailEvent.title : ''}
        onClose={() => setDetailEvent(null)}
      >
        {detailEvent && (() => {
          const evChannels = getEventChannels(detailEvent);
          const evMonthKey = detailEvent.dateIso.slice(0, 7);
          const evMonthMeta = getMonthOption(evMonthKey);
          return (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase text-[var(--muted)]">
                <span>
                  {detailEvent.dateIso} · {detailEvent.time} ({TIMEZONE_LABELS[detailEvent.timezone]})
                </span>
                <span>· {detailEvent.source}</span>
              </div>

              <div className="space-y-2">
                <div className="font-mono text-[10.5px] uppercase text-[var(--muted)]">
                  Plateformes prévues ({evChannels.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {evChannels.map((ch) => {
                    const spec = PLATFORM_SPECS[ch];
                    const conn = connectors.find((c) => c.channel === ch);
                    return (
                      <div
                        key={ch}
                        className="rounded-[10px] border p-3 space-y-1"
                        style={{
                          backgroundColor: spec.softBg,
                          borderColor: spec.borderColor,
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="inline-flex items-center gap-1.5 text-[13px] font-bold"
                            style={{ color: spec.textColor }}
                          >
                            <SocialBrandGlyph id={spec.glyphId} className="h-4 w-4" />
                            {ch}
                          </span>
                          <span className="font-mono text-[9.5px] uppercase font-semibold text-[var(--muted)]">
                            {conn?.connected ? 'Auto prêt' : 'Manuel'}
                          </span>
                        </div>
                        <div className="text-[11.5px] text-[var(--ink)]">
                          {detailEvent.isPromo ? spec.promoFormat : spec.defaultFormat}
                        </div>
                        <div className="font-mono text-[10px] text-[var(--muted)]">
                          {detailEvent.isPromo ? spec.promoDimensions : spec.dimensions}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {detailEvent.isPromo && evChannels.includes('Instagram') && (
                <div className="rounded-[10px] border border-[#F5C1D9] bg-[#FFF0F6] p-3 space-y-1.5">
                  <div className="font-mono text-[10.5px] uppercase font-semibold text-[#A61A5B]">
                    Carrousel Instagram prévu (5 slides · 4:5)
                  </div>
                  <ul className="space-y-1 text-[12px] text-[#2B1D18]">
                    {buildPromoCarouselSlides(detailEvent.title).map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--hair)]">
                <div>
                  <label className="block font-mono text-[10.5px] uppercase text-[var(--muted)] mb-1">
                    Déplacer le mois
                  </label>
                  <select
                    value={evMonthKey}
                    onChange={(e) => {
                      const nextM = getMonthOption(e.target.value);
                      const nextDay = Math.min(detailEvent.day, nextM.daysInMonth);
                      const nextIso = `${nextM.key}-${String(nextDay).padStart(2, '0')}`;
                      onUpdateEvent(detailEvent.id, { day: nextDay, dateIso: nextIso });
                      setDetailEvent({ ...detailEvent, day: nextDay, dateIso: nextIso });
                      setSelectedMonth(nextM.key);
                      onToast(`Déplacé vers ${nextM.label}.`);
                    }}
                    className="h-[40px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-2.5 font-mono text-[12px]"
                  >
                    {MONTHS_2027.map((m) => (
                      <option key={m.key} value={m.key}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[10.5px] uppercase text-[var(--muted)] mb-1">
                    Déplacer le jour
                  </label>
                  <select
                    value={detailEvent.day}
                    onChange={(e) => {
                      const d = Number(e.target.value);
                      const nextIso = `${evMonthMeta.key}-${String(d).padStart(2, '0')}`;
                      onUpdateEvent(detailEvent.id, { day: d, dateIso: nextIso });
                      setDetailEvent({ ...detailEvent, day: d, dateIso: nextIso });
                    }}
                    className="h-[40px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-2.5 font-mono text-[12px]"
                  >
                    {Array.from({ length: evMonthMeta.daysInMonth }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        {String(d).padStart(2, '0')} {evMonthMeta.shortLabel}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap justify-between gap-2 pt-2">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['suggestion', 'Suggestion'],
                      ['acceptee', 'Acceptée'],
                      ['programmee', 'Programmée'],
                      ['ecartee', 'Écartée'],
                    ] as const
                  ).map(([st, lbl]) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        onUpdateEvent(detailEvent.id, { state: st });
                        setDetailEvent({ ...detailEvent, state: st });
                        onToast(`Statut mis à jour : ${lbl}.`);
                      }}
                      className={`h-[34px] px-3 rounded-full border text-[12px] cursor-pointer ${
                        detailEvent.state === st
                          ? 'bg-[var(--ink)] border-[var(--ink)] text-[var(--page)] font-medium'
                          : 'bg-[var(--page)] border-[var(--hair-strong)] text-[var(--muted)]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <Button variant="ghost" size="sm" onClick={() => setDetailEvent(null)}>
                  Fermer
                </Button>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Add event modal */}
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
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Mois</label>
              <select
                value={newMonth}
                onChange={(e) => setNewMonth(e.target.value)}
                className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-2 font-mono text-[12px]"
              >
                {MONTHS_2027.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.shortLabel} 2027
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Jour</label>
              <input
                type="number"
                min={1}
                max={getMonthOption(newMonth).daysInMonth}
                value={newDay}
                onChange={(e) => setNewDay(Number(e.target.value))}
                className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Heure</label>
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-2 font-mono text-[13px]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[12.5px] font-medium">
              Plateformes cibles (3 par défaut)
            </label>
            <div className="flex flex-wrap gap-2">
              {ALL_CHANNELS.map((ch) => {
                const spec = PLATFORM_SPECS[ch];
                const active = newChannels.includes(ch);
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => toggleNewChannel(ch)}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="flex items-center gap-2 rounded-[8px] border border-[#F5C1D9] bg-[#FFF0F6] px-3 py-2.5 text-[12px] cursor-pointer">
              <input
                type="checkbox"
                checked={newIsPromo}
                onChange={(e) => setNewIsPromo(e.target.checked)}
                className="accent-[#A61A5B]"
              />
              <span>Promo · Carrousel IG (4:5)</span>
            </label>
            <label className="flex items-center gap-2 rounded-[8px] border border-[#1B7A43]/30 bg-[#E2F1E8]/60 px-3 py-2.5 text-[12px] cursor-pointer">
              <input
                type="checkbox"
                checked={newAutoPublish}
                onChange={(e) => setNewAutoPublish(e.target.checked)}
                className="accent-[#1B7A43]"
              />
              <span>Auto-publication pages liées</span>
            </label>
          </div>

          <div>
            <label className="block text-[12.5px] font-medium mb-1">Fuseau</label>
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
