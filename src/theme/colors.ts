import type { ThemePalette } from './themeTypes';

/**
 * Centralized PLAYZONE color palettes.
 * Both dark and light themes share the signature maroon accent (#800020)
 * and crisp high-contrast neutral tones.
 */

export const darkColors: ThemePalette = {
  background: '#0B0B0D',
  surface: '#18181B',
  elevatedSurface: '#202024',
  text: '#FFFFFF',
  textSecondary: '#A1A1AA',
  accent: '#800020',
  accentPressed: '#650019',
  accentMuted: 'rgba(128, 0, 32, 0.22)',
  border: '#27272A',
  error: '#F87171',
  errorSurface: 'rgba(248, 113, 113, 0.14)',
  onAccent: '#FFFFFF',
};

export const lightColors: ThemePalette = {
  background: '#FFFFFF',
  surface: '#F4F4F5',
  elevatedSurface: '#FAFAFA',
  text: '#18181B',
  textSecondary: '#71717A',
  accent: '#800020',
  accentPressed: '#650019',
  accentMuted: 'rgba(128, 0, 32, 0.10)',
  border: '#E4E4E7',
  error: '#DC2626',
  errorSurface: 'rgba(220, 38, 38, 0.10)',
  onAccent: '#FFFFFF',
};

/** Fallback default palette (dark mode). UI components consume `useTheme()` dynamically. */
export const colors: ThemePalette = darkColors;
