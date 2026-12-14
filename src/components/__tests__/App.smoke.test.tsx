import { act, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { PALAWAN_SPOTS } from '../../data/palawanData';
import { ErrorBoundary } from '../ErrorBoundary';
import { ItineraryDrawer } from '../ItineraryDrawer';

const settings = {
  startDate: '2027-02-14',
  endDate: '2027-02-20',
  adults: 2,
  children: 0,
  rooms: 1,
  currency: 'USD' as const,
};

// The real map needs WebGL, which jsdom does not provide.
vi.mock('../PalawanMap', () => ({
  PalawanMap: () => <div data-testid="map-stub" />,
}));

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('App smoke render', () => {
  it('renders without throwing and shows catalog content', async () => {
    await act(async () => {
      render(<App />);
    });

    // Exactly one h1 in the live app; the print view uses a <p> for its title.
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByText(/Escape to/i)).toBeTruthy();
    expect(screen.getAllByText(PALAWAN_SPOTS[0].name).length).toBeGreaterThan(0);
  });
});

describe('ErrorBoundary', () => {
  it('contains a child failure instead of blanking the page', async () => {
    const Boom = () => {
      throw new Error('simulated failure');
    };
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await act(async () => {
      render(
        <ErrorBoundary label="the test widget">
          <Boom />
        </ErrorBoundary>
      );
    });

    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.getByText(/Something went wrong in the test widget/)).toBeTruthy();
    spy.mockRestore();
  });
});

describe('ItineraryDrawer', () => {
  it('closes on Escape and locks background scroll while open', async () => {
    const onClose = vi.fn();
    await act(async () => {
      render(
        <ItineraryDrawer
          open
          onClose={onClose}
          items={[{ spotId: PALAWAN_SPOTS[0].id, day: 1, notes: 'note' }]}
          spots={PALAWAN_SPOTS}
          tripSettings={settings}
          onUpdateDay={() => {}}
          onUpdateNotes={() => {}}
          onRemoveSpot={() => {}}
          onLoadRecommended={() => {}}
          onClearAll={() => {}}
        />
      );
    });

    expect(document.body.style.overflow).toBe('hidden');
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(PALAWAN_SPOTS[0].name)).toBeTruthy();

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).toHaveBeenCalledOnce();
  });
});
