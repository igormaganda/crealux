import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  X,
  Calendar,
  MessageCircle,
  Send,
  Smartphone,
  RefreshCw,
  Share2,
  Heart,
  MessageSquare,
  Bookmark,
} from 'lucide-react';
import {
  BrandVersion,
  MarronnierPost,
  MessagingSettings,
  PostStatus,
  TimezoneId,
  ViewDataState,
} from '../../types';
import { TIMEZONE_LABELS } from '../../data/crealuxData';
import {
  DETERMINISTIC_CAPTION_VARIANTS,
  buildTelegramShareUrl,
  buildWhatsAppUrl,
  formatBatchValidationMessage,
  formatPostValidationMessage,
} from '../../utils/messagingAndExports';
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
  brand?: BrandVersion;
  messaging?: MessagingSettings;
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

type PreviewNetwork = 'instagram' | 'story' | 'tiktok' | 'linkedin';

export function MarronniersView({
  posts,
  brandName,
  brand,
  messaging,
  viewState,
  onRetry,
  onUpdatePost,
  onToast,
}: MarronniersViewProps) {
  const [filter, setFilter] = useState<'all' | PostStatus>('all');
  const [detailPostId, setDetailPostId] = useState<string | null>(null);
  const [scheduleDate, setScheduleDate] = useState('2027-03-08 09:30');
  const [scheduleTz, setScheduleTz] = useState<TimezoneId>(brand?.timezone || 'Africa/Dakar');
  const [previewNet, setPreviewNet] = useState<PreviewNetwork>('instagram');
  const [captionDraft, setCaptionDraft] = useState('');
  const [variantCursor, setVariantCursor] = useState(0);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  const safeBrand: BrandVersion = useMemo(
    () =>
      brand || {
        version: 1,
        savedAt: '',
        name: brandName,
        city: 'Dakar',
        country: 'Sénégal',
        timezone: 'Africa/Dakar',
        primaryColor: '#C8430F',
        secondaryColor: '#2B1D18',
        fontStyle: 'Fraunces + Plus Jakarta Sans',
        tone: 'Chaleureux',
        logoMode: 'monogram',
        monogramText: brandName.slice(0, 2).toUpperCase(),
        note: '',
      },
    [brand, brandName]
  );

  const waPhone = messaging?.whatsappPhone || '+221 77 412 88 90';
  const pendingPosts = useMemo(
    () => posts.filter((p) => p.status === 'en_attente' || p.status === 'brouillon'),
    [posts]
  );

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

  const openDetail = (post: MarronnierPost) => {
    setDetailPostId(post.id);
    setCaptionDraft(post.caption);
    if (post.scheduledAt) setScheduleDate(post.scheduledAt);
    if (post.timezone) setScheduleTz(post.timezone);
    setPreviewNet(
      post.channel === 'LinkedIn'
        ? 'linkedin'
        : post.channel === 'TikTok'
        ? 'tiktok'
        : 'instagram'
    );
  };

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

  const handleValidateAllPending = () => {
    if (pendingPosts.length === 0) return;
    pendingPosts.forEach((p) =>
      onUpdatePost(p.id, {
        status: 'valide',
        validatedBy: 'Amina Diallo (validation groupée)',
        validatedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' GMT',
        rejectionReason: undefined,
      })
    );
    onToast(`${pendingPosts.length} publication(s) validée(s) en lot.`);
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
      caption: captionDraft || post.caption,
      scheduledAt: scheduleDate,
      timezone: scheduleTz,
      validatedBy: post.validatedBy || 'Amina Diallo',
      validatedAt:
        post.validatedAt || new Date().toISOString().slice(0, 16).replace('T', ' ') + ' GMT',
    });
    onToast(`Programmé le ${scheduleDate} (${TIMEZONE_LABELS[scheduleTz]}).`);
    setDetailPostId(null);
  };

  const handleSaveCaption = (post: MarronnierPost) => {
    if (!captionDraft.trim()) return;
    onUpdatePost(post.id, { caption: captionDraft.trim() });
    onToast(`Légende enregistrée — « ${post.title} ».`);
  };

  const handleDeterministicVariant = (post: MarronnierPost) => {
    const nextIdx = (variantCursor + 1) % DETERMINISTIC_CAPTION_VARIANTS.length;
    setVariantCursor(nextIdx);
    const generated = DETERMINISTIC_CAPTION_VARIANTS[nextIdx](post, safeBrand.name);
    setCaptionDraft(generated);
    onUpdatePost(post.id, { caption: generated, engine: 'REPLI DÉTERMINISTE' });
    onToast('Variante déterministe générée (sans appel IA externe).');
  };

  const batchMsg = formatBatchValidationMessage(posts, safeBrand);
  const reviewShareUrl = `https://crealux.studio/revue/${safeBrand.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')}-v${safeBrand.version}`;
  const monogram = (safeBrand.monogramText || safeBrand.name.slice(0, 2)).slice(0, 2).toUpperCase();

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <SectionKicker>Dates locales sourcées · Validation client</SectionKicker>
          <h1 className="cx-h2 mt-1">Marronniers ({posts.length})</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setShareModalOpen(true)}>
            <Share2 className="h-3.5 w-3.5" />
            Lien de relecture
          </Button>
          <a
            href={buildWhatsAppUrl(waPhone, batchMsg)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-[36px] items-center justify-center gap-1.5 rounded-[8px] bg-[#1B7A43] px-3 text-[12px] font-semibold text-white hover:bg-[#156436] whitespace-nowrap"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Lot WhatsApp ({pendingPosts.length})
          </a>
          <a
            href={buildTelegramShareUrl(batchMsg, reviewShareUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-[36px] items-center justify-center gap-1.5 rounded-[8px] bg-[#1D6DA8] px-3 text-[12px] font-semibold text-white hover:bg-[#175888] whitespace-nowrap"
          >
            <Send className="h-3.5 w-3.5" />
            Telegram
          </a>
        </div>
      </div>

      {/* Filter & Batch Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {STATUS_FILTERS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilter(opt.id)}
              className={`h-[38px] px-3.5 rounded-full border text-[13px] whitespace-nowrap cursor-pointer shrink-0 ${
                filter === opt.id
                  ? 'border-[var(--cta)] bg-[var(--peach)]/75 text-[var(--ink)] font-semibold'
                  : 'border-[var(--hair-strong)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {pendingPosts.length > 0 && (
          <Button variant="ghost" size="sm" onClick={handleValidateAllPending}>
            <Check className="h-3.5 w-3.5" />
            Tout valider ({pendingPosts.length})
          </Button>
        )}
      </div>

      {/* Grid of marronniers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((post) => {
          const waSingle = buildWhatsAppUrl(waPhone, formatPostValidationMessage(post, safeBrand));
          const tgSingle = buildTelegramShareUrl(
            formatPostValidationMessage(post, safeBrand),
            reviewShareUrl
          );
          return (
            <article
              key={post.id}
              className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-4 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => openDetail(post)}
                  className="w-full text-left cursor-pointer block group relative"
                >
                  <NeutralVisualThumb
                    tone={post.visualTone}
                    title={post.title}
                    format={`${post.channel} · ${post.dateLabel}`}
                    imageUrl={post.imageUrl}
                    brandLabel={brandName}
                  />
                  <span className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] uppercase text-[var(--muted)] group-hover:text-[var(--cta)]">
                    <Smartphone className="h-3 w-3" />
                    Aperçu mobile & édition
                  </span>
                </button>

                <div className="flex items-center justify-between gap-2">
                  <StatusPill status={post.status} />
                  <span className="font-mono text-[11px] text-[var(--muted)]">{post.engine}</span>
                </div>

                <div>
                  <h2 className="text-[15px] font-semibold text-[var(--ink)]">{post.title}</h2>
                  <p className="text-[12.5px] text-[var(--muted)] mt-1 line-clamp-2">
                    {post.caption}
                  </p>
                  <div className="font-mono text-[10px] uppercase text-[var(--muted)] mt-1.5">
                    SOURCE : {post.source} · {post.caption.length} car.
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

              <div className="pt-3 border-t border-[var(--hair)] space-y-2">
                <div className="flex items-center gap-2">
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
                      onClick={() => openDetail(post)}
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

                {/* Priority client dispatch icons */}
                <div className="grid grid-cols-2 gap-1.5">
                  <a
                    href={waSingle}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-[32px] inline-flex items-center justify-center gap-1 rounded-[7px] border border-[#1B7A43]/30 bg-[#E3F5E9] text-[11px] font-semibold text-[#155E34] hover:bg-[#D4EEDE]"
                  >
                    <MessageCircle className="h-3 w-3" />
                    WhatsApp
                  </a>
                  <a
                    href={tgSingle}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-[32px] inline-flex items-center justify-center gap-1 rounded-[7px] border border-[#1D6DA8]/30 bg-[#E4F0FA] text-[11px] font-semibold text-[#165380] hover:bg-[#D5E7F5]"
                  >
                    <Send className="h-3 w-3" />
                    Telegram
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Detail / Phone Post Previewer Modal */}
      <Modal
        open={Boolean(detailPost)}
        title={detailPost ? detailPost.title : ''}
        onClose={() => setDetailPostId(null)}
        maxWidth="max-w-4xl"
      >
        {detailPost && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Realistic Mobile Post Previewer */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { id: 'instagram', label: 'IG Post' },
                    { id: 'story', label: 'Story 9:16' },
                    { id: 'tiktok', label: 'TikTok' },
                    { id: 'linkedin', label: 'LinkedIn' },
                  ] as { id: PreviewNetwork; label: string }[]
                ).map((net) => (
                  <button
                    key={net.id}
                    type="button"
                    onClick={() => setPreviewNet(net.id)}
                    className={`h-[30px] px-2.5 rounded-[6px] border text-[11px] font-mono cursor-pointer ${
                      previewNet === net.id
                        ? 'border-[var(--ink)] bg-[var(--ink)] text-white'
                        : 'border-[var(--hair-strong)] bg-[var(--surface-soft)] text-[var(--muted)]'
                    }`}
                  >
                    {net.label}
                  </button>
                ))}
              </div>

              {previewNet === 'story' || previewNet === 'tiktok' ? (
                <div className="mx-auto max-w-[260px] aspect-[9/16] rounded-[24px] border-[4px] border-[#241712] bg-[#1F1512] relative overflow-hidden shadow-md">
                  {detailPost.imageUrl ? (
                    <img
                      src={detailPost.imageUrl}
                      alt={detailPost.title}
                      className="h-full w-full object-cover opacity-85"
                    />
                  ) : (
                    <div
                      className="h-full w-full"
                      style={{ backgroundColor: safeBrand.primaryColor }}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/45 p-4 flex flex-col justify-between text-white">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold border border-white/40"
                        style={{ backgroundColor: safeBrand.primaryColor }}
                      >
                        {monogram}
                      </span>
                      <span className="text-[12px] font-semibold truncate">{safeBrand.name}</span>
                    </div>
                    <div className="space-y-2">
                      <div className="text-[15px] font-bold leading-snug">{detailPost.title}</div>
                      <p className="text-[11px] leading-relaxed opacity-90 line-clamp-4">
                        {captionDraft || detailPost.caption}
                      </p>
                      <div className="font-mono text-[10px] opacity-75">
                        {previewNet === 'tiktok' ? '♪ Son tendance local' : 'Répondre / WhatsApp →'}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mx-auto max-w-[300px] rounded-[18px] border-[3px] border-[#241712] bg-white overflow-hidden shadow-md text-[#1F1512]">
                  <div className="px-3 py-2.5 flex items-center justify-between border-b border-black/10">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                        style={{ backgroundColor: safeBrand.primaryColor }}
                      >
                        {monogram}
                      </span>
                      <div className="min-w-0 leading-tight">
                        <div className="text-[12px] font-semibold truncate">{safeBrand.name}</div>
                        <div className="text-[10px] text-black/55 truncate">
                          {safeBrand.city} · {previewNet === 'linkedin' ? 'Post entreprise' : 'Sponsorisé prêt'}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-[9px] uppercase text-black/45">
                      {previewNet}
                    </span>
                  </div>

                  {previewNet === 'linkedin' && (
                    <div className="px-3 pt-2.5 pb-1 text-[11.5px] leading-relaxed text-[#241712] line-clamp-4">
                      {captionDraft || detailPost.caption}
                    </div>
                  )}

                  <div className="aspect-square w-full bg-[#EFE7DC] overflow-hidden">
                    <NeutralVisualThumb
                      tone={detailPost.visualTone}
                      title={detailPost.title}
                      format={`${detailPost.format} · ${detailPost.channel}`}
                      imageUrl={detailPost.imageUrl}
                      brandLabel={safeBrand.name}
                    />
                  </div>

                  <div className="p-3 space-y-2">
                    <div className="flex items-center justify-between text-[#241712]">
                      <div className="flex items-center gap-3">
                        <Heart className="h-4 w-4" />
                        <MessageSquare className="h-4 w-4" />
                        <Send className="h-4 w-4" />
                      </div>
                      <Bookmark className="h-4 w-4" />
                    </div>
                    {previewNet !== 'linkedin' && (
                      <p className="text-[11.5px] leading-relaxed line-clamp-4">
                        <strong className="mr-1">{safeBrand.name}</strong>
                        {captionDraft || detailPost.caption}
                      </p>
                    )}
                    <div className="font-mono text-[10px] text-[#1D6DA8] truncate">
                      {detailPost.hashtags.join(' ')}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Editor, WhatsApp/TG Send & Scheduling */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill status={detailPost.status} />
                <span className="font-mono text-[11px] uppercase text-[var(--muted)]">
                  {detailPost.engine}
                </span>
                <span className="font-mono text-[11px] text-[var(--muted)]">
                  · {(captionDraft || detailPost.caption).length} caractères
                  {detailPost.channel === 'Instagram' &&
                    (captionDraft || detailPost.caption).length > 125 &&
                    ' (accroche > 125 car.)'}
                </span>
              </div>

              <div className="font-mono text-[11px] uppercase text-[var(--muted)]">
                DATE : {detailPost.dateLabel} · SOURCE : {detailPost.source}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[12px] font-semibold">Légende éditable</label>
                  <button
                    type="button"
                    onClick={() => handleDeterministicVariant(detailPost)}
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--cta)] hover:underline cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Variante (repli déterministe)
                  </button>
                </div>
                <textarea
                  rows={5}
                  value={captionDraft}
                  onChange={(e) => setCaptionDraft(e.target.value)}
                  className="w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] p-3 text-[13.5px] leading-relaxed text-[var(--ink)]"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-mono text-[11px] text-[var(--muted)]">
                    {detailPost.hashtags.join(' ')}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSaveCaption(detailPost)}
                  >
                    Enregistrer texte
                  </Button>
                </div>
              </div>

              {/* Direct messaging buttons */}
              <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--hair)]">
                <a
                  href={buildWhatsAppUrl(
                    waPhone,
                    formatPostValidationMessage({ ...detailPost, caption: captionDraft || detailPost.caption }, safeBrand)
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-[38px] items-center gap-1.5 rounded-[8px] bg-[#1B7A43] px-3.5 text-[12px] font-semibold text-white hover:bg-[#156436]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Valider par WhatsApp
                </a>
                <a
                  href={buildTelegramShareUrl(
                    formatPostValidationMessage({ ...detailPost, caption: captionDraft || detailPost.caption }, safeBrand),
                    reviewShareUrl
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-[38px] items-center gap-1.5 rounded-[8px] bg-[#1D6DA8] px-3.5 text-[12px] font-semibold text-white hover:bg-[#175888]"
                >
                  <Send className="h-3.5 w-3.5" />
                  Partager Telegram
                </a>
                <Button variant="ghost" size="sm" onClick={() => handleCopy({ ...detailPost, caption: captionDraft || detailPost.caption })}>
                  <Copy className="h-3.5 w-3.5" />
                  Copier
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onToast('Export manuel généré (visuel + texte).')}
                >
                  <Download className="h-3.5 w-3.5" />
                  Export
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
                  <Button variant="primary" size="md" onClick={() => handleSchedule(detailPost)}>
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

      {/* Shareable Client Review Preview Modal */}
      <Modal
        open={shareModalOpen}
        title="Lien de relecture client (lecture & accord)"
        onClose={() => setShareModalOpen(false)}
        maxWidth="max-w-xl"
      >
        <div className="space-y-4">
          <p className="text-[13px] text-[var(--muted)]">
            Transmettez ce lien d’aperçu à votre client sur WhatsApp ou Telegram (simulation de
            portail léger sans création de compte).
          </p>
          <div className="flex gap-2">
            <input
              readOnly
              value={reviewShareUrl}
              className="flex-1 h-[42px] rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[12px]"
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                navigator.clipboard?.writeText(reviewShareUrl).catch(() => {});
                onToast('Lien de relecture copié.');
              }}
            >
              <Copy className="h-3.5 w-3.5" />
              Copier
            </Button>
          </div>

          <div className="rounded-[10px] border border-[var(--hair-strong)] bg-[var(--surface-soft)] divide-y divide-[var(--hair)] max-h-[260px] overflow-y-auto">
            {pendingPosts.length === 0 ? (
              <div className="p-4 text-[13px] text-[var(--muted)]">
                Toutes vos publications sont déjà validées.
              </div>
            ) : (
              pendingPosts.map((p, idx) => (
                <div key={p.id} className="p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold truncate">
                      P{idx + 1} · {p.title}
                    </div>
                    <div className="font-mono text-[10px] text-[var(--muted)]">
                      {p.channel} · {p.dateLabel}
                    </div>
                  </div>
                  <Button variant="primary" size="sm" onClick={() => handleValidate(p)}>
                    Valider
                  </Button>
                </div>
              ))
            )}
          </div>

          <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--hair)]">
            <a
              href={buildWhatsAppUrl(waPhone, `${batchMsg}\n\nRevue rapide : ${reviewShareUrl}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[40px] items-center gap-1.5 rounded-[8px] bg-[#1B7A43] px-4 text-[13px] font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4" />
              Envoyer via WhatsApp
            </a>
            <a
              href={buildTelegramShareUrl(batchMsg, reviewShareUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[40px] items-center gap-1.5 rounded-[8px] bg-[#1D6DA8] px-4 text-[13px] font-semibold text-white"
            >
              <Send className="h-4 w-4" />
              Envoyer via Telegram
            </a>
          </div>
        </div>
      </Modal>
    </div>
  );
}
