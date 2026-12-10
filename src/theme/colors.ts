/**
 * Centralized PLAYZONE color palette tokens.
 *
 * Dark theme is the default for Day 1. Light theme tokens are defined here
 * as the foundation for persistent theme switching in Day 4.
 * Components must reference these tokens instead of hardcoding hex values.
 */

export interface ThemePalette {
  background: string;
  surface: string;
  surfaceElevated: string;
  text: string;
  textSecondary: string;
  accent: string;
  accentPressed: string;
  accentMuted: string;
  border: string;
  error: string;
  errorSurface: string;
  success: string;
  successSurface: string;
  onAccent: string;
}

export const darkColors: ThemePalette = {
  background: '#0B0B0D',
  surface: '#18181B',
  surfaceElevated: '#202024',
  text: '#FFFFFF',
  textSecondary: '#A1A1AA',
  accent: '#800020',
  accentPressed: '#640019',
  accentMuted: 'rgba(128, 0, 32, 0.2)',
  border: '#27272A',
  error: '#F87171',
  errorSurface: 'rgba(248, 113, 113, 0.14)',
  success: '#4ADE80',
  successSurface: 'rgba(74, 222, 128, 0.14)',
  onAccent: '#FFFFFF',
};

export const lightColors: ThemePalette = {
  background: '#FFFFFF',
  surface: '#F4F4F5',
  surfaceElevated: '#E4E4E7',
  text: '#18181B',
  textSecondary: '#71717A',
  accent: '#800020',
  accentPressed: '#640019',
  accentMuted: 'rgba(128, 0, 32, 0.12)',
  border: '#E4E4E7',
  error: '#DC2626',
  errorSurface: 'rgba(220, 38, 38, 0.1)',
  success: '#16A34A',
  successSurface: 'rgba(22, 163, 74, 0.1)',
  onAccent: '#FFFFFF',
};

/** Default active palette for Day 1 (dark mode). */
export const colors: ThemePalette = darkColors;
