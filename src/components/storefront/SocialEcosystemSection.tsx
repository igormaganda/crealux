import React from 'react';
import {
  Bookmark,
  Eye,
  Heart,
  MessageCircle,
  MousePointerClick,
  Share2,
  ArrowRight,
} from 'lucide-react';
import { AppRoute } from '../../types';
import { Button } from '../ui/Primitives';

export type SocialGlyphId =
  | 'facebook'
  | 'instagram'
  | 'tiktok'
  | 'whatsapp'
  | 'telegram'
  | 'linkedin'
  | 'youtube'
  | 'pinterest'
  | 'snapchat'
  | 'x';

export function SocialBrandGlyph({
  id,
  className = 'h-5 w-5',
}: {
  id: SocialGlyphId;
  className?: string;
}) {
  switch (id) {
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#1877F2" />
          <path
            d="M13.3 19v-6.3h2.1l.32-2.45h-2.42V8.68c0-.71.2-1.2 1.22-1.2h1.3V5.29c-.22-.03-1-.1-1.9-.1-1.88 0-3.17 1.15-3.17 3.26v1.8H8.62v2.45h2.13V19h2.55z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="cx-ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F58529" />
              <stop offset="35%" stopColor="#DD2A7B" />
              <stop offset="72%" stopColor="#8134AF" />
              <stop offset="100%" stopColor="#515BD4" />
            </linearGradient>
          </defs>
          <rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="url(#cx-ig-grad)" />
          <rect
            x="5.5"
            y="5.5"
            width="13"
            height="13"
            rx="4"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
          />
          <circle cx="12" cy="12" r="3.1" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="16.1" cy="7.9" r="1" fill="#FFFFFF" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#161618" />
          <path
            d="M14.7 6.2c.6 1 1.6 1.7 2.8 1.8v2.2c-1.1 0-2.1-.3-2.9-.9v4.1a4 4 0 1 1-3.4-3.95v2.25a1.8 1.8 0 1 0 1.2 1.7V6.2h2.3z"
            fill="#25F4EE"
            transform="translate(-0.5, -0.4)"
          />
          <path
            d="M14.7 6.2c.6 1 1.6 1.7 2.8 1.8v2.2c-1.1 0-2.1-.3-2.9-.9v4.1a4 4 0 1 1-3.4-3.95v2.25a1.8 1.8 0 1 0 1.2 1.7V6.2h2.3z"
            fill="#FE2C55"
            transform="translate(0.5, 0.4)"
          />
          <path
            d="M14.7 6.2c.6 1 1.6 1.7 2.8 1.8v2.2c-1.1 0-2.1-.3-2.9-.9v4.1a4 4 0 1 1-3.4-3.95v2.25a1.8 1.8 0 1 0 1.2 1.7V6.2h2.3z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#25D366" />
          <path
            d="M12 5.6a6.35 6.35 0 0 0-5.4 9.7l-.8 3.05 3.15-.82A6.35 6.35 0 1 0 12 5.6z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path
            d="M9.6 9.3c-.2-.35-.4-.36-.6-.36h-.5c-.17 0-.45.06-.68.32s-.9.88-.9 2.13.92 2.47 1.05 2.64c.13.17 1.78 2.82 4.4 3.84 2.18.85 2.62.68 3.1.64.47-.05 1.52-.62 1.73-1.22.22-.6.22-1.11.15-1.22-.06-.1-.23-.17-.49-.3-.25-.13-1.5-.74-1.73-.82-.24-.09-.4-.13-.58.13-.17.25-.66.82-.81 1-.15.17-.3.19-.55.06s-1.06-.39-2.02-1.25c-.75-.66-1.25-1.48-1.4-1.73-.14-.26-.01-.4.11-.52.12-.12.26-.3.39-.45.13-.15.17-.26.26-.43.08-.17.04-.32-.02-.45-.07-.12-.57-1.4-.79-1.92z"
            fill="#FFFFFF"
            transform="scale(0.86) translate(2, 1.9)"
          />
        </svg>
      );
    case 'telegram':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#229ED9" />
          <path
            d="M17.5 7.4L5.6 12c-.8.3-.8.8-.1 1l3 .95 1.15 3.55c.14.4.25.55.55.55.34 0 .48-.15.67-.34l1.62-1.57 3.37 2.48c.62.34 1.06.16 1.22-.57l2.2-10.35c.22-.9-.35-1.3-.98-1zM9.6 13.7l6.2-3.9c.3-.2.58-.09.35.12l-5.15 4.65-.2 2.2-.8-2.6-.4-.47z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="1.5" y="1.5" width="21" height="21" rx="5.5" fill="#0A66C2" />
          <circle cx="7.4" cy="7.5" r="1.4" fill="#FFFFFF" />
          <rect x="6.2" y="10" width="2.4" height="7.5" fill="#FFFFFF" />
          <path
            d="M10.6 10h2.3v1.1c.35-.6 1.15-1.25 2.4-1.25 2 0 3.2 1.25 3.2 3.65v4h-2.4v-3.55c0-1.15-.45-1.85-1.45-1.85-1 0-1.65.72-1.65 1.85v3.55h-2.4V10z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="1.5" y="4.2" width="21" height="15.6" rx="5" fill="#FF0000" />
          <polygon points="10,8.7 16.4,12 10,15.3" fill="#FFFFFF" />
        </svg>
      );
    case 'pinterest':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#E60023" />
          <path
            d="M12.2 6.2c-3.4 0-5.1 2.45-5.1 4.5 0 1.25.47 2.36 1.48 2.77.17.07.31 0 .36-.18l.14-.55c.05-.18.03-.24-.1-.4-.3-.34-.48-.78-.48-1.4 0-1.8 1.35-3.42 3.5-3.42 1.91 0 2.96 1.17 2.96 2.73 0 2.05-.9 3.78-2.25 3.78-.74 0-1.3-.62-1.12-1.37.21-.9.63-1.87.63-2.52 0-.58-.31-1.06-.96-1.06-.76 0-1.37.78-1.37 1.83 0 .67.22 1.12.22 1.12l-.91 3.87c-.27 1.14-.04 2.54-.02 2.68 0 .08.11.1.16.04.07-.09.92-1.14 1.21-2.18l.46-1.74c.23.43.9.8 1.62.8 2.13 0 3.58-1.94 3.58-4.54 0-1.96-1.66-3.79-4.18-3.79z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'snapchat':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#FFFC00" />
          <path
            d="M12 6.2c1.7 0 3.1 1.35 3.1 3.15 0 .45-.05.95-.08 1.27.22.1.58.13.86.05.33-.1.54.17.42.45-.12.27-.45.45-.92.58-.23.06-.37.2-.22.45.5.85 1.3 1.56 2.2 1.88.24.09.33.33.15.52-.32.33-1.08.53-1.72.62-.15.02-.22.13-.26.32-.04.22-.16.4-.48.35-.44-.06-.92-.16-1.45-.16-.58 0-1.06.38-1.6.78-.54-.4-1.02-.78-1.6-.78-.53 0-1.01.1-1.45.16-.32.05-.44-.13-.48-.35-.04-.19-.11-.3-.26-.32-.64-.09-1.4-.29-1.72-.62-.18-.19-.09-.43.15-.52.9-.32 1.7-1.03 2.2-1.88.15-.25.01-.39-.22-.45-.47-.13-.8-.31-.92-.58-.12-.28.09-.55.42-.45.28.08.64.05.86-.05-.03-.32-.08-.82-.08-1.27C8.9 7.55 10.3 6.2 12 6.2z"
            fill="#FFFFFF"
            stroke="#1A1614"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="1.5" y="1.5" width="21" height="21" rx="5.5" fill="#52525B" />
          <path
            d="M15.8 6.5h2l-4.4 5 5.1 6h-4l-3.1-4.1-3.6 4.1h-2l4.7-5.4-4.9-5.6h4.1l2.8 3.7 3.3-3.7zm-.7 9.9h1.1L9.1 7.6H7.9l7.2 8.8z"
            fill="#FFFFFF"
          />
        </svg>
      );
  }
}

export interface ChannelPillItem {
  id: SocialGlyphId;
  name: string;
  sublabel: string;
  comingSoon?: boolean;
}

export const SOCIAL_CHANNEL_PILLS: ChannelPillItem[] = [
  { id: 'facebook', name: 'Facebook', sublabel: 'Pages & Groupes' },
  { id: 'instagram', name: 'Instagram', sublabel: 'Posts, Reels & Stories' },
  { id: 'tiktok', name: 'TikTok', sublabel: 'Vidéos courtes 9:16' },
  { id: 'whatsapp', name: 'WhatsApp Business', sublabel: 'Validation & ventes' },
  { id: 'telegram', name: 'Telegram', sublabel: 'Canaux & accord rapide' },
  { id: 'youtube', name: 'YouTube', sublabel: 'Shorts & présentations' },
  { id: 'snapchat', name: 'Snapchat', sublabel: 'Stories locales' },
  { id: 'linkedin', name: 'LinkedIn', sublabel: 'B2B & bilans' },
  { id: 'pinterest', name: 'Pinterest', sublabel: 'Lookbooks & idées' },
  { id: 'x', name: 'X (Twitter)', sublabel: 'BIENTÔT DISPONIBLE', comingSoon: true },
];

export const ENGAGEMENT_SIGNALS: {
  id: string;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
  tint: string;
  iconColor: string;
}[] = [
  {
    id: 'likes',
    label: 'Likes & réactions',
    sublabel: 'Visuels qui arrêtent le scroll',
    icon: Heart,
    tint: '#FFE1E8',
    iconColor: '#C81E4E',
  },
  {
    id: 'comments',
    label: 'Commentaires',
    sublabel: 'Questions qui ouvrent la vente',
    icon: MessageCircle,
    tint: '#FFE8D4',
    iconColor: '#C8430F',
  },
  {
    id: 'shares',
    label: 'Partages',
    sublabel: 'Recommandé en DM & statuts',
    icon: Share2,
    tint: '#E2F1E8',
    iconColor: '#1B7A43',
  },
  {
    id: 'saves',
    label: 'Enregistrements',
    sublabel: 'Conseils & offres gardés sous la main',
    icon: Bookmark,
    tint: '#FBE7B8',
    iconColor: '#9A5B06',
  },
  {
    id: 'clicks',
    label: 'Clics WhatsApp',
    sublabel: 'Du post directement au message client',
    icon: MousePointerClick,
    tint: '#DCEEFF',
    iconColor: '#1D6DA8',
  },
  {
    id: 'views',
    label: 'Vues locales',
    sublabel: 'Publié aux bonnes heures GMT / CET',
    icon: Eye,
    tint: '#EFE3F4',
    iconColor: '#5B2A6B',
  },
];

export function SocialChannelPillGrid({
  variant = 'dark',
  compact = false,
}: {
  variant?: 'dark' | 'light';
  compact?: boolean;
}) {
  const isDark = variant === 'dark';
  const items = compact ? SOCIAL_CHANNEL_PILLS.slice(0, 6) : SOCIAL_CHANNEL_PILLS;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
      {items.map((ch) => (
        <div
          key={ch.id}
          className={`cx-channel-pill flex items-center gap-2.5 sm:gap-3 rounded-full px-3.5 py-2.5 sm:px-4 sm:py-3 border min-w-0 ${
            ch.comingSoon
              ? isDark
                ? 'border-dashed border-white/25 bg-white/5 opacity-75'
                : 'border-dashed border-[var(--hair-strong)] bg-[var(--surface-soft)]/60 opacity-80'
              : isDark
              ? 'border-white/12 bg-[#1A1017]/80 hover:border-white/28 hover:bg-[#23151F]'
              : 'border-[var(--hair-strong)] bg-[var(--panel)] hover:border-[var(--cta)]/50'
          }`}
        >
          <span
            className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${
              isDark ? 'bg-white/10' : 'bg-[var(--surface-soft)]'
            }`}
          >
            <SocialBrandGlyph id={ch.id} className="h-5 w-5" />
          </span>
          <div className="min-w-0 leading-tight">
            <div
              className={`text-[13px] font-semibold truncate ${
                isDark ? 'text-[#FBF5EE]' : 'text-[var(--ink)]'
              }`}
            >
              {ch.name}
            </div>
            <div
              className={`font-mono text-[10px] truncate mt-0.5 ${
                ch.comingSoon
                  ? isDark
                    ? 'text-[#F5B742] uppercase tracking-[0.04em]'
                    : 'text-[var(--flag)] uppercase tracking-[0.04em]'
                  : isDark
                  ? 'text-[#FBF5EE]/65'
                  : 'text-[var(--muted)]'
              }`}
            >
              {ch.sublabel}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function EngagementSignalsStrip({
  variant = 'light',
}: {
  variant?: 'dark' | 'light';
}) {
  const isDark = variant === 'dark';
  return (
    <div className="flex flex-wrap items-center gap-2">
      {ENGAGEMENT_SIGNALS.map((sig) => {
        const Icon = sig.icon;
        return (
          <div
            key={sig.id}
            className={`inline-flex items-center gap-2 rounded-full border pl-1.5 pr-3.5 py-1.5 text-[12.5px] font-medium ${
              isDark
                ? 'border-white/15 bg-white/8 text-[#FBF5EE]'
                : 'border-[var(--hair-strong)] bg-[var(--panel)] text-[var(--ink)]'
            }`}
          >
            <span
              className="h-6 w-6 rounded-full inline-flex items-center justify-center shrink-0"
              style={{ backgroundColor: sig.tint, color: sig.iconColor }}
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
            <span className="whitespace-nowrap">{sig.label}</span>
          </div>
        );
      })}
    </div>
  );
}

interface MosaicTile {
  id: string;
  label: string;
  bg: string;
  content: React.ReactNode;
}

const MOSAIC_COLS: MosaicTile[][] = [
  [
    {
      id: 'ig',
      label: 'Instagram',
      bg: 'linear-gradient(155deg, #FFF4EE 0%, #FFD8C9 100%)',
      content: <SocialBrandGlyph id="instagram" className="h-8 w-8 sm:h-9 sm:w-9" />,
    },
    {
      id: 'heart',
      label: 'Likes',
      bg: 'linear-gradient(155deg, #FFF0F3 0%, #F7C7D4 100%)',
      content: <Heart className="h-7 w-7 sm:h-8 sm:w-8 text-[#C81E4E] fill-[#C81E4E]/20" />,
    },
    {
      id: 'fb',
      label: 'Facebook',
      bg: 'linear-gradient(155deg, #EEF5FF 0%, #C7DEFF 100%)',
      content: <SocialBrandGlyph id="facebook" className="h-8 w-8 sm:h-9 sm:w-9" />,
    },
  ],
  [
    {
      id: 'wa',
      label: 'WhatsApp',
      bg: 'linear-gradient(155deg, #EDFCF2 0%, #B7EBC9 100%)',
      content: <SocialBrandGlyph id="whatsapp" className="h-8 w-8 sm:h-9 sm:w-9" />,
    },
    {
      id: 'share',
      label: 'Partages',
      bg: 'linear-gradient(155deg, #FF9966 0%, #C8430F 100%)',
      content: <Share2 className="h-7 w-7 sm:h-8 sm:w-8 text-white" />,
    },
    {
      id: 'tt',
      label: 'TikTok',
      bg: 'linear-gradient(155deg, #F4F1F5 0%, #D9CFE0 100%)',
      content: <SocialBrandGlyph id="tiktok" className="h-8 w-8 sm:h-9 sm:w-9" />,
    },
  ],
  [
    {
      id: 'tg',
      label: 'Telegram',
      bg: 'linear-gradient(155deg, #ECF7FD 0%, #BFE0F5 100%)',
      content: <SocialBrandGlyph id="telegram" className="h-8 w-8 sm:h-9 sm:w-9" />,
    },
    {
      id: 'click',
      label: 'Clics',
      bg: 'linear-gradient(155deg, #FFF7DF 0%, #F7D88B 100%)',
      content: <MousePointerClick className="h-7 w-7 sm:h-8 sm:w-8 text-[#8A4D08]" />,
    },
    {
      id: 'li',
      label: 'LinkedIn',
      bg: 'linear-gradient(155deg, #EDF4FB 0%, #C2D8F2 100%)',
      content: <SocialBrandGlyph id="linkedin" className="h-8 w-8 sm:h-9 sm:w-9" />,
    },
  ],
];

export function SocialSquircleMosaic() {
  return (
    <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-[340px] mx-auto lg:ml-auto lg:mr-0 py-2">
      {MOSAIC_COLS.map((col, colIdx) => (
        <div
          key={colIdx}
          className={`flex flex-col gap-3 sm:gap-4 ${
            colIdx === 1 ? '-mt-3 sm:-mt-5' : colIdx === 2 ? 'mt-3 sm:mt-4' : ''
          }`}
        >
          {col.map((tile) => (
            <div
              key={tile.id}
              title={tile.label}
              className="cx-squircle aspect-square w-full flex flex-col items-center justify-center gap-1 select-none"
              style={{ background: tile.bg }}
            >
              {tile.content}
              <span
                className={`font-mono text-[9.5px] font-medium tracking-[0.02em] ${
                  tile.id === 'share' ? 'text-white/95' : 'text-[#2B1D18]/75'
                }`}
              >
                {tile.label}
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function SocialEcosystemSection({
  onNavigate,
  onLaunchCampaign,
  title = 'Publiez là où vos clientes likent, partagent et vous écrivent.',
  subtitle = 'Fini de tout recadrer et réécrire à la main : vos posts, stories et carrousels sortent prêts pour chaque réseau et chaque clic vers WhatsApp.',
  showCta = true,
}: {
  onNavigate: (route: AppRoute) => void;
  onLaunchCampaign?: () => void;
  title?: string;
  subtitle?: string;
  showCta?: boolean;
}) {
  return (
    <section className="py-10 sm:py-[50px]">
      <div className="cx-container">
        <div
          className="rounded-[28px] px-5 py-8 sm:px-10 sm:py-[44px] overflow-hidden relative"
          style={{
            background:
              'radial-gradient(circle at 85% 18%, rgba(255,106,43,0.18), transparent 45%), radial-gradient(circle at 10% 90%, rgba(168,85,247,0.14), transparent 40%), linear-gradient(160deg, #2D1728 0%, #241712 100%)',
          }}
        >
          {/* Top split: headline + engagement signals + staggered squircle mosaic */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#FFE4D2]/85">
                Réseaux, likes, partages &amp; clics · Ouvre. Valide. Publie.
              </div>

              <h2 className="cx-h2 text-[#FBF5EE] text-balance">{title}</h2>
              <p className="text-[15px] text-[#FBF5EE]/75 max-w-xl leading-relaxed">{subtitle}</p>

              <EngagementSignalsStrip variant="dark" />

              {showCta && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() =>
                      onLaunchCampaign
                        ? onLaunchCampaign()
                        : onNavigate({ zone: 'front', page: 'reseaux' })
                    }
                  >
                    {onLaunchCampaign ? 'Lancer une campagne' : 'Voir mon planning annuel'}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ zone: 'front', page: 'reseaux' })}
                    className="inline-flex h-[44px] items-center gap-2 rounded-full border border-white/25 px-5 text-[13px] font-medium text-[#FBF5EE] hover:bg-white/10 cursor-pointer whitespace-nowrap"
                  >
                    Planning annuel
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ zone: 'member', tab: 'messagerie' })}
                    className="inline-flex h-[44px] items-center gap-2 rounded-full border border-white/25 px-4 text-[13px] font-medium text-[#FBF5EE] hover:bg-white/10 cursor-pointer whitespace-nowrap"
                  >
                    <SocialBrandGlyph id="whatsapp" className="h-4 w-4" />
                    WhatsApp
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <SocialSquircleMosaic />
            </div>
          </div>

          {/* Insyder-style 3-beat illustrative social workflow cards */}
          <div className="mt-8 pt-7 border-t border-white/12 grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate({ zone: 'front', page: 'reseaux' })}
              className="group rounded-[18px] border border-white/12 bg-white/[0.05] hover:bg-white/[0.09] hover:border-white/25 p-4 text-left transition-colors cursor-pointer flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center -space-x-1.5">
                  <span className="h-7 w-7 rounded-full bg-white/10 border border-white/15 flex items-center justify-center">
                    <SocialBrandGlyph id="instagram" className="h-4 w-4" />
                  </span>
                  <span className="h-7 w-7 rounded-full bg-white/10 border border-white/15 flex items-center justify-center">
                    <SocialBrandGlyph id="tiktok" className="h-4 w-4" />
                  </span>
                </div>
                <span className="font-mono text-[10px] uppercase text-[#FFE4D2]/60">
                  01 · Aperçu
                </span>
              </div>
              <div>
                <div className="text-[15px] font-semibold text-[#FBF5EE] flex items-center justify-between gap-2">
                  <span>Carrousel Tabaski prêt</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#FF9E70] opacity-70 group-hover:translate-x-0.5 transition-transform shrink-0" />
                </div>
                <p className="text-[12.5px] text-[#FBF5EE]/70 mt-1 leading-snug">
                  Format 4:5 + Story 9:16 + légende sourcée, calibrés pour votre ville.
                </p>
              </div>
              <div className="flex items-center gap-3 pt-2 border-t border-white/10 text-[11px] font-mono text-[#FBF5EE]/65">
                <span className="inline-flex items-center gap-1">
                  <Heart className="h-3 w-3 text-[#FF8DA8]" /> Likes
                </span>
                <span className="inline-flex items-center gap-1">
                  <Share2 className="h-3 w-3 text-[#7BE0A3]" /> Partages
                </span>
                <span className="inline-flex items-center gap-1">
                  <MousePointerClick className="h-3 w-3 text-[#8FC8FF]" /> Clics
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ zone: 'member', tab: 'messagerie' })}
              className="group rounded-[18px] border border-white/12 bg-white/[0.05] hover:bg-white/[0.09] hover:border-white/25 p-4 text-left transition-colors cursor-pointer flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center -space-x-1.5">
                  <span className="h-7 w-7 rounded-full bg-white/10 border border-white/15 flex items-center justify-center">
                    <SocialBrandGlyph id="whatsapp" className="h-4 w-4" />
                  </span>
                  <span className="h-7 w-7 rounded-full bg-white/10 border border-white/15 flex items-center justify-center">
                    <SocialBrandGlyph id="telegram" className="h-4 w-4" />
                  </span>
                </div>
                <span className="font-mono text-[10px] uppercase text-[#FFE4D2]/60">
                  02 · Exemple
                </span>
              </div>
              <div>
                <div className="text-[15px] font-semibold text-[#FBF5EE] flex items-center justify-between gap-2">
                  <span>Accord en un message</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#FF9E70] opacity-70 group-hover:translate-x-0.5 transition-transform shrink-0" />
                </div>
                <p className="text-[12.5px] text-[#FBF5EE]/70 mt-1 leading-snug">
                  Répondez « VALIDE P1 » ou « MODIF P1 » depuis votre téléphone.
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-white/10 font-mono text-[11px] text-[#FFE4D2]/80">
                <span>&laquo; VALIDE P1 &raquo;</span>
                <span className="text-[#FBF5EE]/55">Validation tracée</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ zone: 'member', tab: 'kit' })}
              className="group rounded-[18px] border border-white/12 bg-white/[0.05] hover:bg-white/[0.09] hover:border-white/25 p-4 text-left transition-colors cursor-pointer flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center -space-x-1.5">
                  <span className="h-7 w-7 rounded-full bg-white/10 border border-white/15 flex items-center justify-center">
                    <SocialBrandGlyph id="facebook" className="h-4 w-4" />
                  </span>
                  <span className="h-7 w-7 rounded-full bg-white/10 border border-white/15 flex items-center justify-center">
                    <SocialBrandGlyph id="linkedin" className="h-4 w-4" />
                  </span>
                </div>
                <span className="font-mono text-[10px] uppercase text-[#FFE4D2]/60">
                  03 · Inclus
                </span>
              </div>
              <div>
                <div className="text-[15px] font-semibold text-[#FBF5EE] flex items-center justify-between gap-2">
                  <span>Export &amp; planche BAT</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#FF9E70] opacity-70 group-hover:translate-x-0.5 transition-transform shrink-0" />
                </div>
                <p className="text-[12.5px] text-[#FBF5EE]/70 mt-1 leading-snug">
                  Pack mensuel .zip, agenda .ics et gabarits imprimeur SVG / PNG HD.
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-white/10 font-mono text-[11px] text-[#FBF5EE]/65">
                <span>GMT / CET</span>
                <span>€ + FCFA</span>
              </div>
            </button>
          </div>

          {/* Divider */}
          <div className="mt-7 pt-6 border-t border-white/12 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#FBF5EE]/65">
                Canaux couverts &amp; formats prêts à exporter
              </span>
              <span className="font-mono text-[11px] text-[#FBF5EE]/55">
                Connexion OAuth indiquée honnêtement dans votre espace
              </span>
            </div>
            <SocialChannelPillGrid variant="dark" />
          </div>
        </div>
      </div>
    </section>
  );
}
