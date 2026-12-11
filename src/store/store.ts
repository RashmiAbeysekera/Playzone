import { configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';

import authReducer from '../features/auth/authSlice';
import favouritesReducer, {
  removeFavouriteTeam,
  toggleFavouriteTeam,
} from '../features/favourites/favouritesSlice';
import { savePersistedFavourites } from '../features/favourites/favouritesStorage';
import themeReducer, {
  setThemeMode,
  toggleThemeMode,
} from '../features/settings/themeSlice';
import { savePersistedTheme } from '../features/settings/themeStorage';
import offlineReducer from '../features/sports/offlineSlice';
import { sportsApi } from '../features/sports/sportsApi';
import {
  saveCachedLeagues,
  saveCachedTeamDetails,
  saveCachedTeamPlayers,
  saveCachedTeamsForLeague,
} from '../features/sports/sportsCache';

/**
 * Listener middleware keeps AsyncStorage persistence centralized and decoupled from UI screens.
 * Authentication tokens are excluded and handled solely by Expo SecureStore.
 */
const persistenceMiddleware = createListenerMiddleware();

persistenceMiddleware.startListening({
  matcher: isAnyOf(toggleFavouriteTeam, removeFavouriteTeam),
  effect: async (_action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    await savePersistedFavourites({
      ids: state.favourites.ids,
      entities: state.favourites.entities,
    });
  },
});

persistenceMiddleware.startListening({
  matcher: sportsApi.endpoints.getLeagues.matchFulfilled,
  effect: async (action) => {
    if (action.payload.length > 0) {
      await saveCachedLeagues(action.payload, Date.now());
    }
  },
});

persistenceMiddleware.startListening({
  matcher: sportsApi.endpoints.getTeamsByLeague.matchFulfilled,
  effect: async (action, listenerApi) => {
    const leagueId = action.meta.arg.originalArgs;
    const teams = action.payload;
    if (!leagueId || teams.length === 0) {
      return;
    }

    const state = listenerApi.getState() as RootState;
    const leagueName =
      state.offline.cachedLeagues.find((item) => item.id === leagueId)?.name ??
      teams[0]?.league ??
      'Featured League';

    await saveCachedTeamsForLeague(leagueId, leagueName, teams, Date.now());
  },
});

persistenceMiddleware.startListening({
  matcher: sportsApi.endpoints.getTeamById.matchFulfilled,
  effect: async (action, listenerApi) => {
    const team = action.payload;
    if (!team?.id) {
      return;
    }
    const state = listenerApi.getState() as RootState;
    const existingPlayers =
      state.offline.teamDetailsById[team.id]?.players ??
      state.offline.playersByTeamId[team.id] ??
      [];
    await saveCachedTeamDetails(team, existingPlayers, Date.now());
  },
});

persistenceMiddleware.startListening({
  matcher: sportsApi.endpoints.getPlayersByTeam.matchFulfilled,
  effect: async (action, listenerApi) => {
    const teamId = action.meta.arg.originalArgs;
    if (!teamId) {
      return;
    }
    const state = listenerApi.getState() as RootState;
    const cachedTeam = state.offline.teamDetailsById[teamId]?.team;
    if (cachedTeam) {
      await saveCachedTeamDetails(cachedTeam, action.payload, Date.now());
      return;
    }
    await saveCachedTeamPlayers(teamId, action.payload, Date.now());
  },
});

persistenceMiddleware.startListening({
  matcher: isAnyOf(setThemeMode, toggleThemeMode),
  effect: async (_action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    await savePersistedTheme(state.theme.mode);
  },
});

/**
 * Central Redux store for PLAYZONE.
 */
export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    offline: offlineReducer,
    theme: themeReducer,
    [sportsApi.reducerPath]: sportsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .prepend(persistenceMiddleware.middleware)
      .concat(sportsApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
