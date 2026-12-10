/**
 * Raw API DTOs and normalized domain models for TheSportsDB.
 *
 * Every optional/nullable API string is normalized so UI components never crash
 * on missing fields or blank strings, and Day 3 offline persistence can cache
 * clean serializable domain objects.
 */

export interface ApiLeagueDto {
  idLeague: string;
  strLeague: string | null;
  strSport: string | null;
  strBadge?: string | null;
}

export interface ApiTeamDto {
  idTeam: string;
  strTeam: string | null;
  strTeamShort?: string | null;
  strCountry?: string | null;
  strSport?: string | null;
  strLeague?: string | null;
  idLeague?: string | null;
  strStadium?: string | null;
  strLocation?: string | null;
  intFormedYear?: string | null;
  strDescriptionEN?: string | null;
  strBadge?: string | null;
  strLogo?: string | null;
  strBanner?: string | null;
}

export interface ApiPlayerDto {
  idPlayer: string;
  strPlayer: string | null;
  strPosition?: string | null;
  strNationality?: string | null;
  strNumber?: string | null;
  dateBorn?: string | null;
  strThumb?: string | null;
  strCutout?: string | null;
}

export interface ApiLeaguesResponse {
  leagues: ApiLeagueDto[] | null;
}

export interface ApiTeamsResponse {
  teams: ApiTeamDto[] | null;
}

export interface ApiPlayersResponse {
  player: ApiPlayerDto[] | null;
}

export interface League {
  id: string;
  name: string;
  sport: string;
  badgeUrl: string | null;
}

export interface Team {
  id: string;
  name: string;
  shortName: string | null;
  country: string;
  sport: string;
  league: string;
  leagueId: string | null;
  stadium: string | null;
  stadiumLocation: string | null;
  formedYear: string | null;
  description: string | null;
  badgeUrl: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
}

export interface Player {
  id: string;
  name: string;
  position: string | null;
  nationality: string | null;
  jerseyNumber: string | null;
  dateBorn: string | null;
  thumbUrl: string | null;
  cutoutUrl: string | null;
}

function normalizeText(value: string | null | undefined): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeImageUrl(value: string | null | undefined): string | null {
  const cleaned = normalizeText(value);
  if (!cleaned) {
    return null;
  }
  return cleaned.startsWith('http://') || cleaned.startsWith('https://') ? cleaned : null;
}

export function mapLeagueDto(dto: ApiLeagueDto): League {
  return {
    id: dto.idLeague,
    name: normalizeText(dto.strLeague) ?? 'Unknown League',
    sport: normalizeText(dto.strSport) ?? 'Sports',
    badgeUrl: normalizeImageUrl(dto.strBadge),
  };
}

export function mapTeamDto(dto: ApiTeamDto): Team {
  return {
    id: dto.idTeam,
    name: normalizeText(dto.strTeam) ?? 'Unknown Team',
    shortName: normalizeText(dto.strTeamShort),
    country: normalizeText(dto.strCountry) ?? 'International',
    sport: normalizeText(dto.strSport) ?? 'Sports',
    league: normalizeText(dto.strLeague) ?? 'League unavailable',
    leagueId: normalizeText(dto.idLeague),
    stadium: normalizeText(dto.strStadium),
    stadiumLocation: normalizeText(dto.strLocation),
    formedYear: normalizeText(dto.intFormedYear),
    description: normalizeText(dto.strDescriptionEN),
    badgeUrl: normalizeImageUrl(dto.strBadge),
    logoUrl: normalizeImageUrl(dto.strLogo),
    bannerUrl: normalizeImageUrl(dto.strBanner),
  };
}

export function mapPlayerDto(dto: ApiPlayerDto): Player {
  return {
    id: dto.idPlayer,
    name: normalizeText(dto.strPlayer) ?? 'Unknown Player',
    position: normalizeText(dto.strPosition),
    nationality: normalizeText(dto.strNationality),
    jerseyNumber: normalizeText(dto.strNumber),
    dateBorn: normalizeText(dto.dateBorn),
    thumbUrl: normalizeImageUrl(dto.strThumb),
    cutoutUrl: normalizeImageUrl(dto.strCutout),
  };
}
