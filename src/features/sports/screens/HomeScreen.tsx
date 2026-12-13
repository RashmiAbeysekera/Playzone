import Feather from '@expo/vector-icons/Feather';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../../../components/AppButton';
import { AppHeader } from '../../../components/AppHeader';
import { EmptyState } from '../../../components/EmptyState';
import { ErrorView } from '../../../components/ErrorView';
import { LoadingIndicator } from '../../../components/LoadingIndicator';
import { OfflineBanner } from '../../../components/OfflineBanner';
import { SearchBar } from '../../../components/SearchBar';
import { SectionHeader } from '../../../components/SectionHeader';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useTheme } from '../../../theme/ThemeProvider';
import type { HomeStackScreenProps } from '../../../types/navigation';
import {
  selectFavouriteIds,
  toggleFavouriteTeam,
} from '../../favourites/favouritesSlice';
import { LeagueCard } from '../components/LeagueCard';
import { TeamList } from '../components/TeamList';
import {
  getSportsErrorMessage,
  useGetLeaguesQuery,
  useGetTeamsByLeagueQuery,
  useLazySearchTeamsQuery,
} from '../sportsApi';
import type { League, Team } from '../sportsTypes';

function LeagueSeparator() {
  return <View style={styles.leagueSeparator} />;
}

function formatCacheTimestamp(timestamp: number | null | undefined): string | null {
  if (!timestamp) {
    return null;
  }
  try {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return null;
  }
}

/**
 * Offline-first sports discovery dashboard powered by TheSportsDB, RTK Query,
 * NetInfo, AsyncStorage caching, and dynamic theme tokens.
 */
export function HomeScreen({ navigation }: HomeStackScreenProps<'HomeMain'>) {
  const dispatch = useAppDispatch();
  const { theme } = useTheme();
  const { colors, radii, spacing, typography } = theme;

  const user = useAppSelector((state) => state.auth.user);
  const favouriteIds = useAppSelector(selectFavouriteIds);
  const {
    networkStatus,
    reconnectSignal,
    cachedLeagues,
    lastTeamList,
    teamsByLeague,
  } = useAppSelector((state) => state.offline);

  const isOffline = networkStatus === 'disconnected';
  const [selectedLeagueId, setSelectedLeagueId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [submittedSearchTerm, setSubmittedSearchTerm] = useState<string | null>(null);
  const [offlineRefreshNotice, setOfflineRefreshNotice] = useState<string | null>(null);
  const lastHandledReconnectRef = useRef(reconnectSignal);

  const {
    data: apiLeagues = [],
    isLoading: isLeaguesLoading,
    isUninitialized: isLeaguesUninitialized,
    isError: isLeaguesError,
    error: leaguesError,
    refetch: refetchLeagues,
  } = useGetLeaguesQuery(undefined, {
    skip: isOffline,
  });

  const leagues = apiLeagues.length > 0 ? apiLeagues : cachedLeagues;

  const activeLeagueId =
    selectedLeagueId ?? lastTeamList?.leagueId ?? leagues[0]?.id ?? null;

  const selectedLeague = useMemo(
    () => leagues.find((league) => league.id === activeLeagueId) ?? null,
    [leagues, activeLeagueId]
  );

  const {
    data: apiTeams = [],
    isLoading: isTeamsLoading,
    isFetching: isTeamsFetching,
    isUninitialized: isTeamsUninitialized,
    isError: isTeamsError,
    error: teamsError,
    refetch: refetchTeams,
  } = useGetTeamsByLeagueQuery(activeLeagueId ?? '', {
    skip: isOffline || !activeLeagueId,
  });

  const [
    triggerGlobalSearch,
    {
      data: searchedTeams = [],
      isFetching: isSearchFetching,
      isError: isSearchError,
      error: searchError,
    },
  ] = useLazySearchTeamsQuery();

  const cachedLeagueEntry = activeLeagueId ? teamsByLeague[activeLeagueId] : undefined;
  const fallbackCachedTeams = useMemo(() => {
    if (cachedLeagueEntry?.teams?.length) {
      return cachedLeagueEntry.teams;
    }
    if (lastTeamList && (!activeLeagueId || lastTeamList.leagueId === activeLeagueId)) {
      return lastTeamList.teams;
    }
    return [];
  }, [activeLeagueId, cachedLeagueEntry, lastTeamList]);

  const baseTeams = useMemo(() => {
    if (!isOffline && !isTeamsError && apiTeams.length > 0) {
      return apiTeams;
    }
    if (fallbackCachedTeams.length > 0) {
      return fallbackCachedTeams;
    }
    return apiTeams;
  }, [apiTeams, fallbackCachedTeams, isOffline, isTeamsError]);

  const isGlobalSearchActive = submittedSearchTerm !== null;

  const filteredTeams = useMemo(() => {
    if (isGlobalSearchActive) {
      return searchedTeams;
    }

    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) {
      return baseTeams;
    }

    return baseTeams.filter((team) => {
      const nameMatch = team.name.toLowerCase().includes(normalized);
      const countryMatch = team.country.toLowerCase().includes(normalized);
      const stadiumMatch = team.stadium?.toLowerCase().includes(normalized) ?? false;
      return nameMatch || countryMatch || stadiumMatch;
    });
  }, [baseTeams, isGlobalSearchActive, searchQuery, searchedTeams]);

  // Automatic refresh when connectivity transitions from disconnected -> connected.
  useEffect(() => {
    if (networkStatus !== 'connected') {
      return;
    }
    if (reconnectSignal === lastHandledReconnectRef.current) {
      return;
    }

    lastHandledReconnectRef.current = reconnectSignal;

    if (apiLeagues.length === 0 && !isLeaguesUninitialized) {
      void refetchLeagues();
    }
    if (activeLeagueId && !isTeamsUninitialized) {
      void refetchTeams();
    }
  }, [
    activeLeagueId,
    apiLeagues.length,
    isLeaguesUninitialized,
    isTeamsUninitialized,
    networkStatus,
    reconnectSignal,
    refetchLeagues,
    refetchTeams,
  ]);

  const activeOfflineNotice = isOffline ? offlineRefreshNotice : null;

  const handleSelectLeague = useCallback((league: League) => {
    setSelectedLeagueId(league.id);
    setSubmittedSearchTerm(null);
    setOfflineRefreshNotice(null);
  }, []);

  const handleSearchChange = useCallback((text: string) => {
    setSearchQuery(text);
    if (!text.trim()) {
      setSubmittedSearchTerm(null);
    }
  }, []);

  const handleGlobalSearch = useCallback(() => {
    if (isOffline) {
      setOfflineRefreshNotice('Global API search is unavailable offline. Filtering saved teams locally.');
      return;
    }
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      return;
    }
    setSubmittedSearchTerm(trimmed);
    void triggerGlobalSearch(trimmed, true);
  }, [isOffline, searchQuery, triggerGlobalSearch]);

  const handleClearSearchMode = useCallback(() => {
    setSubmittedSearchTerm(null);
    setSearchQuery('');
  }, []);

  const handleOpenTeamDetails = useCallback(
    (teamId: string) => {
      navigation.navigate('TeamDetails', { teamId });
    },
    [navigation]
  );

  const handleToggleFavourite = useCallback(
    (team: Team) => {
      dispatch(toggleFavouriteTeam(team));
    },
    [dispatch]
  );

  const handleRefresh = useCallback(() => {
    if (isOffline) {
      setOfflineRefreshNotice(
        'Offline mode active — saved teams remain visible and will refresh when internet returns.'
      );
      return;
    }

    setOfflineRefreshNotice(null);

    if (isGlobalSearchActive && submittedSearchTerm) {
      void triggerGlobalSearch(submittedSearchTerm);
      return;
    }
    if (isLeaguesError || apiLeagues.length === 0) {
      void refetchLeagues();
    }
    if (activeLeagueId) {
      void refetchTeams();
    }
  }, [
    activeLeagueId,
    apiLeagues.length,
    isGlobalSearchActive,
    isLeaguesError,
    isOffline,
    refetchLeagues,
    refetchTeams,
    submittedSearchTerm,
    triggerGlobalSearch,
  ]);

  const renderLeagueItem = useCallback(
    ({ item }: ListRenderItemInfo<League>) => (
      <LeagueCard
        league={item}
        selected={item.id === activeLeagueId}
        onSelect={handleSelectLeague}
      />
    ),
    [activeLeagueId, handleSelectLeague]
  );

  const leagueKeyExtractor = useCallback((item: League) => item.id, []);

  const isShowingCachedTeams =
    !isGlobalSearchActive &&
    fallbackCachedTeams.length > 0 &&
    (isOffline || isTeamsError || apiTeams.length === 0);

  const savedAtLabel = formatCacheTimestamp(
    cachedLeagueEntry?.updatedAt ?? lastTeamList?.updatedAt
  );

  const teamsSubtitle = isGlobalSearchActive
    ? `Results for "${submittedSearchTerm}"`
    : isShowingCachedTeams && savedAtLabel
      ? `${filteredTeams.length} teams · Saved at ${savedAtLabel}`
      : `${filteredTeams.length} ${filteredTeams.length === 1 ? 'team' : 'teams'}`;

  const listHeader = (
    <View
      style={{
        paddingTop: spacing.lg,
        paddingBottom: spacing.md,
        gap: spacing.lg,
      }}
    >
      <View style={{ gap: spacing.xs }}>
        <Text style={[typography.heading, { color: colors.text }]}>
          Discover Sports
        </Text>
        <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
          Browse leagues, filter teams, and save favourites for instant offline access.
        </Text>
      </View>

      <View style={{ gap: spacing.sm }}>
        <SearchBar
          value={searchQuery}
          onChangeText={handleSearchChange}
          onSubmit={handleGlobalSearch}
          placeholder="Filter league teams or search all clubs..."
        />
        {searchQuery.trim().length >= 2 && !isGlobalSearchActive && !isOffline ? (
          <AppButton
            title={`Search TheSportsDB for "${searchQuery.trim()}"`}
            variant="secondary"
            leftIcon="globe"
            onPress={handleGlobalSearch}
          />
        ) : null}
      </View>

      {activeOfflineNotice ? (
        <View
          style={[
            styles.noticeBanner,
            {
              gap: spacing.sm,
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.md,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
            },
          ]}
        >
          <Feather name="info" size={16} color={colors.accent} />
          <Text style={[typography.caption, styles.noticeText, { color: colors.textSecondary }]}>
            {activeOfflineNotice}
          </Text>
        </View>
      ) : null}

      {!isOffline && isTeamsError && fallbackCachedTeams.length > 0 ? (
        <View
          style={[
            styles.noticeBanner,
            {
              gap: spacing.sm,
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.md,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
            },
          ]}
        >
          <Feather name="alert-circle" size={16} color={colors.error} />
          <Text style={[typography.caption, styles.noticeText, { color: colors.textSecondary }]}>
            Live refresh failed — showing previously saved teams. Pull down to retry.
          </Text>
        </View>
      ) : null}

      <View style={{ gap: spacing.md }}>
        <SectionHeader
          title="Featured Leagues"
          subtitle={
            selectedLeague
              ? `${selectedLeague.name} · ${selectedLeague.sport}`
              : 'Select a league to explore clubs'
          }
        />

        {isLeaguesLoading && leagues.length === 0 ? (
          <LoadingIndicator message="Loading leagues..." />
        ) : isLeaguesError && leagues.length === 0 ? (
          <ErrorView
            title="Could not load leagues"
            message={getSportsErrorMessage(leaguesError)}
            onRetry={refetchLeagues}
          />
        ) : leagues.length === 0 ? (
          <EmptyState
            icon={isOffline ? 'wifi-off' : 'award'}
            title={isOffline ? 'Connect to load leagues' : 'No leagues found'}
            description={
              isOffline
                ? 'An internet connection is needed for your first sports load. Once loaded, leagues and teams stay available offline.'
                : 'No sports leagues were returned by TheSportsDB.'
            }
            actionLabel={isOffline ? undefined : 'Retry'}
            onAction={isOffline ? undefined : refetchLeagues}
          />
        ) : (
          <FlatList
            horizontal
            data={leagues}
            extraData={activeLeagueId}
            keyExtractor={leagueKeyExtractor}
            renderItem={renderLeagueItem}
            ItemSeparatorComponent={LeagueSeparator}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.leaguesListContent}
          />
        )}
      </View>

      <SectionHeader
        title={isGlobalSearchActive ? 'Global Search Results' : selectedLeague?.name ?? 'Teams'}
        subtitle={teamsSubtitle}
        actionLabel={isGlobalSearchActive ? 'Back to league' : undefined}
        onActionPress={isGlobalSearchActive ? handleClearSearchMode : undefined}
      />
    </View>
  );

  const isLoadingWithoutFallback = isGlobalSearchActive
    ? isSearchFetching && searchedTeams.length === 0
    : !isOffline &&
      fallbackCachedTeams.length === 0 &&
      (isLeaguesLoading || (Boolean(activeLeagueId) && isTeamsLoading));

  const hasBlockingError = isGlobalSearchActive
    ? isSearchError
    : !isOffline && isTeamsError && fallbackCachedTeams.length === 0;

  const activeError = isGlobalSearchActive ? searchError : teamsError;

  const listEmptyComponent = isLoadingWithoutFallback ? (
    <LoadingIndicator message="Loading teams..." />
  ) : hasBlockingError ? (
    <ErrorView
      title="Could not load teams"
      message={getSportsErrorMessage(activeError)}
      onRetry={handleRefresh}
    />
  ) : (
    <EmptyState
      icon={isOffline && baseTeams.length === 0 ? 'wifi-off' : 'shield'}
      title={
        isOffline && baseTeams.length === 0
          ? 'No offline teams cached yet'
          : 'No teams found'
      }
      description={
        isOffline && baseTeams.length === 0
          ? 'Connect to the internet once to download this league so it remains available offline.'
          : searchQuery.trim().length > 0
            ? `No teams matched "${searchQuery.trim()}". Try another search or clear filters.`
            : 'No teams were returned for this league.'
      }
      actionLabel={searchQuery.trim().length > 0 ? 'Clear search' : undefined}
      onAction={searchQuery.trim().length > 0 ? handleClearSearchMode : undefined}
    />
  );

  const displayName = user?.firstName || user?.fullName || 'Athlete';

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <AppHeader
        title={`Hello, ${displayName}`}
        rightIcon="user"
        onRightPress={() => navigation.navigate('ProfileTab')}
        rightAccessibilityLabel="Open profile and theme settings"
      />

      <OfflineBanner />

      <TeamList
        teams={isLoadingWithoutFallback || hasBlockingError ? [] : filteredTeams}
        onSelectTeam={handleOpenTeamDetails}
        favouriteIds={favouriteIds}
        onToggleFavourite={handleToggleFavourite}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmptyComponent}
        refreshing={!isOffline && !isLoadingWithoutFallback && (isTeamsFetching || isSearchFetching)}
        onRefresh={handleRefresh}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  noticeText: {
    flex: 1,
  },
  leaguesListContent: {
    paddingVertical: 2,
  },
  leagueSeparator: {
    width: 12,
  },
});
