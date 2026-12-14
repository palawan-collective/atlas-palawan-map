import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  BedDouble,
  Building2,
  Facebook,
  Globe,
  Home,
  Instagram,
  Music2,
  Share2,
} from 'lucide-react';
import { BookingLinks, SocialLinks } from '../types/palawan';

interface SpotActionLinksProps {
  bookingLinks: BookingLinks;
  socialLinks?: SocialLinks;
  variant?: 'compact' | 'full' | 'dark';
}

export const SpotActionLinks: React.FC<SpotActionLinksProps> = ({
  bookingLinks,
  socialLinks,
  variant = 'compact',
}) => {
  const bookingItems = [
    bookingLinks.officialUrl
      ? {
          key: 'official',
          label: variant === 'full' ? bookingLinks.officialLabel || 'Official Site' : 'Website',
          url: bookingLinks.officialUrl,
          icon: Globe,
          iconBg: 'bg-teal-400/18 text-[#2DD4BF]',
          cardClass:
            'bg-[#132B4D] hover:bg-[#193863] text-slate-100 border-white/12 hover:border-[#2DD4BF]/50',
        }
      : null,
    bookingLinks.bookingComUrl
      ? {
          key: 'booking',
          label: 'Booking.com',
          url: bookingLinks.bookingComUrl,
          icon: BedDouble,
          iconBg: 'bg-sky-400/18 text-sky-300',
          cardClass:
            'bg-[#132B4D] hover:bg-[#193863] text-slate-100 border-white/12 hover:border-sky-400/50',
        }
      : null,
    bookingLinks.agodaUrl
      ? {
          key: 'agoda',
          label: 'Agoda',
          url: bookingLinks.agodaUrl,
          icon: Building2,
          iconBg: 'bg-orange-400/18 text-orange-300',
          cardClass:
            'bg-[#132B4D] hover:bg-[#193863] text-slate-100 border-white/12 hover:border-orange-400/50',
        }
      : null,
    bookingLinks.airbnbUrl
      ? {
          key: 'airbnb',
          label: 'Airbnb',
          url: bookingLinks.airbnbUrl,
          icon: Home,
          iconBg: 'bg-rose-400/18 text-rose-300',
          cardClass:
            'bg-[#132B4D] hover:bg-[#193863] text-slate-100 border-white/12 hover:border-rose-400/50',
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => Boolean(item));

  const socialItems = [
    socialLinks?.facebookUrl
      ? {
          key: 'facebook',
          name: 'Facebook',
          subtitle: 'Community Page',
          url: socialLinks.facebookUrl,
          icon: Facebook,
          medallionClass:
            'bg-[#1877F2]/20 text-blue-300 border-[#1877F2]/35 hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2] hover:shadow-[0_8px_18px_-6px_rgba(24,119,242,0.55)]',
        }
      : null,
    socialLinks?.instagramUrl
      ? {
          key: 'instagram',
          name: 'Instagram',
          subtitle: 'Photo Feed',
          url: socialLinks.instagramUrl,
          icon: Instagram,
          medallionClass:
            'bg-pink-500/20 text-pink-300 border-pink-400/35 hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:text-white hover:border-transparent hover:shadow-[0_8px_18px_-6px_rgba(221,42,123,0.5)]',
        }
      : null,
    socialLinks?.tiktokUrl
      ? {
          key: 'tiktok',
          name: 'TikTok',
          subtitle: 'Short Reels',
          url: socialLinks.tiktokUrl,
          icon: Music2,
          medallionClass:
            'bg-white/12 text-white border-white/25 hover:bg-[#050C17] hover:border-transparent hover:shadow-[2px_2px_0_#FE2C55,-2px_-2px_0_#25F4EE]',
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => Boolean(item));

  if (variant === 'full') {
    return (
      <div className="space-y-4 min-w-0">
        {bookingItems.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-semibold text-white">
              Websites &amp; Direct Booking
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {bookingItems.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.key}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`min-h-[44px] px-2.5 py-2 rounded-2xl border text-xs font-semibold inline-flex items-center justify-between gap-2 transition-all min-w-0 ${item.cardClass}`}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg}`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-65" />
                  </a>
                );
              })}
            </div>
          </div>
        )}

        {socialItems.length > 0 && (
          <div className="rounded-2xl bg-[#132B4D] border border-white/12 p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-[#0D1F38] border border-white/12 flex items-center justify-center text-[#2DD4BF] shrink-0">
                <Share2 className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">
                  Explore Socials &amp; Reels
                </div>
                <div className="text-[11px] text-slate-300 truncate">
                  Live photos, guides &amp; creator clips
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {socialItems.map((item) => {
                const Icon = item.icon;
                return (
                  <motion.a
                    key={item.key}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ y: -2, scale: 1.07 }}
                    whileTap={{ scale: 0.94 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    title={`${item.name} — ${item.subtitle}`}
                    aria-label={`${item.name} — ${item.subtitle}`}
                    className={`group/soc relative w-11 h-11 rounded-2xl border flex items-center justify-center transition-all ${item.medallionClass}`}
                  >
                    <Icon className="w-[18px] h-[18px]" />
                    <span className="sr-only">{item.name}</span>
                  </motion.a>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2 min-w-0" onClick={(e) => e.stopPropagation()}>
      {/* Uniform Table-Stacked Website & Booking Platforms */}
      {bookingItems.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {bookingItems.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.key}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`min-h-[36px] px-2 py-1.5 rounded-xl border text-[11px] font-semibold inline-flex items-center gap-1.5 transition-all min-w-0 ${item.cardClass}`}
              >
                <span
                  className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 ${item.iconBg}`}
                >
                  <Icon className="w-3 h-3" />
                </span>
                <span className="truncate">{item.label}</span>
              </a>
            );
          })}
        </div>
      )}

      {/* Creative Floating Icon-Only Social Dock */}
      {socialItems.length > 0 && (
        <div className="flex items-center justify-between gap-2 rounded-2xl px-3 py-1.5 border bg-[#132B4D] border-white/12 text-slate-200">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium min-w-0">
            <Share2 className="w-3.5 h-3.5 shrink-0 text-[#2DD4BF]" />
            <span className="truncate">Social &amp; Reels</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {socialItems.map((item) => {
              const Icon = item.icon;
              return (
                <motion.a
                  key={item.key}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -2, scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  title={`${item.name} — ${item.subtitle}`}
                  aria-label={`${item.name} — ${item.subtitle}`}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${item.medallionClass}`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="sr-only">{item.name}</span>
                </motion.a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
