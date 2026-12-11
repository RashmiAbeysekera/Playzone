import { getStorageItem, setStorageItem } from '../../services/storage';
import type { League, Player, Team } from './sportsTypes';

/**
 * Dedicated AsyncStorage cache for non-sensitive sports data.
 *
 * Authentication tokens are NEVER stored here (see secureStorage.ts).
 * Every write validates that the payload is usable so failed or empty responses
 * never overwrite valid cached data.
 */

const LEAGUES_CACHE_KEY = 'playzone_cached_leagues_v1';
const LATEST_TEAMS_CACHE_KEY = 'playzone_cached_latest_teams_v1';
const TEAMS_BY_LEAGUE_CACHE_KEY = 'playzone_cached_teams_by_league_v1';
const TEAM_DETAILS_CACHE_KEY = 'playzone_cached_team_details_v1';

export interface CachedLeaguesPayload {
  leagues: League[];
  updatedAt: number;
}

export interface CachedLatestTeamsPayload {
  leagueId: string;
  leagueName: string;
  teams: Team[];
  updatedAt: number;
}

export interface CachedTeamsEntry {
  teams: Team[];
  updatedAt: number;
}

export interface CachedTeamDetailEntry {
  team: Team;
  players: Player[];
  updatedAt: number;
}

export type CachedTeamsByLeagueMap = Record<string, CachedTeamsEntry>;
export type CachedTeamDetailsMap = Record<string, CachedTeamDetailEntry>;

export interface HydratedSportsCache {
  leagues: CachedLeaguesPayload | null;
  latestTeams: CachedLatestTeamsPayload | null;
  teamsByLeague: CachedTeamsByLeagueMap;
  teamDetailsById: CachedTeamDetailsMap;
}

function isUsableLeagueList(leagues: unknown): leagues is League[] {
  return Array.isArray(leagues) && leagues.length > 0 && typeof leagues[0]?.id === 'string';
}

function isUsableTeamList(teams: unknown): teams is Team[] {
  return Array.isArray(teams) && teams.length > 0 && typeof teams[0]?.id === 'string';
}

export async function loadAllSportsCache(): Promise<HydratedSportsCache> {
  const [leagues, latestTeams, teamsByLeague, teamDetailsById] = await Promise.all([
    getStorageItem<CachedLeaguesPayload>(LEAGUES_CACHE_KEY),
    getStorageItem<CachedLatestTeamsPayload>(LATEST_TEAMS_CACHE_KEY),
    getStorageItem<CachedTeamsByLeagueMap>(TEAMS_BY_LEAGUE_CACHE_KEY),
    getStorageItem<CachedTeamDetailsMap>(TEAM_DETAILS_CACHE_KEY),
  ]);

  return {
    leagues: leagues && isUsableLeagueList(leagues.leagues) ? leagues : null,
    latestTeams:
      latestTeams && latestTeams.leagueId && isUsableTeamList(latestTeams.teams)
        ? latestTeams
        : null,
    teamsByLeague: teamsByLeague ?? {},
    teamDetailsById: teamDetailsById ?? {},
  };
}

export async function saveCachedLeagues(
  leagues: League[],
  updatedAt: number
): Promise<void> {
  if (!isUsableLeagueList(leagues)) {
    return;
  }
  await setStorageItem<CachedLeaguesPayload>(LEAGUES_CACHE_KEY, {
    leagues,
    updatedAt,
  });
}

export async function saveCachedTeamsForLeague(
  leagueId: string,
  leagueName: string,
  teams: Team[],
  updatedAt: number
): Promise<void> {
  if (!leagueId || !isUsableTeamList(teams)) {
    return;
  }

  const existingMap = (await getStorageItem<CachedTeamsByLeagueMap>(TEAMS_BY_LEAGUE_CACHE_KEY)) ?? {};
  const nextMap: CachedTeamsByLeagueMap = {
    ...existingMap,
    [leagueId]: { teams, updatedAt },
  };

  await Promise.all([
    setStorageItem<CachedLatestTeamsPayload>(LATEST_TEAMS_CACHE_KEY, {
      leagueId,
      leagueName,
      teams,
      updatedAt,
    }),
    setStorageItem<CachedTeamsByLeagueMap>(TEAMS_BY_LEAGUE_CACHE_KEY, nextMap),
  ]);
}

export async function saveCachedTeamDetails(
  team: Team,
  players: Player[],
  updatedAt: number
): Promise<void> {
  if (!team?.id) {
    return;
  }

  const existingMap =
    (await getStorageItem<CachedTeamDetailsMap>(TEAM_DETAILS_CACHE_KEY)) ?? {};
  const existingEntry = existingMap[team.id];

  const nextMap: CachedTeamDetailsMap = {
    ...existingMap,
    [team.id]: {
      team,
      players: players.length > 0 ? players : (existingEntry?.players ?? []),
      updatedAt,
    },
  };

  await setStorageItem<CachedTeamDetailsMap>(TEAM_DETAILS_CACHE_KEY, nextMap);
}

export async function saveCachedTeamPlayers(
  teamId: string,
  players: Player[],
  updatedAt: number
): Promise<void> {
  if (!teamId || !Array.isArray(players)) {
    return;
  }

  const existingMap =
    (await getStorageItem<CachedTeamDetailsMap>(TEAM_DETAILS_CACHE_KEY)) ?? {};
  const existingEntry = existingMap[teamId];
  if (!existingEntry?.team) {
    return;
  }

  const nextMap: CachedTeamDetailsMap = {
    ...existingMap,
    [teamId]: {
      team: existingEntry.team,
      players,
      updatedAt,
    },
  };

  await setStorageItem<CachedTeamDetailsMap>(TEAM_DETAILS_CACHE_KEY, nextMap);
}
