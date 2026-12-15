import React from 'react';
import {
  AtSign,
  BedDouble,
  Globe,
  Home,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Ticket,
} from 'lucide-react';
import { SpotLinkKind } from '../types/palawan';
import { FacebookIcon, InstagramIcon, TikTokIcon, ViberIcon, YouTubeIcon } from './BrandIcons';

interface LinkIconProps {
  kind: SpotLinkKind;
  label?: string;
  size?: number;
  className?: string;
}

/**
 * Maps a link kind to its glyph: Lucide UI icons at a consistent 1.75 stroke
 * for generic actions, monochrome brand SVGs for social platforms.
 */
export const LinkIcon: React.FC<LinkIconProps> = ({ kind, label, size = 16, className }) => {
  const lucide = { size, strokeWidth: 1.75, className } as const;

  switch (kind) {
    case 'facebook':
      return <FacebookIcon size={size} className={className} />;
    case 'instagram':
      return <InstagramIcon size={size} className={className} />;
    case 'tiktok':
      return <TikTokIcon size={size} className={className} />;
    case 'youtube':
      return <YouTubeIcon size={size} className={className} />;
    case 'viber':
      return <ViberIcon size={size} className={className} />;
    case 'whatsapp':
      return <MessageCircle {...lucide} />;
    case 'messenger':
      return <Send {...lucide} />;
    case 'phone':
      return <Phone {...lucide} />;
    case 'email':
      return <AtSign {...lucide} />;
    case 'booking': {
      const lower = (label ?? '').toLowerCase();
      if (lower.includes('airbnb')) return <Home {...lucide} />;
      if (lower.includes('agoda')) return <Ticket {...lucide} />;
      return <BedDouble {...lucide} />;
    }
    case 'maps':
      return <MapPin {...lucide} />;
    case 'website':
      return <Globe {...lucide} />;
    default:
      return <Ticket {...lucide} />;
  }
};

export const LINK_KIND_LABEL: Record<SpotLinkKind, string> = {
  website: 'Website',
  booking: 'Booking',
  facebook: 'Facebook',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  whatsapp: 'WhatsApp',
  viber: 'Viber',
  messenger: 'Messenger',
  phone: 'Phone',
  email: 'Email',
  maps: 'Map',
  other: 'Link',
};
