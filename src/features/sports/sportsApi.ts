import type { SerializedError } from '@reduxjs/toolkit';
import { createApi, fetchBaseQuery, type FetchBaseQueryError } from '@reduxjs/toolkit/query/react';

import { SPORTS_API_ROOT } from './sportsConfig';
import {
  mapLeagueDto,
  mapPlayerDto,
  mapTeamDto,
  type ApiLeaguesResponse,
  type ApiPlayersResponse,
  type ApiTeamsResponse,
  type League,
  type Player,
  type Team,
} from './sportsTypes';

/**
 * Centralized RTK Query service for TheSportsDB v1.
 *
 * Caching settings are tuned conservatively to respect TheSportsDB's free-tier
 * rate limits while keeping normalized responses available via Redux middleware
 * for Day 3 offline-first AsyncStorage persistence.
 */
export const sportsApi = createApi({
  reducerPath: 'sportsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: SPORTS_API_ROOT,
  }),
  tagTypes: ['Leagues', 'Teams', 'Team', 'Players'],
  keepUnusedDataFor: 300,
  refetchOnMountOrArgChange: false,
  refetchOnFocus: false,
  refetchOnReconnect: false,
  endpoints: (builder) => ({
    getLeagues: builder.query<League[], void>({
      query: () => '/all_leagues.php',
      transformResponse: (response: ApiLeaguesResponse): League[] => {
        if (!Array.isArray(response?.leagues)) {
          return [];
        }
        return response.leagues
          .filter((item) => Boolean(item?.idLeague))
          .map(mapLeagueDto);
      },
      providesTags: ['Leagues'],
    }),

    getTeamsByLeague: builder.query<Team[], string>({
      query: (leagueId) => `/lookup_all_teams.php?id=${encodeURIComponent(leagueId)}`,
      transformResponse: (response: ApiTeamsResponse): Team[] => {
        if (!Array.isArray(response?.teams)) {
          return [];
        }
        return response.teams
          .filter((item) => Boolean(item?.idTeam))
          .map(mapTeamDto);
      },
      providesTags: (_result, _error, leagueId) => [{ type: 'Teams', id: leagueId }],
    }),

    searchTeams: builder.query<Team[], string>({
      query: (searchTerm) => `/searchteams.php?t=${encodeURIComponent(searchTerm.trim())}`,
      transformResponse: (response: ApiTeamsResponse): Team[] => {
        if (!Array.isArray(response?.teams)) {
          return [];
        }
        return response.teams
          .filter((item) => Boolean(item?.idTeam))
          .map(mapTeamDto);
      },
      providesTags: (_result, _error, searchTerm) => [
        { type: 'Teams', id: `search-${searchTerm.trim().toLowerCase()}` },
      ],
    }),

    getTeamById: builder.query<Team | null, string>({
      query: (teamId) => `/lookupteam.php?id=${encodeURIComponent(teamId)}`,
      transformResponse: (response: ApiTeamsResponse): Team | null => {
        const rawTeam = response?.teams?.[0];
        if (!rawTeam?.idTeam) {
          return null;
        }
        return mapTeamDto(rawTeam);
      },
      providesTags: (_result, _error, teamId) => [{ type: 'Team', id: teamId }],
    }),

    getPlayersByTeam: builder.query<Player[], string>({
      query: (teamId) => `/lookup_all_players.php?id=${encodeURIComponent(teamId)}`,
      transformResponse: (response: ApiPlayersResponse): Player[] => {
        if (!Array.isArray(response?.player)) {
          return [];
        }
        return response.player
          .filter((item) => Boolean(item?.idPlayer))
          .map(mapPlayerDto);
      },
      providesTags: (_result, _error, teamId) => [{ type: 'Players', id: teamId }],
    }),
  }),
});

/**
 * Formats RTK Query FetchBaseQueryError or SerializedError values into safe,
 * user-friendly messages without exposing raw HTML payloads (e.g. HTTP 429).
 */
export function getSportsErrorMessage(
  error: FetchBaseQueryError | SerializedError | undefined
): string {
  if (!error) {
    return 'Unable to load sports data. Please try again.';
  }

  if ('status' in error) {
    if (error.status === 429 || ('originalStatus' in error && error.originalStatus === 429)) {
      return 'TheSportsDB free rate limit was reached. Please wait a moment and tap Retry.';
    }
    if (error.status === 'FETCH_ERROR') {
      return 'Network request failed. Check your internet connection and try again.';
    }
    if (error.status === 'TIMEOUT_ERROR') {
      return 'The request timed out. Please try again.';
    }
    if (error.status === 'PARSING_ERROR') {
      return 'Received an unexpected response from TheSportsDB. Please try again shortly.';
    }
    if (typeof error.status === 'number') {
      return `Sports service returned HTTP ${error.status}. Please tap Retry.`;
    }
  }

  if ('message' in error && typeof error.message === 'string' && error.message.trim().length > 0) {
    return error.message;
  }

  return 'Unable to load sports data. Please try again.';
}

export const {
  useGetLeaguesQuery,
  useGetTeamsByLeagueQuery,
  useLazySearchTeamsQuery,
  useGetTeamByIdQuery,
  useGetPlayersByTeamQuery,
} = sportsApi;
