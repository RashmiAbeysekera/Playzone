import { darkColors, lightColors } from './colors';
import { layout, radii, spacing } from './spacing';
import type { AppTheme, ThemeMode } from './themeTypes';
import { typography } from './typography';

export const darkTheme: AppTheme = {
  mode: 'dark',
  isDark: true,
  colors: darkColors,
  spacing,
  radii,
  layout,
  typography,
};

export const lightTheme: AppTheme = {
  mode: 'light',
  isDark: false,
  colors: lightColors,
  spacing,
  radii,
  layout,
  typography,
};

export function getTheme(mode: ThemeMode): AppTheme {
  return mode === 'light' ? lightTheme : darkTheme;
}
