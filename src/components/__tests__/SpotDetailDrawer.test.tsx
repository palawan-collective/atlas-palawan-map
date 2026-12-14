import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PALAWAN_SPOTS } from '../../data/palawanData';
import { PalawanSpot } from '../../types/palawan';
import { SpotCard } from '../SpotCard';
import { SpotDetailDrawer } from '../SpotDetailDrawer';

const spot = PALAWAN_SPOTS.find((s) => s.id === 'cr-malcapuya-island') as PalawanSpot;

const noop = () => {};

describe('SpotCard', () => {
  it('renders the scannable anatomy: name, rating, tier, status and both CTAs', async () => {
    await act(async () => {
      render(
        <SpotCard
          spot={spot}
          currency="USD"
          inTrip={false}
          onToggleItinerary={noop}
          onOpenDetail={noop}
        />
      );
    });

    expect(screen.getByText(spot.name)).toBeTruthy();
    expect(screen.getByText(spot.categoryLabel)).toBeTruthy();
    // Curated badge + save toggle + both footer actions.
    expect(screen.getByText(/Hidden Gem|Editor's Pick|Local Favourite|New/)).toBeTruthy();
    expect(screen.getByRole('button', { name: /save .* to trip/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /details/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Directions' })).toBeTruthy();
    // Structural contract of the reference design.
    const html = spot ? document.body.innerHTML : '';
    expect(html).toContain('aspect-[16/10]');
    expect(html).toContain('line-clamp-2');
    expect(html).toContain('bg-[#090F1D]/85');
    expect(html).toContain('backdrop-blur-xl');
  });

  it('marks the save button pressed when already in the trip', async () => {
    await act(async () => {
      render(
        <SpotCard spot={spot} currency="PHP" inTrip onToggleItinerary={noop} onOpenDetail={noop} />
      );
    });
    const saveButton = screen.getByRole('button', { name: /remove .* from trip/i });
    expect(saveButton.getAttribute('aria-pressed')).toBe('true');
  });
});

describe('SpotDetailDrawer', () => {
  it('renders deep content the card intentionally omits', async () => {
    await act(async () => {
      render(
        <SpotDetailDrawer
          spot={spot}
          currency="USD"
          inTrip={false}
          onClose={noop}
          onToggleItinerary={noop}
          onFocusOnMap={noop}
          onEditSpot={noop}
        />
      );
    });

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeTruthy();
    expect(screen.getByText("Curator's note")).toBeTruthy();
    expect(screen.getByText('Provenance & local info')).toBeTruthy();
    // Insider tips from the enrichment pass.
    expect(screen.getAllByText(/early morning to beat the wind|drinking water/i).length).toBeGreaterThan(0);
  });

  it('renders duplicate amenities and highlights only once', async () => {
    const duplicated: PalawanSpot = {
      ...spot,
      amenities: ['Kayaks', 'kayaks', 'Drinking water'],
      highlights: ['Kayaks', 'Cliff jumping', 'drinking water'],
    };
    await act(async () => {
      render(
        <SpotDetailDrawer
          spot={duplicated}
          currency="USD"
          inTrip={false}
          onClose={noop}
          onToggleItinerary={noop}
          onFocusOnMap={noop}
          onEditSpot={noop}
        />
      );
    });
    expect(screen.getAllByText('Kayaks')).toHaveLength(1);
    expect(screen.getAllByText('Drinking water')).toHaveLength(1);
    expect(screen.getByText('Cliff jumping')).toBeTruthy();
  });

  it('closes on Escape', async () => {
    const onClose = vi.fn();
    await act(async () => {
      render(
        <SpotDetailDrawer
          spot={spot}
          currency="USD"
          inTrip={false}
          onClose={onClose}
          onToggleItinerary={noop}
          onFocusOnMap={noop}
          onEditSpot={noop}
        />
      );
    });
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).toHaveBeenCalled();
  });

  it('renders nothing without a spot', () => {
    const { container } = render(
      <SpotDetailDrawer
        spot={null}
        currency="USD"
        inTrip={false}
        onClose={noop}
        onToggleItinerary={noop}
        onFocusOnMap={noop}
        onEditSpot={noop}
      />
    );
    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });
});
