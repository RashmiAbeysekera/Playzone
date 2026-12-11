import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { AppNavigator } from './src/app/AppNavigator';
import { store } from './src/store/store';
import { ThemeProvider } from './src/theme/ThemeProvider';

/**
 * PLAYZONE application root.
 * Provides Redux state, centralized theme context, and safe-area insets.
 */
export default function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <SafeAreaProvider>
          <AppNavigator />
        </SafeAreaProvider>
      </ThemeProvider>
    </Provider>
  );
}
