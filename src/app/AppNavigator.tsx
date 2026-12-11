import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme,
} from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo } from 'react';

import { LoadingIndicator } from '../components/LoadingIndicator';
import { restoreSession } from '../features/auth/authSlice';
import { hydrateFavourites } from '../features/favourites/favouritesSlice';
import { hydrateTheme } from '../features/settings/themeSlice';
import { hydrateOfflineState, setNetworkStatus } from '../features/sports/offlineSlice';
import { subscribeToNetworkStatus } from '../services/network';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { useTheme } from '../theme/ThemeProvider';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';

/**
 * Root application navigator.
 * Hydrates theme preference, SecureStore session, AsyncStorage caches/favourites,
 * and NetInfo connectivity before rendering the navigation tree.
 */
export function AppNavigator() {
  const dispatch = useAppDispatch();
  const { theme, isDark } = useTheme();
  const { isAuthenticated, isRestoringSession } = useAppSelector((state) => state.auth);
  const isFavouritesHydrated = useAppSelector((state) => state.favourites.isHydrated);
  const isCacheHydrated = useAppSelector((state) => state.offline.isCacheHydrated);
  const isThemeHydrated = useAppSelector((state) => state.theme.isHydrated);

  useEffect(() => {
    void dispatch(hydrateTheme());
    void dispatch(restoreSession());
    void dispatch(hydrateFavourites());
    void dispatch(hydrateOfflineState());

    const unsubscribe = subscribeToNetworkStatus((status) => {
      dispatch(setNetworkStatus(status));
    });

    return unsubscribe;
  }, [dispatch]);

  const navigationTheme = useMemo<Theme>(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.accent,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.text,
        border: theme.colors.border,
        notification: theme.colors.accent,
      },
    };
  }, [isDark, theme]);

  if (isRestoringSession || !isFavouritesHydrated || !isCacheHydrated || !isThemeHydrated) {
    return (
      <>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <LoadingIndicator fullScreen message="Preparing PLAYZONE..." />
      </>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <NavigationContainer theme={navigationTheme}>
        {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
      </NavigationContainer>
    </>
  );
}
