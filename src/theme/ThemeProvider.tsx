import React, { createContext, useContext, useMemo, type ReactNode } from 'react';

import { useAppSelector } from '../store/hooks';
import { darkTheme, getTheme } from './theme';
import type { AppTheme, ThemeMode } from './themeTypes';

interface ThemeContextValue {
  theme: AppTheme;
  mode: ThemeMode;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: darkTheme,
  mode: 'dark',
  isDark: true,
});

/**
 * Provides the active Redux-backed theme (`darkTheme` or `lightTheme`) to all
 * screens and components without duplicating theme state locally.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const mode = useAppSelector((state) => state.theme.mode);

  const value = useMemo<ThemeContextValue>(() => {
    const theme = getTheme(mode);
    return {
      theme,
      mode,
      isDark: theme.isDark,
    };
  }, [mode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * Returns the active PLAYZONE theme tokens and mode flags.
 */
export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
