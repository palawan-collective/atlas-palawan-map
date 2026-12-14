import React, { Suspense, lazy } from 'react';

const PalawanMap = lazy(() =>
  import('./PalawanMap').then((module) => ({ default: module.PalawanMap }))
);

interface PalawanMapLazyProps {
  heightClassName?: string;
}

/**
 * MapLibre is ~450 kB of compressed JavaScript. Loading it lazily keeps it off
 * the critical path for visitors who never scroll to the atlas, while the
 * skeleton preserves the layout so nothing jumps when it arrives.
 */
export const PalawanMapLazy: React.FC<
  PalawanMapLazyProps & React.ComponentProps<typeof PalawanMap>
> = (props) => {
  const { heightClassName = 'h-[420px] lg:h-[calc(100vh-8rem)] lg:min-h-[540px]' } = props;

  return (
    <Suspense
      fallback={
        <div
          className={`relative w-full ${heightClassName} overflow-hidden rounded-[26px] border border-white/10 bg-[#080E1C] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.06)]`}
          aria-busy="true"
          aria-label="Loading the interactive map"
        >
          <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#0D1526] via-[#090F1D] to-[#070C18]" />
          <div className="relative flex h-full flex-col items-center justify-center gap-2 text-center text-slate-300">
            <p className="font-display text-sm font-bold text-white">Loading the map…</p>
            <p className="text-xs">Street, satellite &amp; dark layers</p>
          </div>
        </div>
      }
    >
      <PalawanMap {...props} />
    </Suspense>
  );
};
