import React from 'react';
import {
  Anchor,
  BedDouble,
  Camera,
  Clock,
  Compass,
  Droplets,
  Home,
  Mountain,
  Palmtree,
  Shield,
  Sparkles,
  Sun,
  Trees,
  Utensils,
  Waves,
  Wifi,
} from 'lucide-react';
import { SpotCategory } from '../types/palawan';

export type CategoryIconComponent = React.ComponentType<{
  size?: number;
  strokeWidth?: number;
  className?: string;
}>;

export const CATEGORY_ICON: Record<SpotCategory, CategoryIconComponent> = {
  lagoon: Waves,
  beach: Palmtree,
  resort: BedDouble,
  'eco-lodge': Trees,
};

export const CATEGORY_META: Record<
  SpotCategory,
  { label: string; shortLabel: string; color: string; ring: string }
> = {
  lagoon: {
    label: 'Lagoons',
    shortLabel: 'Lagoons',
    color: '#0E7490',
    ring: 'rgba(14, 116, 144, 0.45)',
  },
  beach: {
    label: 'Beaches',
    shortLabel: 'Beaches',
    color: '#0284C7',
    ring: 'rgba(2, 132, 199, 0.45)',
  },
  resort: {
    label: 'Resorts',
    shortLabel: 'Resorts',
    color: '#EA580C',
    ring: 'rgba(234, 88, 12, 0.45)',
  },
  'eco-lodge': {
    label: 'Eco-Lodges',
    shortLabel: 'Lodges',
    color: '#D97706',
    ring: 'rgba(217, 119, 6, 0.45)',
  },
};

const FEATURE_RULES: [RegExp, CategoryIconComponent][] = [
  [/wifi|wi-fi|internet|starlink/i, Wifi],
  [/boat|kayak|ferry|dock|transfer|port|pier|outrigger|tour/i, Anchor],
  [/swim|snorkel|dive|reef|turtle|lagoon|water|bay|cove|surf/i, Waves],
  [/beach|sand|sunset|sun|coast|shore|tropical/i, Sun],
  [/food|dining|restaurant|bar|breakfast|meal|cafe|grill/i, Utensils],
  [/room|villa|suite|cottage|bed|pool|spa|stay|resort/i, BedDouble],
  [/lodge|eco|jungle|forest|tree|garden|nature/i, Trees],
  [/cliff|limestone|karst|cave|hill|view|hike|climb|jump/i, Mountain],
  [/sanctuary|park|permit|unesco|protected|safety|fee|guide/i, Shield],
  [/photo|scenic|sunrise|crystal|clear|emerald/i, Camera],
  [/drink|fresh|shower|spring/i, Droplets],
  [/hour|morning|early|tide|time/i, Clock],
  [/private|island|beachfront|villa/i, Home],
  [/hidden|gem|local|favorite|favourite/i, Sparkles],
];

/** Picks a meaningful Lucide icon for an amenity/highlight instead of generic checkmarks. */
export const FeatureIcon: React.FC<{
  label: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}> = ({ label, size = 14, strokeWidth = 1.75, className }) => {
  const matched = FEATURE_RULES.find(([re]) => re.test(label));
  const Icon = matched ? matched[1] : Compass;
  return <Icon size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
};
