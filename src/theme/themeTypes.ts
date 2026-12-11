import type { TextStyle } from 'react-native';

export type ThemeMode = 'dark' | 'light';

export interface ThemePalette {
  background: string;
  surface: string;
  elevatedSurface: string;
  text: string;
  textSecondary: string;
  accent: string;
  accentPressed: string;
  accentMuted: string;
  border: string;
  error: string;
  errorSurface: string;
  onAccent: string;
}

export interface AppTheme {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemePalette;
  spacing: {
    readonly xs: number;
    readonly sm: number;
    readonly md: number;
    readonly base: number;
    readonly lg: number;
    readonly xl: number;
    readonly xxl: number;
    readonly xxxl: number;
  };
  radii: {
    readonly sm: number;
    readonly md: number;
    readonly lg: number;
    readonly pill: number;
  };
  layout: {
    readonly minTouchTarget: number;
    readonly screenPaddingHorizontal: number;
    readonly maxFormWidth: number;
  };
  typography: Record<
    'display' | 'heading' | 'subheading' | 'body' | 'bodySmall' | 'label' | 'caption' | 'button',
    TextStyle
  >;
}
