import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { fetchNetworkStatus, type NetworkStatus } from '../../services/network';
import { sportsApi } from './sportsApi';
import {
  loadAllSportsCache,
  type CachedLatestTeamsPayload,
  type CachedTeamDetailsMap,
  type CachedTeamsByLeagueMap,
  type HydratedSportsCache,
} from './sportsCache';
import type { League, Player } from './sportsTypes';

export interface OfflineState {
  networkStatus: NetworkStatus;
  hasBeenDisconnected: boolean;
  reconnectSignal: number;
  isCacheHydrated: boolean;
  cachedLeagues: League[];
  leaguesUpdatedAt: number | null;
  lastTeamList: CachedLatestTeamsPayload | null;
  teamsByLeague: CachedTeamsByLeagueMap;
  teamDetailsById: CachedTeamDetailsMap;
  playersByTeamId: Record<string, Player[]>;
}

const initialState: OfflineState = {
  networkStatus: 'unknown',
  hasBeenDisconnected: false,
  reconnectSignal: 0,
  isCacheHydrated: false,
  cachedLeagues: [],
  leaguesUpdatedAt: null,
  lastTeamList: null,
  teamsByLeague: {},
  teamDetailsById: {},
  playersByTeamId: {},
};

/**
 * Hydrates initial connectivity state and previously cached sports data from AsyncStorage.
 */
export const hydrateOfflineState = createAsyncThunk<{
  networkStatus: NetworkStatus;
  cache: HydratedSportsCache;
}>('offline/hydrate', async () => {
  const [networkStatus, cache] = await Promise.all([
    fetchNetworkStatus(),
    loadAllSportsCache(),
  ]);
  return { networkStatus, cache };
});

const offlineSlice = createSlice({
  name: 'offline',
  initialState,
  reducers: {
    setNetworkStatus(state, action: PayloadAction<NetworkStatus>) {
      const nextStatus = action.payload;
      const previousStatus = state.networkStatus;

      if (nextStatus === 'disconnected') {
        state.hasBeenDisconnected = true;
      }

      if (
        nextStatus === 'connected' &&
        (previousStatus === 'disconnected' || state.hasBeenDisconnected)
      ) {
        state.reconnectSignal += 1;
        state.hasBeenDisconnected = false;
      }

      state.networkStatus = nextStatus;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateOfflineState.fulfilled, (state, action) => {
        const { networkStatus, cache } = action.payload;

        if (state.networkStatus === 'unknown') {
          state.networkStatus = networkStatus;
          if (networkStatus === 'disconnected') {
            state.hasBeenDisconnected = true;
          }
        }

        // Preserve any fresher API data that may have resolved before AsyncStorage finished reading.
        if (state.cachedLeagues.length === 0 && cache.leagues) {
          state.cachedLeagues = cache.leagues.leagues;
          state.leaguesUpdatedAt = cache.leagues.updatedAt;
        }

        if (!state.lastTeamList && cache.latestTeams) {
          state.lastTeamList = cache.latestTeams;
        }

        state.teamsByLeague = {
          ...cache.teamsByLeague,
          ...state.teamsByLeague,
        };

        state.teamDetailsById = {
          ...cache.teamDetailsById,
          ...state.teamDetailsById,
        };

        state.isCacheHydrated = true;
      })
      .addCase(hydrateOfflineState.rejected, (state) => {
        state.isCacheHydrated = true;
      })
      .addMatcher(sportsApi.endpoints.getLeagues.matchFulfilled, (state, action) => {
        if (action.payload.length === 0) {
          return;
        }
        state.cachedLeagues = action.payload;
        state.leaguesUpdatedAt = Date.now();
      })
      .addMatcher(sportsApi.endpoints.getTeamsByLeague.matchFulfilled, (state, action) => {
        const leagueId = action.meta.arg.originalArgs;
        const teams = action.payload;
        if (!leagueId || teams.length === 0) {
          return;
        }

        const updatedAt = Date.now();
        const leagueName =
          state.cachedLeagues.find((item) => item.id === leagueId)?.name ??
          teams[0]?.league ??
          'Featured League';

        state.teamsByLeague[leagueId] = { teams, updatedAt };
        state.lastTeamList = {
          leagueId,
          leagueName,
          teams,
          updatedAt,
        };
      })
      .addMatcher(sportsApi.endpoints.getTeamById.matchFulfilled, (state, action) => {
        const team = action.payload;
        if (!team?.id) {
          return;
        }
        const existing = state.teamDetailsById[team.id];
        const players =
          state.playersByTeamId[team.id] ?? existing?.players ?? [];
        state.teamDetailsById[team.id] = {
          team,
          players,
          updatedAt: Date.now(),
        };
      })
      .addMatcher(sportsApi.endpoints.getPlayersByTeam.matchFulfilled, (state, action) => {
        const teamId = action.meta.arg.originalArgs;
        if (!teamId) {
          return;
        }
        const players = action.payload;
        state.playersByTeamId[teamId] = players;
        const existing = state.teamDetailsById[teamId];
        if (existing?.team) {
          state.teamDetailsById[teamId] = {
            team: existing.team,
            players,
            updatedAt: Date.now(),
          };
        }
      });
  },
});

export const { setNetworkStatus } = offlineSlice.actions;
export default offlineSlice.reducer;
