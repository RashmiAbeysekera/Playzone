import { configureStore } from '@reduxjs/toolkit';
import type { NetInfoState } from '@react-native-community/netinfo';

import { deriveNetworkStatus } from '../../../services/network';
import offlineReducer, {
  hydrateOfflineState,
  setNetworkStatus,
} from '../offlineSlice';
import { sportsApi } from '../sportsApi';
import {
  loadAllSportsCache,
  saveCachedLeagues,
  saveCachedTeamDetails,
  saveCachedTeamsForLeague,
} from '../sportsCache';
import type { League, Player, Team } from '../sportsTypes';

const SAMPLE_LEAGUE: League = {
  id: '4328',
  name: 'English Premier League',
  sport: 'Soccer',
  badgeUrl: null,
};

const SAMPLE_TEAM: Team = {
  id: '133604',
  name: 'Arsenal',
  shortName: 'ARS',
  country: 'England',
  sport: 'Soccer',
  league: 'English Premier League',
  leagueId: '4328',
  stadium: 'Emirates Stadium',
  stadiumLocation: 'London',
  formedYear: '1892',
  description: 'North London football club',
  badgeUrl: 'https://example.com/arsenal.png',
  logoUrl: null,
  bannerUrl: null,
};

const SAMPLE_PLAYER: Player = {
  id: '34146200',
  name: 'Bukayo Saka',
  position: 'Right Wing',
  nationality: 'England',
  jerseyNumber: '7',
  dateBorn: '2001-09-05',
  thumbUrl: null,
  cutoutUrl: null,
};

describe('Offline cache, NetInfo detection, and offlineSlice', () => {
  it('handles an empty cache gracefully on first launch', async () => {
    const cache = await loadAllSportsCache();

    expect(cache.leagues).toBeNull();
    expect(cache.latestTeams).toBeNull();
    expect(cache.teamsByLeague).toEqual({});
    expect(cache.teamDetailsById).toEqual({});
  });

  it('saves and retrieves leagues, team lists, and team details without overwriting valid cache with empty data', async () => {
    await saveCachedLeagues([SAMPLE_LEAGUE], 1000);
    await saveCachedTeamsForLeague('4328', 'English Premier League', [SAMPLE_TEAM], 1000);
    await saveCachedTeamDetails(SAMPLE_TEAM, [SAMPLE_PLAYER], 1000);

    // Attempt to overwrite with empty/unusable payloads
    await saveCachedLeagues([], 2000);
    await saveCachedTeamsForLeague('4328', 'English Premier League', [], 2000);

    const cache = await loadAllSportsCache();
    expect(cache.leagues?.leagues).toHaveLength(1);
    expect(cache.leagues?.updatedAt).toBe(1000);
    expect(cache.latestTeams?.teams[0]?.name).toBe('Arsenal');
    expect(cache.teamsByLeague['4328']?.teams).toHaveLength(1);
    expect(cache.teamDetailsById['133604']?.team.name).toBe('Arsenal');
    expect(cache.teamDetailsById['133604']?.players[0]?.name).toBe('Bukayo Saka');
  });

  it('distinguishes connected, disconnected (including unreachable Wi-Fi), and unknown NetInfo states', () => {
    expect(
      deriveNetworkStatus({
        isConnected: null,
        isInternetReachable: null,
      } as NetInfoState)
    ).toBe('unknown');

    expect(
      deriveNetworkStatus({
        isConnected: true,
        isInternetReachable: false,
      } as NetInfoState)
    ).toBe('disconnected');

    expect(
      deriveNetworkStatus({
        isConnected: false,
        isInternetReachable: false,
      } as NetInfoState)
    ).toBe('disconnected');

    expect(
      deriveNetworkStatus({
        isConnected: true,
        isInternetReachable: true,
      } as NetInfoState)
    ).toBe('connected');
  });

  it('hydrates cached data and fires reconnectSignal only once per offline-to-online transition', async () => {
    await saveCachedLeagues([SAMPLE_LEAGUE], 1000);
    await saveCachedTeamsForLeague('4328', 'English Premier League', [SAMPLE_TEAM], 1000);

    const store = configureStore({
      reducer: {
        offline: offlineReducer,
        [sportsApi.reducerPath]: sportsApi.reducer,
      },
      middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(sportsApi.middleware),
    });

    await store.dispatch(hydrateOfflineState());
    expect(store.getState().offline.cachedLeagues).toHaveLength(1);
    expect(store.getState().offline.lastTeamList?.teams[0]?.name).toBe('Arsenal');
    expect(store.getState().offline.reconnectSignal).toBe(0);

    store.dispatch(setNetworkStatus('disconnected'));
    expect(store.getState().offline.reconnectSignal).toBe(0);

    store.dispatch(setNetworkStatus('connected'));
    expect(store.getState().offline.reconnectSignal).toBe(1);

    // Repeated connected events must not trigger duplicate refreshes
    store.dispatch(setNetworkStatus('connected'));
    expect(store.getState().offline.reconnectSignal).toBe(1);
  });
});
