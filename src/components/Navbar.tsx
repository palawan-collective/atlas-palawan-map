import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Briefcase,
  Compass,
  Globe,
  Menu,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Currency } from '../types/palawan';
import { BADGE_CRIMSON, ICON_ACTION, ICON_META, ICON_STROKE, NAV_GLASS } from './ui/glass';

interface NavbarProps {
  currency: Currency;
  onCurrencyChange: (currency: Currency) => void;
  itineraryCount: number;
  onOpenItinerary: () => void;
  onOpenAdmin: () => void;
}

interface NavLink {
  label: string;
  href: string;
  sectionId: string;
}

const NAV_LINKS: NavLink[] = [
  { label: 'Curated Places', href: '#highlights', sectionId: 'highlights' },
  { label: 'Stories & Now', href: '#stories', sectionId: 'stories' },
  { label: 'Spatial Atlas', href: '#atlas', sectionId: 'atlas' },
  { label: 'Verified Registry', href: '#agent-specs', sectionId: 'agent-specs' },
];

/**
 * Slim single-row glass header. On mobile the wordmark, currency toggle, Trip
 * pill and menu button stay on one line; links and admin shortcut move cleanly into the sheet.
 */
export const Navbar: React.FC<NavbarProps> = ({
  currency,
  onCurrencyChange,
  itineraryCount,
  onOpenItinerary,
  onOpenAdmin,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('highlights');
  const nextCurrency: Currency = currency === 'USD' ? 'PHP' : 'USD';

  // Keep desktop/mobile nav active state synced as the visitor scrolls.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const elements = NAV_LINKS.map((l) => document.getElementById(l.sectionId)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          setActiveSection(visible.target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // The sheet is mobile-only: close it when the viewport grows past md.
  useEffect(() => {
    if (!menuOpen) return;
    const mq = window.matchMedia('(min-width: 768px)');
    const closeOnWide = () => {
      if (mq.matches) setMenuOpen(false);
    };
    mq.addEventListener('change', closeOnWide);
    return () => mq.removeEventListener('change', closeOnWide);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <header className="no-print sticky top-0 z-40">
      <div className="mx-auto max-w-[1380px] px-3 pb-1.5 pt-2.5 sm:px-6 lg:px-8">
        <div
          className={`${NAV_GLASS} flex h-14 min-w-0 items-center justify-between gap-2 rounded-2xl px-3 sm:gap-5 sm:px-5`}
        >
          {/* Brand */}
          <a
            href="#top"
            onClick={() => setActiveSection('highlights')}
            className="flex shrink-0 items-center gap-2 whitespace-nowrap"
            aria-label="Palawan Escape home"
          >
            <Compass
              size={ICON_ACTION}
              strokeWidth={ICON_STROKE}
              className="shrink-0 text-[#7DD3FC]"
            />
            <span className="flex items-baseline gap-1">
              <span className="font-display text-[13.5px] font-extrabold uppercase tracking-[0.06em] text-[#F8FAFC] sm:text-[15px]">
                Palawan
              </span>
              <span className="font-editorial text-[15px] font-medium italic text-[#CBD5E1] sm:text-[17px]">
                Escape
              </span>
            </span>
          </a>

          {/* Tablet / desktop links, with the active section marked */}
          <nav
            aria-label="Sections"
            className="hidden min-w-0 items-center gap-0.5 md:flex lg:gap-1"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.sectionId;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setActiveSection(link.sectionId)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`relative flex whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                    isActive
                      ? 'text-[#F8FAFC]'
                      : 'text-[#94A3B8] hover:bg-white/[0.06] hover:text-[#F8FAFC]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-[3px] left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-[#7DD3FC]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Utility cluster */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => onCurrencyChange(nextCurrency)}
              title={`Display prices in ${nextCurrency}`}
              aria-label={`Prices shown in ${currency}. Switch to ${nextCurrency}.`}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-[11.5px] font-semibold tabular-nums transition-colors hover:border-white/20 hover:bg-white/[0.12] sm:px-3"
            >
              <Globe
                size={ICON_META}
                strokeWidth={ICON_STROKE}
                className="shrink-0 text-[#94A3B8]"
              />
              <span
                className={`${currency === 'PHP' ? 'text-[#F8FAFC]' : 'text-[#94A3B8]'} ${
                  currency === 'PHP' ? '' : 'hidden lg:inline'
                }`}
              >
                ₱ PHP
              </span>
              <span aria-hidden="true" className="hidden text-[#475569] lg:inline">
                ·
              </span>
              <span
                className={`${currency === 'USD' ? 'text-[#F8FAFC]' : 'text-[#94A3B8]'} ${
                  currency === 'USD' ? '' : 'hidden lg:inline'
                }`}
              >
                $ USD
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenAdmin}
              title="Open the Back Office catalog manager"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.06] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#F8FAFC] transition-colors hover:bg-white/[0.12] sm:px-3"
            >
              <SlidersHorizontal
                size={ICON_META}
                strokeWidth={ICON_STROKE}
                className="shrink-0 text-[#7DD3FC]"
              />
              <span className="hidden md:inline">Back Office</span>
            </button>

            <button
              type="button"
              onClick={onOpenItinerary}
              className={`${BADGE_CRIMSON} tabular-nums`}
              aria-label={`Open trip planner, ${itineraryCount} stops saved`}
            >
              <Briefcase size={ICON_META} strokeWidth={ICON_STROKE} className="shrink-0" />
              <span className="hidden sm:inline">Trip</span>
              <span>({itineraryCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-sheet"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-[#CBD5E1] transition-colors hover:bg-white/[0.12] hover:text-white md:hidden"
            >
              {menuOpen ? (
                <X size={ICON_ACTION} strokeWidth={ICON_STROKE} />
              ) : (
                <Menu size={ICON_ACTION} strokeWidth={ICON_STROKE} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile sheet */}
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              id="mobile-nav-sheet"
              aria-label="Sections"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className={`${NAV_GLASS} mt-1.5 overflow-hidden rounded-2xl p-1.5 md:hidden`}
            >
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.sectionId;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => {
                      setActiveSection(link.sectionId);
                      setMenuOpen(false);
                    }}
                    className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'bg-white/[0.08] text-[#F8FAFC]'
                        : 'text-[#CBD5E1] hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-[#7DD3FC]"
                      />
                    )}
                  </a>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenAdmin();
                }}
                className="mt-1 flex w-full items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/[0.1]"
              >
                <span className="inline-flex items-center gap-2">
                  <SlidersHorizontal size={15} strokeWidth={ICON_STROKE} className="text-[#7DD3FC]" />
                  <span>Back Office &amp; Editorial CMS</span>
                </span>
              </button>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
