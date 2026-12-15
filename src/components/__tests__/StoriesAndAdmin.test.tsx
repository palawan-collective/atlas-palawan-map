import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_EDITORIAL_CONFIG,
  DEFAULT_ISLAND_PULSE,
  DEFAULT_ISLAND_STORIES,
} from '../../data/islandEditorialData';
import { PALAWAN_SPOTS } from '../../data/palawanData';
import { AdminBackOfficeModal } from '../AdminBackOfficeModal';
import { StoriesAndPulseSection } from '../StoriesAndPulseSection';

const noop = () => {};

afterEach(() => cleanup());

describe('StoriesAndPulseSection', () => {
  it('renders live island bulletins and curated stories and opens the reader modal', async () => {
    const onFocusSpot = vi.fn();
    const onOpenDetail = vi.fn();

    await act(async () => {
      render(
        <StoriesAndPulseSection
          stories={DEFAULT_ISLAND_STORIES}
          pulseItems={DEFAULT_ISLAND_PULSE}
          spots={PALAWAN_SPOTS}
          selectedHub="all"
          onFocusSpot={onFocusSpot}
          onOpenDetail={onOpenDetail}
        />
      );
    });

    expect(screen.getByText('Happening Right Now')).toBeTruthy();
    expect(screen.getByText(DEFAULT_ISLAND_PULSE[0].title)).toBeTruthy();

    const firstStory = DEFAULT_ISLAND_STORIES[0];
    expect(screen.getByText(firstStory.title)).toBeTruthy();

    // Clicking the story opens the editorial reader modal with an h2 heading (preserving single h1 on page).
    await act(async () => {
      fireEvent.click(screen.getByText(firstStory.title));
    });

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeTruthy();
    expect(dialog.querySelector('h2')?.textContent).toContain(firstStory.title);

    // Linked directory stop CTA inside the reader opens spot detail.
    const detailsButtons = screen.getAllByRole('button', { name: 'Details' });
    await act(async () => {
      fireEvent.click(detailsButtons[0]);
    });
    expect(onOpenDetail).toHaveBeenCalledTimes(1);
  });
});

describe('AdminBackOfficeModal 5-workspace CMS', () => {
  it('switches across Directory, Featured & Hero, Island Stories, Happening Now, and Footer & Legal tabs', async () => {
    const onSaveEditorialConfig = vi.fn();
    const onSaveFooterContent = vi.fn();

    await act(async () => {
      render(
        <AdminBackOfficeModal
          open
          spots={PALAWAN_SPOTS}
          initialEditSpotId={null}
          onClose={noop}
          onSaveSpot={noop}
          onDeleteSpot={noop}
          onResetDefaults={noop}
          stories={DEFAULT_ISLAND_STORIES}
          onSaveStory={noop}
          onDeleteStory={noop}
          pulseItems={DEFAULT_ISLAND_PULSE}
          onSavePulse={noop}
          onDeletePulse={noop}
          editorialConfig={DEFAULT_EDITORIAL_CONFIG}
          onSaveEditorialConfig={onSaveEditorialConfig}
          onSaveFooterContent={onSaveFooterContent}
        />
      );
    });

    // Directory workspace starts active
    expect(screen.getByText(/Select a location to edit or add a new stop/i)).toBeTruthy();

    // Switch to Featured & Hero
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Featured & Hero/i }));
    });
    expect(screen.getByText(/Homepage Hero Dispatch & Season Banner/i)).toBeTruthy();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Save Hero Banner/i }));
    });
    expect(onSaveEditorialConfig).toHaveBeenCalledTimes(1);

    // Switch to Island Stories
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Island Stories/i }));
    });
    expect(screen.getByText(/Publish stories & business spotlights/i)).toBeTruthy();

    // Switch to Happening Now
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Happening Now/i }));
    });
    expect(screen.getByText(/What's happening on the island right now/i)).toBeTruthy();

    // Switch to Footer & Legal and save the copy through the real workspace
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Footer & Legal/i }));
    });
    expect(screen.getByText(/Footer, Social & Legal Copy/i)).toBeTruthy();
    expect(screen.getByText(/Travel Disclaimer/i)).toBeTruthy();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Save Footer/i }));
    });
    expect(onSaveFooterContent).toHaveBeenCalledTimes(1);
    const saved = onSaveFooterContent.mock.calls[0][0];
    expect(saved.disclaimer).toContain('not affiliated with');
    expect(saved.copyright).toContain('All rights reserved');
    expect(saved.email).toBe('agent@merqato.digital');
    expect(Array.isArray(saved.socials)).toBe(true);
  });
});
