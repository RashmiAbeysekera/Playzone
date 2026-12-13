import { configureStore } from '@reduxjs/toolkit';

import { mockAsyncStorageMap, mockSecureStoreMap } from '../../../../jest.setup';
import { store as appStore } from '../../../store/store';
import { darkTheme, getTheme, lightTheme } from '../../../theme/theme';
import { logoutUser } from '../../auth/authSlice';
import themeReducer, {
  hydrateTheme,
  setThemeMode,
  toggleThemeMode,
} from '../themeSlice';

describe('themeSlice persistence & centralized palettes', () => {
  it('provides the exact PLAYZONE dark and light palettes', () => {
    expect(darkTheme.colors.background).toBe('#0B0B0D');
    expect(darkTheme.colors.surface).toBe('#18181B');
    expect(darkTheme.colors.elevatedSurface).toBe('#202024');
    expect(darkTheme.colors.text).toBe('#FFFFFF');
    expect(darkTheme.colors.accent).toBe('#800020');

    expect(lightTheme.colors.background).toBe('#FFFFFF');
    expect(lightTheme.colors.surface).toBe('#F4F4F5');
    expect(lightTheme.colors.text).toBe('#18181B');
    expect(lightTheme.colors.accent).toBe('#800020');
    expect(getTheme('light').isDark).toBe(false);
  });

  it('persists selected theme in AsyncStorage, restores it on restart, and preserves it after logout', async () => {
    appStore.dispatch(setThemeMode('dark'));
    appStore.dispatch(toggleThemeMode());
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(appStore.getState().theme.mode).toBe('light');
    expect(mockAsyncStorageMap.get('playzone_theme_mode_v1')).toBe(JSON.stringify('light'));
    expect(mockSecureStoreMap.has('playzone_theme_mode_v1')).toBe(false);

    await appStore.dispatch(logoutUser());
    expect(appStore.getState().theme.mode).toBe('light');

    const restartedStore = configureStore({
      reducer: {
        theme: themeReducer,
      },
    });

    await restartedStore.dispatch(hydrateTheme());
    expect(restartedStore.getState().theme.isHydrated).toBe(true);
    expect(restartedStore.getState().theme.mode).toBe('light');
  });
});
