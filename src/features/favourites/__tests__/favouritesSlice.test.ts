import { configureStore } from '@reduxjs/toolkit';

import { store as appStore } from '../../../store/store';
import type { Team } from '../../sports/sportsTypes';
import favouritesReducer, {
  hydrateFavourites,
  removeFavouriteTeam,
  selectFavouriteIds,
  selectFavouriteTeams,
  selectIsTeamFavourite,
  toggleFavouriteTeam,
} from '../favouritesSlice';

const SAMPLE_ARSENAL: Team = {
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
  description: null,
  badgeUrl: 'https://example.com/arsenal.png',
  logoUrl: null,
  bannerUrl: null,
};

const SAMPLE_LIVERPOOL: Team = {
  ...SAMPLE_ARSENAL,
  id: '133602',
  name: 'Liverpool',
  shortName: 'LIV',
  stadium: 'Anfield',
};

describe('favouritesSlice reducer, selectors, and persistence', () => {
  it('adds and removes teams without creating duplicates', () => {
    let state = favouritesReducer(undefined, toggleFavouriteTeam(SAMPLE_ARSENAL));
    expect(state.ids).toEqual(['133604']);
    expect(state.entities['133604']?.name).toBe('Arsenal');

    state = favouritesReducer(state, toggleFavouriteTeam(SAMPLE_LIVERPOOL));
    expect(state.ids).toEqual(['133602', '133604']);

    // Duplicate hydration payload should not duplicate existing IDs
    state = favouritesReducer(state, {
      type: hydrateFavourites.fulfilled.type,
      payload: {
        ids: ['133604', '133602'],
        entities: {
          '133604': SAMPLE_ARSENAL,
          '133602': SAMPLE_LIVERPOOL,
        },
      },
    });
    expect(state.ids).toEqual(['133602', '133604']);

    // Toggling an existing team removes it cleanly
    state = favouritesReducer(state, toggleFavouriteTeam(SAMPLE_ARSENAL));
    expect(state.ids).toEqual(['133602']);
    expect(state.entities['133604']).toBeUndefined();

    // Explicit removal removes the remaining team
    state = favouritesReducer(state, removeFavouriteTeam('133602'));
    expect(state.ids).toEqual([]);
    expect(state.entities).toEqual({});
  });

  it('persists favourites to AsyncStorage and restores them across app restarts', async () => {
    appStore.dispatch(toggleFavouriteTeam(SAMPLE_ARSENAL));
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(selectIsTeamFavourite(appStore.getState(), '133604')).toBe(true);
    expect(selectFavouriteIds(appStore.getState())).toContain('133604');

    // Simulate a fresh store after restarting the app
    const restartedStore = configureStore({
      reducer: {
        favourites: favouritesReducer,
      },
    });

    await restartedStore.dispatch(hydrateFavourites());
    const restoredState = restartedStore.getState();

    expect(restoredState.favourites.isHydrated).toBe(true);
    expect(restoredState.favourites.ids).toEqual(['133604']);
    expect(restoredState.favourites.entities['133604']?.name).toBe('Arsenal');

    // Clean up appStore singleton for subsequent tests
    appStore.dispatch(removeFavouriteTeam('133604'));
    await new Promise((resolve) => setTimeout(resolve, 10));

    const selectorResult = selectFavouriteTeams({
      ...appStore.getState(),
      favourites: restoredState.favourites,
    });
    expect(selectorResult).toHaveLength(1);
    expect(selectorResult[0]?.name).toBe('Arsenal');
  });
});
