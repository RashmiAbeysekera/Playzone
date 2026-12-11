import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { ThemeMode } from '../../theme/themeTypes';
import { loadPersistedTheme } from './themeStorage';

export interface ThemeState {
  mode: ThemeMode;
  isHydrated: boolean;
}

const initialState: ThemeState = {
  mode: 'dark',
  isHydrated: false,
};

/**
 * Hydrates the saved theme mode from AsyncStorage on startup.
 */
export const hydrateTheme = createAsyncThunk<ThemeMode>(
  'theme/hydrate',
  async () => loadPersistedTheme()
);

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
    },
    toggleThemeMode(state) {
      state.mode = state.mode === 'dark' ? 'light' : 'dark';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateTheme.fulfilled, (state, action) => {
        state.mode = action.payload;
        state.isHydrated = true;
      })
      .addCase(hydrateTheme.rejected, (state) => {
        state.isHydrated = true;
      });
  },
});

export const { setThemeMode, toggleThemeMode } = themeSlice.actions;
export default themeSlice.reducer;
