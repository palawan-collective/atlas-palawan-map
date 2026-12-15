import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_FOOTER_CONTENT } from '../../data/islandEditorialData';
import { PALAWAN_HUBS } from '../../data/palawanData';
import { FooterContent } from '../../types/palawan';
import { SiteFooter } from '../SiteFooter';

afterEach(() => cleanup());

/** Anything in the pictographic/emoji range fails the "no emojis" rule. */
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/u;

const renderFooter = (footer: FooterContent = DEFAULT_FOOTER_CONTENT) => {
  const onSelectHub = vi.fn();
  const onOpenAdmin = vi.fn();
  const onOpenExport = vi.fn();
  render(
    <SiteFooter
      footer={footer}
      spotCount={25}
      itineraryCount={2}
      onOpenAdmin={onOpenAdmin}
      onOpenExport={onOpenExport}
      onSelectHub={onSelectHub}
    />
  );
  return { onSelectHub, onOpenAdmin, onOpenExport };
};

describe('SiteFooter', () => {
  it('ships the full legal copy, contact details and copyright by default', async () => {
    await act(async () => {
      renderFooter();
    });
    const footer = screen.getByRole('contentinfo');

    // The disclaimer is the legal shield — it must be visible, not hidden.
    expect(footer.textContent).toContain('not affiliated with');
    expect(footer.textContent).toContain('do not process payments');
    expect(footer.textContent).toContain('OpenStreetMap contributors');
    expect(footer.textContent).toContain('All rights reserved');

    // Contact: clickable email + the full mailing address.
    const mail = screen.getByRole('link', { name: /agent@merqato\.digital/i });
    expect(mail.getAttribute('href')).toBe('mailto:agent@merqato.digital');
    expect(footer.textContent).toContain('South National Highway');
    expect(footer.textContent).toContain('Palawan Island 5300');

    // Both utility actions survive from the old footer.
    expect(screen.getByRole('button', { name: /Open Back Office \(25\)/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Open Offline Itinerary Export \(2\)/ })).toBeTruthy();

    expect(EMOJI.test(footer.textContent ?? '')).toBe(false);
  });

  it('publishes socials only once a URL exists, with the website live by default', async () => {
    await act(async () => {
      renderFooter();
    });
    // Default: website has a URL, the four profile slots are empty → hidden.
    const website = screen.getByRole('link', { name: /MerQato Digital/i });
    expect(website.getAttribute('href')).toBe('https://merqato.digital');
    expect(screen.queryByRole('link', { name: 'Instagram' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'TikTok' })).toBeNull();
  });

  it('renders Lucide social glyphs and the TikTok monochrome mark when filled in', async () => {
    const filled: FooterContent = {
      ...DEFAULT_FOOTER_CONTENT,
      socials: [
        { id: 'instagram', label: 'Instagram', url: 'https://instagram.com/merqatodigital' },
        { id: 'tiktok', label: 'TikTok', url: 'https://tiktok.com/@merqatodigital' },
        { id: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com/company/merqato' },
      ],
    };
    await act(async () => {
      renderFooter(filled);
    });

    const instagram = screen.getByRole('link', { name: 'Instagram' });
    expect(instagram.getAttribute('href')).toBe('https://instagram.com/merqatodigital');
    expect(instagram.querySelector('svg.lucide-instagram')).toBeTruthy();

    // TikTok ships as the Simple-Icons path, not a Lucide glyph.
    const tiktok = screen.getByRole('link', { name: 'TikTok' });
    const path = tiktok.querySelector('svg path');
    expect(path?.getAttribute('d')?.startsWith('M12.525.02')).toBe(true);

    // Icons carry the shared 18px / 1.75 stroke contract (Lucide ones).
    instagram.querySelectorAll('svg').forEach((svg) => {
      expect(svg.getAttribute('width')).toBe('18');
      expect(svg.getAttribute('stroke-width')).toBe('1.75');
    });
  });

  it('jumps to the hero when an explore hub is picked', async () => {
    let onSelectHub!: ReturnType<typeof vi.fn>;
    await act(async () => {
      onSelectHub = renderFooter().onSelectHub;
    });
    const elNido = screen.getByRole('button', { name: 'El Nido' });
    await act(async () => {
      fireEvent.click(elNido);
    });
    const target = PALAWAN_HUBS.find((hub) => hub.name === 'El Nido')?.id;
    expect(target).toBe('el-nido');
    expect(onSelectHub).toHaveBeenCalledWith('el-nido');
  });
});
