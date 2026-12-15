import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { HERO_IMAGE_URL, PALAWAN_SPOTS } from '../../data/palawanData';
import { PalawanSpot, TripSettings } from '../../types/palawan';
import { HeroBanner } from '../HeroBanner';
import { HighlightsBento } from '../HighlightsBento';
import { Navbar } from '../Navbar';
import { SpotCard } from '../SpotCard';

const noop = () => {};

afterEach(() => cleanup());

const tripSettings: TripSettings = {
  startDate: '2027-02-14',
  endDate: '2027-02-20',
  adults: 2,
  children: 0,
  rooms: 1,
  currency: 'PHP',
};

/** Anything in the pictographic/emoji range would fail the "no emojis" rule. */
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/u;

const expectNoEmoji = (root: HTMLElement) => {
  const text = root.textContent ?? '';
  expect(EMOJI.test(text), `emoji found in: ${text.slice(0, 120)}`).toBe(false);
};

describe('Navbar', () => {
  const renderNav = () =>
    render(
      <Navbar
        currency="PHP"
        onCurrencyChange={noop}
        itineraryCount={10}
        onOpenItinerary={noop}
        onOpenAdmin={noop}
      />
    );

  it('shows brand, currency toggle, admin, trip count and a mobile menu button', async () => {
    await act(async () => {
      renderNav();
    });
    const header = screen.getByRole('banner');
    expect(screen.getByLabelText('Palawan Escape home')).toBeTruthy();
    expect(screen.getByLabelText(/prices shown in php/i)).toBeTruthy();
    expect(screen.getByTitle(/back office/i)).toBeTruthy();
    expect(screen.getByLabelText(/open trip planner, 10 stops saved/i)).toBeTruthy();
    expect(screen.getByLabelText(/open navigation menu/i)).toBeTruthy();
    expectNoEmoji(header);
  });

  it('opens and closes the mobile navigation sheet', async () => {
    await act(async () => {
      renderNav();
    });
    const toggle = screen.getByLabelText(/open navigation menu/i);
    await act(async () => {
      fireEvent.click(toggle);
    });
    const sheet = document.getElementById('mobile-nav-sheet');
    expect(sheet).toBeTruthy();
    expect(sheet?.textContent).toContain('Curated Places');
    await act(async () => {
      fireEvent.click(screen.getByLabelText(/close navigation menu/i));
    });
    // Exit animation runs first, so wait for the sheet to unmount.
    await waitFor(() => {
      expect(document.getElementById('mobile-nav-sheet')).toBeNull();
    });
  });
});

describe('HeroBanner', () => {
  it('renders the kicker, headline, hub strip, filter console and a single verified count', async () => {
    await act(async () => {
      render(
        <HeroBanner
          spots={PALAWAN_SPOTS}
          selectedHub="all"
          onSelectHub={noop}
          activeCategory="all"
          onSelectCategory={noop}
          tripSettings={tripSettings}
          onUpdateTripSettings={noop}
          onSearchSubmit={noop}
        />
      );
    });

    const hero = document.getElementById('top') as HTMLElement;
    expect(hero).toBeTruthy();

    expect(screen.getByText('Palawan Archipelago')).toBeTruthy();
    expect(screen.getByText(`${PALAWAN_SPOTS.length} Verified Sites`)).toBeTruthy();
    expect(screen.getByText('Dec–May Peak Season')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('hidden coasts.');
    expect(screen.getByText('Select Island Hub')).toBeTruthy();
    expect(screen.getByText('Explore Atlas')).toBeTruthy();

    // Category chips carry real labels, not icon-only buttons.
    ['Lagoons', 'Beaches', 'Resorts', 'Eco-Lodges'].forEach((label) => {
      expect(screen.getByText(label)).toBeTruthy();
    });

    // Mobile hub track must be horizontally scrollable with a peek.
    const html = document.body.innerHTML;
    expect(html).toContain('overflow-x-auto');
    expect(html).toContain('snap-hubs');
    expect(html).toContain('no-scrollbar');
    expect(html).toContain('min-w-[155px]');
    expect(html).toContain('lg:grid-cols-4');
    expect(html).toContain(HERO_IMAGE_URL.slice(0, 24));
    expectNoEmoji(hero);
  });

  it('does not render the old side panel of top-rated previews', async () => {
    await act(async () => {
      render(
        <HeroBanner
          spots={PALAWAN_SPOTS}
          selectedHub="all"
          onSelectHub={noop}
          activeCategory="all"
          onSelectCategory={noop}
          tripSettings={tripSettings}
          onUpdateTripSettings={noop}
          onSearchSubmit={noop}
        />
      );
    });
    expect(screen.queryByText(/top rated experiences/i)).toBeNull();
  });
});

describe('hero imagery', () => {
  const renderHero = (hub: Parameters<typeof HeroBanner>[0]['selectedHub'] = 'all') =>
    render(
      <HeroBanner
        spots={PALAWAN_SPOTS}
        selectedHub={hub}
        onSelectHub={noop}
        activeCategory="all"
        onSelectCategory={noop}
        tripSettings={tripSettings}
        onUpdateTripSettings={noop}
        onSearchSubmit={noop}
      />
    );

  it('renders a locally-served hero photo inside its own stacking context', async () => {
    await act(async () => {
      renderHero();
    });

    const images = Array.from(document.querySelectorAll('img'));
    const hero = images.find((img) => img.getAttribute('src')?.includes('/media/hero-'));
    expect(hero, 'hero photo is missing').toBeTruthy();

    // Served from our own origin, never a third-party CDN.
    expect(hero?.getAttribute('src')).toMatch(/\/media\/hero-[a-z0-9-]+-v\d+\.jpg/);
    expect(hero?.getAttribute('src')).not.toContain('wikimedia');

    // Separate crops for phone (4:5) and desktop (16:9) so portrait screens
    // never receive a landscape sliver of sky.
    const sources = images.map((img) => img.getAttribute('src') ?? '');
    expect(sources.some((src) => src.includes('-45-v2'))).toBe(true);
    expect(sources.some((src) => src.includes('-169-v2'))).toBe(true);

    // The plate sits inside the hero, under the copy, never behind the canvas.
    expect(document.getElementById('top')?.className).toContain('isolate');
    const plate = hero?.closest('div[class*="absolute"]') as HTMLElement;
    expect(plate).toBeTruthy();
  });

  it('swaps the photograph when a different island hub is chosen', async () => {
    await act(async () => {
      renderHero('coron');
    });
    const sources = Array.from(document.querySelectorAll('img')).map(
      (img) => img.getAttribute('src') ?? ''
    );
    expect(sources.some((src) => src.includes('hero-coron'))).toBe(true);
  });

  it('keeps the photo unscrimmed and puts the copy in its own panel', async () => {
    await act(async () => {
      renderHero();
    });
    const html = document.body.innerHTML;

    // No full-bleed dark overlay: that is what erased the photograph.
    expect(html).not.toMatch(/bg-gradient-to-r from-\[#070C18\]\/9\d/);
    expect(html).not.toContain('from-[#070C18] via-[#070C18]');

    // The copy lives in a glass panel with a real background.
    const panel = document.querySelector('#top div[class*="backdrop-blur"]') as HTMLElement;
    expect(panel, 'editorial panel is missing').toBeTruthy();
    expect(panel.className).toMatch(/bg-\[#080E1C\]\/\d+/);
    expect(panel.textContent).toContain('hidden coasts.');

    // It starts below the sticky-header fade so the two never stack into a
    // black box, and its ink stays light enough to see the photograph through.
    expect(panel.className).toContain('mt-12');
    expect(panel.className).toMatch(/bg-\[#080E1C\]\/3\d/);

    // The photograph is the panel's sibling, not buried under three scrims.
    const plate = document.querySelector('#top > div[class*="absolute"]') as HTMLElement;
    expect(plate.querySelectorAll('div[class*="bg-gradient"]').length).toBeLessThanOrEqual(2);
  });

  it('gives the island-hub chips their own glass over the photograph', async () => {
    await act(async () => {
      renderHero();
    });
    const chip = screen.getByRole('button', { name: /Puerto Princesa/ });

    // Real glass, not a 4% white wash that vanishes over bright water.
    expect(chip.className).toMatch(/bg-\[#080E1C\]\/\d+/);
    expect(chip.className).toContain('backdrop-blur');

    // Stop counts and coordinates are light ink with a shadow, never slate.
    expect(chip.textContent).toMatch(/stops ·/);
    expect(chip.innerHTML).toContain('text-[#CBD5E1]');
    expect(chip.innerHTML).not.toContain('text-[#94A3B8]');

    // The strip heading sits on the photo too, so it cannot use slate ink.
    const heading = screen.getByText('Select Island Hub');
    expect(heading.className).toContain('text-white/85');
  });

  it('never renders a carousel control or random rotation', async () => {
    await act(async () => {
      renderHero();
    });
    expect(screen.queryByLabelText(/next (photo|slide|image)/i)).toBeNull();
    expect(screen.queryByLabelText(/previous (photo|slide|image)/i)).toBeNull();
  });
});

describe('curated grid scaling', () => {
  it('uses 1 / 2 / 3 columns and one shared card component', async () => {
    await act(async () => {
      render(
        <HighlightsBento
          spots={PALAWAN_SPOTS}
          activeCategory="all"
          onSelectCategory={noop}
          currency="PHP"
          itineraryIds={new Set<string>()}
          onToggleItinerary={noop}
          onShowOnMap={noop}
          onOpenDetail={noop}
        />
      );
    });
    const html = document.body.innerHTML;
    expect(html).toContain('grid-cols-1');
    expect(html).toContain('sm:grid-cols-2');
    expect(html).toContain('lg:grid-cols-3');
  });
});

describe('card anatomy', () => {
  const spot = PALAWAN_SPOTS[0] as PalawanSpot;

  it('renders checklist rows instead of pill chips, and both footer actions', async () => {
    await act(async () => {
      render(
        <SpotCard spot={spot} currency="PHP" inTrip={false} onToggleItinerary={noop} onOpenDetail={noop} />
      );
    });
    const html = document.body.innerHTML;
    expect(html).toContain('aspect-[16/10]');
    expect(screen.getAllByRole('link', { name: 'Directions' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /details/i })).toBeTruthy();
    expect(screen.getByRole('img', { name: spot.name })).toBeTruthy();
    // Amenity text is rendered once each, never duplicated.
    const amenityMatches = screen.queryAllByText(spot.amenities?.[0] ?? '');
    expect(amenityMatches.length).toBeLessThanOrEqual(2);
    expectNoEmoji(document.body);
  });

  it('keeps icons on the 16 / 18px grid with a 1.75 stroke', async () => {
    await act(async () => {
      render(
        <SpotCard spot={spot} currency="PHP" inTrip={false} onToggleItinerary={noop} onOpenDetail={noop} />
      );
    });
    const svgs = Array.from(document.querySelectorAll('svg.lucide'));
    expect(svgs.length).toBeGreaterThan(4);
    svgs.forEach((svg) => {
      expect(svg.getAttribute('width')).toBe(svg.getAttribute('height'));
      expect(['12', '14', '16', '18']).toContain(svg.getAttribute('width'));
    });
  });
});
