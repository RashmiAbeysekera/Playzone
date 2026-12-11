import { DarkTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import React, { useEffect } from 'react';

import { LoadingIndicator } from '../components/LoadingIndicator';
import { restoreSession } from '../features/auth/authSlice';
import { hydrateFavourites } from '../features/favourites/favouritesSlice';
import { hydrateOfflineState, setNetworkStatus } from '../features/sports/offlineSlice';
import { subscribeToNetworkStatus } from '../services/network';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { colors } from '../theme/colors';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';

const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    notification: colors.accent,
  },
};

/**
 * Root application navigator.
 * Hydrates SecureStore session, AsyncStorage caches/favourites, and subscribes
 * centrally to NetInfo before switching between AuthNavigator and MainNavigator.
 */
export function AppNavigator() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, isRestoringSession } = useAppSelector((state) => state.auth);
  const isFavouritesHydrated = useAppSelector((state) => state.favourites.isHydrated);
  const isCacheHydrated = useAppSelector((state) => state.offline.isCacheHydrated);

  useEffect(() => {
    void dispatch(restoreSession());
    void dispatch(hydrateFavourites());
    void dispatch(hydrateOfflineState());

    const unsubscribe = subscribeToNetworkStatus((status) => {
      dispatch(setNetworkStatus(status));
    });

    return unsubscribe;
  }, [dispatch]);

  if (isRestoringSession || !isFavouritesHydrated || !isCacheHydrated) {
    return <LoadingIndicator fullScreen message="Preparing PLAYZONE..." />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
