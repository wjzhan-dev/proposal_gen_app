import type { SectionSlug } from './types';

// ============================================================
// Apple-Style Minimalistic Design Tokens
// ============================================================

export const COLORS = {
  background: '#FFFFFF',
  surface: '#F5F5F7',
  textPrimary: '#1D1D1F',
  textSecondary: '#6E6E73',
  textTertiary: '#AEAEB2',
  accent: '#0071E3',
  divider: '#D2D2D7',
  success: '#34C759',
} as const;

export const FONTS = {
  heading:
    '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif',
  body: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif',
  mono: '"SF Mono", SFMono-Regular, ui-monospace, "DejaVu Sans Mono", monospace',
} as const;

// ============================================================
// Proposal Section Definitions
// ============================================================

export interface SectionDefinition {
  slug: SectionSlug;
  label: string;
  description: string;
}

export const SECTION_DEFINITIONS: SectionDefinition[] = [
  { slug: 'cover', label: 'Cover', description: 'Hero title page' },
  { slug: 'intro', label: 'Introduction', description: 'Preface / executive summary' },
  { slug: 'team', label: 'Our Team', description: 'Company leadership & key people' },
  { slug: 'overview', label: 'Event Overview', description: 'Purpose, type & key stats' },
  { slug: 'details', label: 'Key Details', description: 'Date, venue, dress code, etc.' },
  { slug: 'schedule', label: 'Schedule', description: 'Event timeline & flow' },
  { slug: 'activities', label: 'Activities', description: 'Fun & engaging activities' },
  { slug: 'awards', label: 'Awards', description: 'Recognition & awards' },
  { slug: 'menu', label: 'Food & Beverage', description: 'Catering & menu options' },
  { slug: 'budget', label: 'Budget', description: 'Cost breakdown' },
  { slug: 'closing', label: 'Thank You', description: 'Closing & contact info' },
];

// ============================================================
// Tailwind-compatible tokens (used in tailwind.config.ts extend)
// ============================================================

export const TAILWIND_COLORS = {
  'apple-bg': COLORS.background,
  'apple-surface': COLORS.surface,
  'apple-text-primary': COLORS.textPrimary,
  'apple-text-secondary': COLORS.textSecondary,
  'apple-text-tertiary': COLORS.textTertiary,
  'apple-accent': COLORS.accent,
  'apple-divider': COLORS.divider,
  'apple-success': COLORS.success,
};

export const TAILWIND_FONT_FAMILY = {
  heading: FONTS.heading,
  body: FONTS.body,
  mono: FONTS.mono,
};
