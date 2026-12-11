import { createAsyncThunk, createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { RootState } from '../../store/store';
import type { Team } from '../sports/sportsTypes';
import { loadPersistedFavourites, type PersistedFavourites } from './favouritesStorage';

export interface FavouritesState {
  ids: string[];
  entities: Record<string, Team>;
  isHydrated: boolean;
}

const initialState: FavouritesState = {
  ids: [],
  entities: {},
  isHydrated: false,
};

/**
 * Restores persisted favourite teams from AsyncStorage on app startup.
 */
export const hydrateFavourites = createAsyncThunk<PersistedFavourites>(
  'favourites/hydrate',
  async () => loadPersistedFavourites()
);

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    toggleFavouriteTeam(state, action: PayloadAction<Team>) {
      const team = action.payload;
      if (!team?.id) {
        return;
      }

      if (state.entities[team.id]) {
        state.ids = state.ids.filter((id) => id !== team.id);
        delete state.entities[team.id];
      } else {
        state.ids.unshift(team.id);
        state.entities[team.id] = team;
      }
    },

    removeFavouriteTeam(state, action: PayloadAction<string>) {
      const teamId = action.payload;
      if (!state.entities[teamId]) {
        return;
      }
      state.ids = state.ids.filter((id) => id !== teamId);
      delete state.entities[teamId];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateFavourites.fulfilled, (state, action) => {
        // Merge safely so any interactions prior to hydration completion are preserved.
        const mergedIds = [...state.ids];
        for (const id of action.payload.ids) {
          if (!mergedIds.includes(id)) {
            mergedIds.push(id);
          }
        }
        state.entities = { ...action.payload.entities, ...state.entities };
        state.ids = mergedIds.filter((id) => Boolean(state.entities[id]));
        state.isHydrated = true;
      })
      .addCase(hydrateFavourites.rejected, (state) => {
        state.isHydrated = true;
      });
  },
});

export const { toggleFavouriteTeam, removeFavouriteTeam } = favouritesSlice.actions;

export const selectFavouriteIds = (state: RootState): string[] => state.favourites.ids;
export const selectFavouriteEntities = (state: RootState): Record<string, Team> =>
  state.favourites.entities;

export const selectFavouriteTeams = createSelector(
  [selectFavouriteIds, selectFavouriteEntities],
  (ids, entities): Team[] =>
    ids.map((id) => entities[id]).filter((team): team is Team => Boolean(team))
);

export const selectIsTeamFavourite = (state: RootState, teamId: string): boolean =>
  Boolean(state.favourites.entities[teamId]);

export default favouritesSlice.reducer;
