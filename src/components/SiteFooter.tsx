import React from 'react';
import { Facebook, Globe, Instagram, Linkedin, Mail, MapPin } from 'lucide-react';
import { PALAWAN_HUBS } from '../data/palawanData';
import { FooterContent, HubId } from '../types/palawan';
import { ICON_ACTION, ICON_META, ICON_STROKE, SECTION_LABEL } from './ui/glass';

/**
 * TikTok is the one brand mark Lucide does not ship. Per the icon rule, third
 * parties Lucide lacks get a monochrome Simple-Icons-style glyph (v0.0.15 path,
 * viewBox 0 0 24 24, currentColor) so it matches the Lucide set exactly.
 */
const TIKTOK_PATH =
  'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z';

interface SiteFooterProps {
  footer: FooterContent;
  spotCount: number;
  itineraryCount: number;
  onOpenAdmin: () => void;
  onOpenExport: () => void;
  onSelectHub: (hub: HubId) => void;
}

const socialGlyph = (id: string): React.ReactNode => {
  switch (id) {
    case 'instagram':
      return <Instagram size={ICON_ACTION} strokeWidth={ICON_STROKE} aria-hidden="true" />;
    case 'facebook':
      return <Facebook size={ICON_ACTION} strokeWidth={ICON_STROKE} aria-hidden="true" />;
    case 'linkedin':
      return <Linkedin size={ICON_ACTION} strokeWidth={ICON_STROKE} aria-hidden="true" />;
    case 'tiktok':
      return (
        <svg
          viewBox="0 0 24 24"
          width={ICON_ACTION}
          height={ICON_ACTION}
          fill="currentColor"
          aria-hidden="true"
        >
          <path d={TIKTOK_PATH} />
        </svg>
      );
    default:
      return <Globe size={ICON_ACTION} strokeWidth={ICON_STROKE} aria-hidden="true" />;
  }
};

/**
 * Site footer: brand + socials, explore, contact, follow columns, then the
 * legal band (disclaimer + data credits) and the bottom utility bar. Every
 * string comes from `FooterContent`, which the admin Footer & Legal tab edits.
 */
export const SiteFooter: React.FC<SiteFooterProps> = ({
  footer,
  spotCount,
  itineraryCount,
  onOpenAdmin,
  onOpenExport,
  onSelectHub,
}) => {
  const publishedSocials = footer.socials.filter((social) => social.url.trim().length > 0);

  const jumpToHub = (hubId: HubId) => {
    onSelectHub(hubId);
    document.getElementById('top')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="no-print border-t border-white/10 bg-[#070C18] pb-8 pt-12">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <span className="font-display text-[13px] font-extrabold uppercase tracking-[0.08em] text-[#F8FAFC]">
              Palawan
            </span>
            <span className="ml-1 font-editorial text-[15px] font-medium italic text-[#CBD5E1]">
              Escape
            </span>
            <p className="mt-3 max-w-[300px] text-[13px] leading-relaxed text-[#94A3B8]">
              {footer.tagline}
            </p>
          </div>

          {/* Explore */}
          <nav aria-label="Explore island hubs">
            <h2 className={SECTION_LABEL}>Explore</h2>
            <ul className="mt-3 space-y-2">
              {PALAWAN_HUBS.map((hub) => (
                <li key={hub.id}>
                  <button
                    type="button"
                    onClick={() => jumpToHub(hub.id)}
                    className="text-[13px] text-[#CBD5E1] transition-colors hover:text-white"
                  >
                    {hub.name}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h2 className={SECTION_LABEL}>Contact</h2>
            <a
              href={`mailto:${footer.email}`}
              className="mt-3 inline-flex items-center gap-2 text-[13px] text-[#CBD5E1] transition-colors hover:text-white"
            >
              <Mail size={ICON_META} strokeWidth={ICON_STROKE} className="shrink-0" aria-hidden="true" />
              {footer.email}
            </a>
            <p className="mt-3 flex gap-2 text-[13px] leading-relaxed text-[#94A3B8]">
              <MapPin size={ICON_META} strokeWidth={ICON_STROKE} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span className="max-w-[300px]">{footer.address}</span>
            </p>
          </div>

          {/* Follow */}
          <div>
            <h2 className={SECTION_LABEL}>Follow</h2>
            {publishedSocials.length > 0 ? (
              <ul className="mt-3 flex flex-wrap items-center gap-4">
                {publishedSocials.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      title={social.label}
                      className="block text-[#94A3B8] transition-colors hover:text-white"
                    >
                      {socialGlyph(social.id)}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[13px] text-[#64748B]">
                Social links can be added in the Back Office.
              </p>
            )}
          </div>
        </div>

        {/* Legal band */}
        <div className="mt-10 border-t border-white/[0.08] pt-6">
          <p className="max-w-[980px] text-[11.5px] leading-relaxed text-[#94A3B8]">
            {footer.disclaimer}
          </p>
          <p className="mt-3 text-[11px] text-[#64748B]">{footer.credits}</p>
        </div>

        {/* Bottom bar */}
        <div className="mt-5 flex flex-col gap-3 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11.5px] text-[#94A3B8]">{footer.copyright}</p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[11.5px] font-semibold text-[#CBD5E1] underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              Open Back Office ({spotCount})
            </button>
            <button
              type="button"
              onClick={onOpenExport}
              className="text-[11.5px] font-semibold text-[#CBD5E1] underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              Open Offline Itinerary Export ({itineraryCount})
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
