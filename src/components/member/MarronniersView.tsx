import { useState } from 'react';
import { Check, Copy, Download, X, Calendar } from 'lucide-react';
import { MarronnierPost, PostStatus, TimezoneId, ViewDataState } from '../../types';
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

interface MarronniersViewProps {
  posts: MarronnierPost[];
  brandName: string;
  viewState: ViewDataState;
  onRetry: () => void;
  onUpdatePost: (id: string, patch: Partial<MarronnierPost>) => void;
  onToast: (msg: string) => void;
}

const STATUS_FILTERS: { id: 'all' | PostStatus; label: string }[] = [
  { id: 'all', label: 'Tous' },
  { id: 'en_attente', label: 'En attente' },
  { id: 'valide', label: 'Validés' },
  { id: 'programme', label: 'Programmés' },
  { id: 'brouillon', label: 'Brouillons' },
  { id: 'echec', label: 'Échecs' },
];

export function MarronniersView({
  posts,
  brandName,
  viewState,
  onRetry,
  onUpdatePost,
  onToast,
}: MarronniersViewProps) {
  const [filter, setFilter] = useState<'all' | PostStatus>('all');
  const [detailPostId, setDetailPostId] = useState<string | null>(null);
  const [scheduleDate, setScheduleDate] = useState('2027-03-08 09:30');
  const [scheduleTz, setScheduleTz] = useState<TimezoneId>('Africa/Dakar');

  if (viewState === 'error') {
    return <ErrorBlock onRetry={onRetry} />;
  }

  if (viewState === 'empty') {
    return (
      <EmptyBlock
        title="Aucun marronnier généré"
        message="Finalisez votre kit de marque pour générer les 10 visuels de base alignés sur les dates locales."
      />
    );
  }

  const filtered = filter === 'all' ? posts : posts.filter((p) => p.status === filter);
  const detailPost = posts.find((p) => p.id === detailPostId) || null;

  const handleCopy = (post: MarronnierPost) => {
    const text = `${post.caption}\n\n${post.hashtags.join(' ')}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    onToast('Légende et hashtags copiés pour export manuel.');
  };

  const handleValidate = (post: MarronnierPost) => {
    onUpdatePost(post.id, {
      status: 'valide',
      validatedBy: 'Amina Diallo',
      validatedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' GMT',
      rejectionReason: undefined,
    });
    onToast(`Validation humaine enregistrée — « ${post.title} ».`);
  };

  const handleRefuse = (post: MarronnierPost) => {
    onUpdatePost(post.id, {
      status: 'brouillon',
      rejectionReason: 'Refusé par le client lors de la revue — à reformuler.',
    });
    onToast(`Renvoyé en brouillon — « ${post.title} ».`);
  };

  const handleSchedule = (post: MarronnierPost) => {
    onUpdatePost(post.id, {
      status: 'programme',
      scheduledAt: scheduleDate,
      timezone: scheduleTz,
      validatedBy: post.validatedBy || 'Amina Diallo',
      validatedAt: post.validatedAt || new Date().toISOString().slice(0, 16).replace('T', ' ') + ' GMT',
    });
    onToast(`Programmé le ${scheduleDate} (${TIMEZONE_LABELS[scheduleTz]}).`);
    setDetailPostId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <SectionKicker>Dates locales sourcées</SectionKicker>
          <h1 className="cx-h2 mt-1">Marronniers ({posts.length})</h1>
        </div>
        <span className="font-mono text-[12px] text-[var(--muted)]">
          Cycle : brouillon → en attente → validé → programmé → publié
        </span>
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {STATUS_FILTERS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setFilter(opt.id)}
            className={`h-[38px] px-3.5 rounded-full border text-[13px] whitespace-nowrap cursor-pointer shrink-0 ${
              filter === opt.id
                ? 'border-[var(--live)] bg-[var(--panel)] text-[var(--ink)] font-medium'
                : 'border-[var(--hair-strong)] text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Grid of marronniers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((post) => (
          <article
            key={post.id}
            className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] p-4 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setDetailPostId(post.id)}
                className="w-full text-left cursor-pointer block"
              >
                <NeutralVisualThumb
                  tone={post.visualTone}
                  title={post.title}
                  format={`${post.channel} · ${post.dateLabel}`}
                  imageUrl={post.imageUrl}
                  brandLabel={brandName}
                />
              </button>

              <div className="flex items-center justify-between gap-2">
                <StatusPill status={post.status} />
                <span className="font-mono text-[11px] text-[var(--muted)]">{post.engine}</span>
              </div>

              <div>
                <h2 className="text-[15px] font-semibold text-[var(--ink)]">{post.title}</h2>
                <div className="font-mono text-[11px] uppercase text-[var(--muted)] mt-1">
                  SOURCE : {post.source}
                </div>
                {post.scheduledAt && (
                  <div className="font-mono text-[11px] text-[var(--ink)] mt-1">
                    {post.scheduledAt} · {post.timezone ? TIMEZONE_LABELS[post.timezone] : ''}
                  </div>
                )}
                {post.rejectionReason && (
                  <div className="mt-1.5 text-[12px] text-[var(--danger)]">
                    {post.rejectionReason}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--hair)] flex items-center gap-2">
              {post.status === 'en_attente' || post.status === 'brouillon' ? (
                <>
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleValidate(post)}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Valider
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRefuse(post)}
                    aria-label="Refuser"
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex-1"
                  onClick={() => setDetailPostId(post.id)}
                >
                  Ouvrir & programmer
                </Button>
              )}
              <button
                type="button"
                aria-label="Copier la légende"
                onClick={() => handleCopy(post)}
                className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-[8px] border border-[var(--hair-strong)] text-[var(--ink)] hover:bg-[var(--hover)] cursor-pointer shrink-0"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Detail / Full-screen mobile modal */}
      <Modal
        open={Boolean(detailPost)}
        title={detailPost ? detailPost.title : ''}
        onClose={() => setDetailPostId(null)}
        maxWidth="max-w-2xl"
      >
        {detailPost && (
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
            <div className="sm:col-span-5">
              <NeutralVisualThumb
                tone={detailPost.visualTone}
                title={detailPost.title}
                format={`${detailPost.format} · ${detailPost.channel}`}
                imageUrl={detailPost.imageUrl}
                brandLabel={brandName}
              />
            </div>
            <div className="sm:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill status={detailPost.status} />
                <span className="font-mono text-[11px] uppercase text-[var(--muted)]">
                  {detailPost.engine}
                </span>
              </div>

              <div className="font-mono text-[11px] uppercase text-[var(--muted)]">
                DATE : {detailPost.dateLabel} · SOURCE : {detailPost.source}
              </div>

              <div className="rounded-[8px] border border-[var(--hair)] bg-[var(--page)] p-3.5 space-y-2">
                <p className="text-[14px] text-[var(--ink)] leading-relaxed">
                  {detailPost.caption}
                </p>
                <div className="font-mono text-[12px] text-[var(--muted)]">
                  {detailPost.hashtags.join(' ')}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="ghost" size="sm" onClick={() => handleCopy(detailPost)}>
                  <Copy className="h-3.5 w-3.5" />
                  Copier légende
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onToast('Export manuel généré (visuel + texte).')}
                >
                  <Download className="h-3.5 w-3.5" />
                  Export manuel
                </Button>
              </div>

              {/* Validation & Scheduling */}
              <div className="border-t border-[var(--hair)] pt-4 space-y-3">
                <div className="font-mono text-[11px] uppercase text-[var(--muted)]">
                  Programmation (validation humaine tracée)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    aria-label="Date et heure locale"
                    className="h-[44px] rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[13px]"
                  />
                  <select
                    value={scheduleTz}
                    onChange={(e) => setScheduleTz(e.target.value as TimezoneId)}
                    aria-label="Fuseau horaire"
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
                    variant="primary"
                    size="md"
                    onClick={() => handleSchedule(detailPost)}
                  >
                    <Calendar className="h-4 w-4" />
                    Valider et programmer
                  </Button>
                  {detailPost.validatedBy && (
                    <span className="self-center font-mono text-[11px] text-[var(--muted)]">
                      Validé par {detailPost.validatedBy} ({detailPost.validatedAt})
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
