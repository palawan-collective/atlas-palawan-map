import {
  DEFAULT_EDITORIAL_CONFIG,
  DEFAULT_FOOTER_CONTENT,
  DEFAULT_ISLAND_PULSE,
  DEFAULT_ISLAND_STORIES,
} from '../data/islandEditorialData';
import {
  EditorialConfig,
  FooterContent,
  IslandPulseItem,
  IslandStory,
} from '../types/palawan';
import {
  sanitizeEditorialConfig,
  sanitizeFooterContent,
  sanitizePulseList,
  sanitizeStoryList,
} from './validate';

const STORIES_KEY = 'palawan_escape_stories_v1';
const PULSE_KEY = 'palawan_escape_pulse_v1';
const EDITORIAL_CONFIG_KEY = 'palawan_escape_editorial_config_v1';
const FOOTER_KEY = 'palawan_escape_footer_v1';

const readRawJson = (key: string): unknown => {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
};

const writeRawJson = (key: string, value: unknown): boolean => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

export function loadIslandStories(): IslandStory[] {
  const parsed = sanitizeStoryList(readRawJson(STORIES_KEY));
  return parsed ?? DEFAULT_ISLAND_STORIES;
}

export function saveIslandStories(stories: IslandStory[]): boolean {
  return writeRawJson(STORIES_KEY, stories);
}

export function loadIslandPulse(): IslandPulseItem[] {
  const parsed = sanitizePulseList(readRawJson(PULSE_KEY));
  return parsed ?? DEFAULT_ISLAND_PULSE;
}

export function saveIslandPulse(items: IslandPulseItem[]): boolean {
  return writeRawJson(PULSE_KEY, items);
}

export function loadEditorialConfig(): EditorialConfig {
  const parsed = sanitizeEditorialConfig(readRawJson(EDITORIAL_CONFIG_KEY));
  return parsed ?? DEFAULT_EDITORIAL_CONFIG;
}

export function saveEditorialConfig(config: EditorialConfig): boolean {
  return writeRawJson(EDITORIAL_CONFIG_KEY, config);
}

export function loadFooterContent(): FooterContent {
  const parsed = sanitizeFooterContent(readRawJson(FOOTER_KEY));
  return parsed ?? DEFAULT_FOOTER_CONTENT;
}

export function saveFooterContent(content: FooterContent): boolean {
  return writeRawJson(FOOTER_KEY, content);
}

export function resetEditorialDefaults(): {
  stories: IslandStory[];
  pulse: IslandPulseItem[];
  config: EditorialConfig;
  footer: FooterContent;
} {
  saveIslandStories(DEFAULT_ISLAND_STORIES);
  saveIslandPulse(DEFAULT_ISLAND_PULSE);
  saveEditorialConfig(DEFAULT_EDITORIAL_CONFIG);
  saveFooterContent(DEFAULT_FOOTER_CONTENT);
  return {
    stories: DEFAULT_ISLAND_STORIES,
    pulse: DEFAULT_ISLAND_PULSE,
    config: DEFAULT_EDITORIAL_CONFIG,
    footer: DEFAULT_FOOTER_CONTENT,
  };
}
