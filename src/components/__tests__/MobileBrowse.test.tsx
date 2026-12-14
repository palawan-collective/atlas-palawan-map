import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PALAWAN_SPOTS } from '../../data/palawanData';
import { SpatialAtlas } from '../SpatialAtlas';

const noop = () => {};

/**
 * MapLibre needs WebGL2, which jsdom cannot provide. These tests cover the
 * browse console and list logic, so the map is stubbed out entirely.
 */
vi.mock('../PalawanMapLazy', () => ({
  PalawanMapLazy: () => <div data-testid="map-stub" />,
}));

afterEach(() => cleanup());

const renderAtlas = (overrides: Partial<Parameters<typeof SpatialAtlas>[0]> = {}) =>
  render(
    <SpatialAtlas
      spots={PALAWAN_SPOTS}
      selectedHub="all"
      onSelectHub={noop}
      activeCategory="all"
      onSelectCategory={noop}
      searchQuery=""
      onSearchQueryChange={noop}
      focusedSpotId={null}
      onFocusSpot={noop}
      currency="PHP"
      itineraryIds={new Set<string>()}
      onToggleItinerary={noop}
      onOpenDetail={noop}
      {...overrides}
    />
  );

describe('mobile browse console', () => {
  it('starts on Map so the pins are the first thing a phone shows', async () => {
    await act(async () => {
      renderAtlas();
    });
    const mapTab = screen.getByRole('button', { name: /^Map/ });
    expect(mapTab.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: /^List/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Saved/ })).toBeTruthy();
  });

  it('switches to a grouped list that never dumps every stop at once', async () => {
    await act(async () => {
      renderAtlas();
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^List/ }));
    });

    // Grouping headers exist.
    expect(screen.getByText('Lagoons & beaches')).toBeTruthy();

    // Only a page of stops renders, not the whole catalog.
    const rendered = Array.from(document.querySelectorAll('article')).length;
    expect(rendered).toBeGreaterThan(0);
    expect(rendered).toBeLessThanOrEqual(3);
  });

  it('caps the curated page and reports progress', async () => {
    await act(async () => {
      renderAtlas();
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^List/ }));
    });
    expect(screen.getAllByText(/Showing 3 of/).length).toBeGreaterThan(0);
  });

  it('shows an empty saved state with guidance rather than a blank panel', async () => {
    await act(async () => {
      renderAtlas();
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^Saved/ }));
    });
    expect(screen.getByText('No saved stops yet')).toBeTruthy();
  });

  it('lists only saved spots once the trip has stops', async () => {
    const saved = new Set([PALAWAN_SPOTS[1].id]);
    await act(async () => {
      renderAtlas({ itineraryIds: saved });
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^Saved/ }));
    });
    expect(screen.queryByText('No saved stops yet')).toBeNull();
    expect(screen.getByText(PALAWAN_SPOTS[1].name)).toBeTruthy();
  });
});
