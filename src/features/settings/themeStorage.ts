import { getStorageItem, setStorageItem } from '../../services/storage';
import type { ThemeMode } from '../../theme/themeTypes';

const THEME_STORAGE_KEY = 'playzone_theme_mode_v1';

/**
 * Loads the persisted theme preference from AsyncStorage (defaults to 'dark').
 * Theme preference is non-sensitive UI state and is never stored in SecureStore.
 */
export async function loadPersistedTheme(): Promise<ThemeMode> {
  const saved = await getStorageItem<string>(THEME_STORAGE_KEY);
  return saved === 'light' || saved === 'dark' ? saved : 'dark';
}

export async function savePersistedTheme(mode: ThemeMode): Promise<void> {
  await setStorageItem<ThemeMode>(THEME_STORAGE_KEY, mode);
}
