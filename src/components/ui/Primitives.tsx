import React, { useState } from 'react';
import { Check, X, AlertTriangle, Image as ImageIcon } from 'lucide-react';
import { PostStatus } from '../../types';
import { formatFcfa } from '../../data/crealuxData';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'live' | 'danger';
  size?: 'sm' | 'md' | 'pill';
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium tracking-[-0.01em] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed select-none';

  const sizes = {
    sm: 'h-[36px] px-3.5 text-[13px] rounded-[8px]',
    md: 'h-[44px] px-[1.1rem] text-[15px] rounded-[8px]',
    pill: 'h-[36px] px-4 text-[13px] rounded-full',
  };

  const variants = {
    primary: 'cx-btn-primary bg-[var(--ink)] text-[var(--page)] hover:opacity-90 border border-transparent',
    ghost:
      'cx-btn-ghost bg-transparent text-[var(--ink)] border border-[var(--hair-strong)] hover:bg-[var(--hover)]',
    live: 'bg-transparent text-[var(--live-text)] border border-[var(--live)] hover:bg-[var(--hover)]',
    danger:
      'bg-transparent text-[var(--danger)] border border-[var(--danger)] hover:bg-[var(--hover)]',
  };

  return (
    <button
      className={`${base} ${sizes[size]} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

const STATUS_CONFIG: Record<
  PostStatus,
  { label: string; className: string; dot?: boolean; check?: boolean }
> = {
  brouillon: {
    label: 'BROUILLON',
    className: 'bg-[var(--surface-soft)] border border-[var(--hair-strong)] text-[var(--muted)]',
  },
  en_attente: {
    label: 'EN ATTENTE',
    className: 'bg-[var(--sun)]/75 border border-[var(--flag)]/40 text-[#7A3803]',
  },
  valide: {
    label: 'VALIDÉ',
    className: 'bg-[var(--peach)] border border-[var(--cta)]/40 text-[var(--live-text)]',
  },
  programme: {
    label: 'PROGRAMMÉ',
    className: 'bg-[var(--ink)] text-[#FBF5EE] border border-[var(--ink)]',
  },
  publie: {
    label: 'PUBLIÉ',
    className: 'bg-[var(--sage)] border border-[#2B3B35]/25 text-[#1D3526]',
    dot: true,
    check: true,
  },
  echec: {
    label: 'ÉCHEC',
    className: 'bg-[var(--rose)] border border-[var(--danger)]/40 text-[var(--danger)]',
  },
};

export function StatusPill({ status, className = '' }: { status: PostStatus; className?: string }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.03em] whitespace-nowrap shrink-0 ${cfg.className} ${className}`}
    >
      {cfg.dot && (
        <span
          className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--live)]"
          aria-hidden="true"
        />
      )}
      <span>{cfg.label}</span>
      {cfg.check && <Check className="h-3 w-3 stroke-[2]" aria-hidden="true" />}
    </span>
  );
}

export function PricePair({
  eur,
  fcfa,
  stacked = false,
  size = 'md',
  suffix = '/mois',
  inverted = false,
}: {
  eur: number;
  fcfa: number;
  stacked?: boolean;
  size?: 'sm' | 'md' | 'lg';
  suffix?: string;
  inverted?: boolean;
}) {
  const sizeClass =
    size === 'lg'
      ? 'text-[26px] leading-tight font-medium'
      : size === 'sm'
      ? 'text-[13px]'
      : 'text-[16px] font-medium';

  const primaryTone = inverted ? 'text-[#FBF5EE]' : 'text-[var(--ink)]';
  const mutedTone = inverted ? 'text-[#FBF5EE]/72' : 'text-[var(--muted)]';

  if (stacked) {
    return (
      <div className="cx-mono-data">
        <div className={`${sizeClass} ${primaryTone}`}>
          {eur} €<span className={`text-[12px] font-normal ${mutedTone}`}>{suffix}</span>
        </div>
        <div className={`text-[13px] ${mutedTone} mt-0.5`}>
          {formatFcfa(fcfa)}
          {suffix ? ` ${suffix}` : ''}
        </div>
      </div>
    );
  }

  return (
    <span className={`cx-mono-data inline-flex flex-wrap items-baseline gap-x-2 ${sizeClass}`}>
      <span className={primaryTone}>{eur} €</span>
      <span className={`${mutedTone} text-[0.88em]`}>· {formatFcfa(fcfa)}</span>
      {suffix && <span className={`text-[12px] font-normal ${mutedTone}`}>{suffix}</span>}
    </span>
  );
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackTitle = 'Visuel studio',
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 border border-[var(--hair)] bg-[var(--hover)] text-[var(--muted)] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageIcon className="h-6 w-6 stroke-[1.5]" />
        <span className="font-mono text-[11px] uppercase">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}

export function NeutralVisualThumb({
  tone,
  title,
  format,
  imageUrl,
  brandLabel = 'Votre marque',
}: {
  tone: 'terracotta' | 'cream' | 'slate' | 'photo';
  title: string;
  format: string;
  imageUrl?: string;
  brandLabel?: string;
}) {
  if (tone === 'photo' && imageUrl) {
    return (
      <div className="relative aspect-square w-full overflow-hidden rounded-[8px] border border-[var(--hair)] bg-[var(--panel)]">
        <ImageWithFallback
          src={imageUrl}
          alt={title}
          className="h-full w-full object-cover"
          fallbackTitle={brandLabel}
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3">
          <div className="font-mono text-[10px] uppercase tracking-[0.04em] text-[#F5EFE7]/85">
            {format}
          </div>
          <div className="text-[13px] font-medium leading-snug text-[#FAFAFA] line-clamp-2 mt-0.5">
            {title}
          </div>
        </div>
      </div>
    );
  }

  // Note brief §5.5 & §10: Terracotta/cream gradients reserved strictly for generated client visual thumbnails
  const bgStyle: Record<'terracotta' | 'cream' | 'slate', string> = {
    terracotta: 'bg-gradient-to-br from-[#C2622D] via-[#8F4320] to-[#2B1912] text-[#F5EFE7]',
    cream: 'bg-gradient-to-br from-[#F5EFE7] via-[#E8DCCB] to-[#D6C3A9] text-[#111113]',
    slate: 'bg-gradient-to-br from-[#1C1D21] via-[#262321] to-[#111113] text-[#F5EFE7]',
  };

  return (
    <div
      className={`flex aspect-square w-full flex-col justify-between rounded-[8px] border border-[var(--hair)] p-4 ${bgStyle[tone === 'photo' ? 'slate' : tone]}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.04em] opacity-80">
          {brandLabel}
        </span>
        <span className="font-mono text-[10px] uppercase opacity-70">Charte client</span>
      </div>
      <div>
        <div className="font-mono text-[10px] uppercase opacity-75 mb-1">{format}</div>
        <div className="text-[15px] font-semibold leading-tight tracking-[-0.01em]">{title}</div>
      </div>
    </div>
  );
}

export function SkeletonLines({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Chargement en cours">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-12 w-full rounded-[8px] cx-skeleton"
          style={{ opacity: 1 - i * 0.12 }}
        />
      ))}
    </div>
  );
}

export function ErrorBlock({
  title = 'Impossible de charger ces données',
  message = 'La source ne répond pas pour le moment. Vos données enregistrées restent intactes.',
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-[12px] border border-[var(--danger)] bg-[var(--panel)] p-6">
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 shrink-0 text-[var(--danger)] mt-0.5" />
        <div className="space-y-2">
          <h3 className="text-[16px] font-semibold text-[var(--ink)]">{title}</h3>
          <p className="text-[14px] text-[var(--muted)]">{message}</p>
          {onRetry && (
            <div className="pt-2">
              <Button variant="ghost" size="sm" onClick={onRetry}>
                Réessayer
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function EmptyBlock({
  title,
  message,
  actionLabel,
  onAction,
}: {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-8 text-center">
      <h3 className="text-[16px] font-semibold text-[var(--ink)]">{title}</h3>
      <p className="mt-2 max-w-md mx-auto text-[14px] text-[var(--muted)]">{message}</p>
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant="primary" size="md" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-t-[14px] sm:rounded-[14px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 text-[var(--ink)]`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[var(--hair)] pb-4 mb-5">
          <h3 className="text-[18px] font-semibold tracking-[-0.01em]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[8px] border border-[var(--hair)] text-[var(--ink)] hover:bg-[var(--hover)] cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function SectionKicker({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-mono text-[12px] uppercase tracking-[0.06em] text-[var(--muted)]">
      {children}
    </div>
  );
}

export function BrandLogoMark({
  text,
  color,
  size = 'md',
}: {
  text: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dim =
    size === 'sm' ? 'h-9 w-9 text-[13px]' : size === 'lg' ? 'h-16 w-16 text-[22px]' : 'h-12 w-12 text-[16px]';
  return (
    <div
      className={`inline-flex items-center justify-center rounded-[10px] border border-[var(--hair-strong)] font-semibold tracking-[-0.02em] text-[#FAFAFA] shrink-0 ${dim}`}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      {text.slice(0, 2).toUpperCase()}
    </div>
  );
}
