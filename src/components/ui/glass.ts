/**
 * The single visual language for every location surface in the app.
 *
 * Rule of thumb:
 *  - A **surface** is the card/drawer shell (glass + rim light).
 *  - A **panel** is a recessed block inside a surface (content grouping).
 *  - An **action** is genuinely clickable: crimson for conversion, white for
 *    primary navigation, glass for tertiary.
 *  - Anything non-interactive must never borrow an action's shape.
 */

/* Surfaces ------------------------------------------------------------------ */

export const SURFACE =
  'bg-[#090F1D]/85 backdrop-blur-xl border border-white/12 ' +
  'shadow-[0_20px_50px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]';

export const SURFACE_MOBILE_SHEET =
  'bg-[#090F1D]/95 backdrop-blur-2xl border border-white/12 ' +
  'shadow-[0_-24px_60px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)]';

/** Recessed glass block for grouped content inside a surface. */
export const PANEL = 'bg-white/[0.035] border border-white/[0.07] rounded-xl';

/** Slightly stronger panel for emphasis (e.g. curator note, provenance). */
export const PANEL_STRONG = 'bg-white/[0.05] border border-white/[0.08] rounded-xl';

/* Text ---------------------------------------------------------------------- */

export const TEXT_PRIMARY = 'text-[#F8FAFC]';
export const TEXT_MUTED = 'text-[#94A3B8]';
export const TEXT_SUBTLE = 'text-[#64748B]';

/* Accents ------------------------------------------------------------------- */

/** Warm gold — reserved for star ratings and curated badges only. */
export const GOLD = 'text-[#F59E0B]';
export const GOLD_FILL = 'fill-[#F59E0B]';

/** Crimson — the single conversion colour (Book / Book Tour). */
export const CTA_CRIMSON =
  'bg-gradient-to-b from-[#B91C1C] to-[#991B1B] text-white ' +
  'shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_8px_20px_-8px_rgba(153,27,27,0.8)] ' +
  'hover:from-[#DC2626] hover:to-[#B91C1C]';

/** Crisp high-contrast white — the primary navigation CTA (Directions). */
export const CTA_WHITE = 'bg-white text-slate-950 hover:bg-[#F1F5F9] shadow-[0_8px_20px_-10px_rgba(0,0,0,0.7)]';

/** Tertiary glass action (Details). */
export const CTA_GLASS = 'bg-white/[0.06] text-white border border-white/12 hover:bg-white/[0.12]';

/* Interactive tiles --------------------------------------------------------- */

/** Booking / platform tile — unmistakably a button, not a tag. */
export const TILE =
  'group/tile flex items-center gap-2.5 rounded-xl border border-white/10 ' +
  'bg-white/[0.05] p-3 transition-colors hover:bg-white/[0.1] hover:border-white/20';

/** 38×38 squircle icon button for contact + social links. */
export const SQUIRCLE =
  'grid h-[38px] w-[38px] shrink-0 place-items-center rounded-xl border border-white/10 ' +
  'bg-white/[0.05] text-[#CBD5E1] transition-all hover:bg-white/[0.12] hover:text-white ' +
  'hover:border-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30';

/** Small non-interactive stat chip (amenities on the card). */
export const STAT_CHIP =
  'inline-flex items-center rounded-md bg-white/[0.05] px-2 py-0.5 text-[10.5px] ' +
  'font-medium text-[#CBD5E1] ring-1 ring-inset ring-white/[0.07]';

/* Badges -------------------------------------------------------------------- */

/** Curated highlight badge — gold, the only "loud" badge on a card. */
export const BADGE_GOLD =
  'inline-flex items-center gap-1 rounded-full bg-[#F59E0B]/15 px-2.5 py-1 text-[11px] ' +
  'font-semibold text-[#FCD34D] ring-1 ring-inset ring-[#F59E0B]/35 backdrop-blur-sm';

/** Category pill over the hero — glass, never a flat outline. */
export const BADGE_GLASS =
  'inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 ' +
  'px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md';

/* Header + hero -------------------------------------------------------------- */

/** Sticky navigation shell — same surface family, tighter rim light. */
export const NAV_GLASS =
  'bg-[#080E1C]/85 backdrop-blur-xl border border-white/12 ' +
  'shadow-[0_20px_50px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]';

/** Full-bleed editorial hero plate. */
export const HERO_SURFACE =
  'relative overflow-hidden border border-white/10 ' +
  'shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.06)]';

/** The one conversion pill in the header (Trip). */
export const BADGE_CRIMSON =
  'inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#B91C1C] to-[#991B1B] ' +
  'px-3 py-1.5 text-xs font-semibold text-white ' +
  'shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_8px_20px_-8px_rgba(153,27,27,0.8)] ' +
  'hover:from-[#DC2626] hover:to-[#B91C1C] transition-colors';

/* Icon sizes ---------------------------------------------------------------- */

/** Metadata + chip icons: 16px, 1.75 stroke. */
export const ICON_META = 16;
/** Action-button icons: 18px, 1.75 stroke. */
export const ICON_ACTION = 18;
/** Shared stroke weight so every Lucide glyph in the UI matches. */
export const ICON_STROKE = 1.75;

/* Section labels ------------------------------------------------------------ */

export const SECTION_LABEL =
  'text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#64748B]';

/**
 * Section label that sits directly on a photograph instead of a solid panel:
 * the slate-500 ink is invisible over bright water, so it swaps to near-white
 * with a shadow. Built from SECTION_LABEL so the sizing can never drift.
 */
export const SECTION_LABEL_ON_PHOTO = SECTION_LABEL.replace(
  'text-[#64748B]',
  'text-white/85 [text-shadow:0_1px_8px_rgba(3,7,18,0.9)]',
);

/** Deduplicates an array of display strings, trimming and dropping empties. */
export function uniqueLabels(values: (string | undefined | null)[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of values) {
    if (!raw) continue;
    const label = raw.trim();
    if (!label) continue;
    const key = label.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(label);
  }
  return out;
}
