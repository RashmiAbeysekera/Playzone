import { DarkTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import React, { useEffect } from 'react';

import { LoadingIndicator } from '../components/LoadingIndicator';
import { restoreSession } from '../features/auth/authSlice';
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
 * Restores any persisted SecureStore session on startup and switches conditionally
 * between the unauthenticated AuthNavigator and authenticated MainNavigator.
 */
export function AppNavigator() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, isRestoringSession } = useAppSelector((state) => state.auth);

  useEffect(() => {
    void dispatch(restoreSession());
  }, [dispatch]);

  if (isRestoringSession) {
    return <LoadingIndicator fullScreen message="Restoring your session..." />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
