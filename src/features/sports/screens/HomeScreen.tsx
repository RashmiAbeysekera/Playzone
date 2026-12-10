import Feather from '@expo/vector-icons/Feather';
import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../../../components/AppButton';
import { EmptyState } from '../../../components/EmptyState';
import { ErrorView } from '../../../components/ErrorView';
import { LoadingIndicator } from '../../../components/LoadingIndicator';
import { SearchBar } from '../../../components/SearchBar';
import { SectionHeader } from '../../../components/SectionHeader';
import { useAppSelector } from '../../../store/hooks';
import { colors } from '../../../theme/colors';
import { layout, radii, spacing } from '../../../theme/spacing';
import { typography } from '../../../theme/typography';
import type { HomeStackScreenProps } from '../../../types/navigation';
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

/**
 * Sports discovery dashboard powered by TheSportsDB and RTK Query.
 * Displays featured leagues, instant league team filtering, optional global team search,
 * and navigates to TeamDetails using strictly the selected team ID.
 */
export function HomeScreen({ navigation }: HomeStackScreenProps<'HomeMain'>) {
  const user = useAppSelector((state) => state.auth.user);
  const [selectedLeagueId, setSelectedLeagueId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [submittedSearchTerm, setSubmittedSearchTerm] = useState<string | null>(null);
  const [favouritePreviewIds, setFavouritePreviewIds] = useState<string[]>([]);

  const {
    data: leagues = [],
    isLoading: isLeaguesLoading,
    isError: isLeaguesError,
    error: leaguesError,
    refetch: refetchLeagues,
  } = useGetLeaguesQuery();

  const activeLeagueId = selectedLeagueId ?? leagues[0]?.id ?? null;

  const selectedLeague = useMemo(
    () => leagues.find((league) => league.id === activeLeagueId) ?? null,
    [leagues, activeLeagueId]
  );

  const {
    data: leagueTeams = [],
    isLoading: isTeamsLoading,
    isFetching: isTeamsFetching,
    isError: isTeamsError,
    error: teamsError,
    refetch: refetchTeams,
  } = useGetTeamsByLeagueQuery(activeLeagueId ?? '', {
    skip: !activeLeagueId,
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

  const isGlobalSearchActive = submittedSearchTerm !== null;

  const filteredTeams = useMemo(() => {
    if (isGlobalSearchActive) {
      return searchedTeams;
    }

    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) {
      return leagueTeams;
    }

    return leagueTeams.filter((team) => {
      const nameMatch = team.name.toLowerCase().includes(normalized);
      const countryMatch = team.country.toLowerCase().includes(normalized);
      const stadiumMatch = team.stadium?.toLowerCase().includes(normalized) ?? false;
      return nameMatch || countryMatch || stadiumMatch;
    });
  }, [isGlobalSearchActive, leagueTeams, searchQuery, searchedTeams]);

  const handleSelectLeague = useCallback((league: League) => {
    setSelectedLeagueId(league.id);
    setSubmittedSearchTerm(null);
  }, []);

  const handleSearchChange = useCallback((text: string) => {
    setSearchQuery(text);
    if (!text.trim()) {
      setSubmittedSearchTerm(null);
    }
  }, []);

  const handleGlobalSearch = useCallback(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      return;
    }
    setSubmittedSearchTerm(trimmed);
    void triggerGlobalSearch(trimmed, true);
  }, [searchQuery, triggerGlobalSearch]);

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

  const handleToggleFavouritePreview = useCallback((team: Team) => {
    // Day 3 integration point: persistent offline favourites will replace this local preview state.
    setFavouritePreviewIds((prev) =>
      prev.includes(team.id) ? prev.filter((id) => id !== team.id) : [...prev, team.id]
    );
  }, []);

  const handleRefresh = useCallback(() => {
    if (isGlobalSearchActive && submittedSearchTerm) {
      void triggerGlobalSearch(submittedSearchTerm);
      return;
    }
    if (isLeaguesError) {
      void refetchLeagues();
    }
    if (activeLeagueId) {
      void refetchTeams();
    }
  }, [
    activeLeagueId,
    isGlobalSearchActive,
    isLeaguesError,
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

  const listHeader = (
    <View style={styles.headerSections}>
      <View style={styles.discoveryIntro}>
        <Text style={styles.discoveryTitle}>Discover Sports</Text>
        <Text style={styles.discoverySubtitle}>
          Browse leagues, filter teams, and open club & squad details from TheSportsDB.
        </Text>
      </View>

      <View style={styles.searchGroup}>
        <SearchBar
          value={searchQuery}
          onChangeText={handleSearchChange}
          onSubmit={handleGlobalSearch}
          placeholder="Filter league teams or search all clubs..."
        />
        {searchQuery.trim().length >= 2 && !isGlobalSearchActive ? (
          <AppButton
            title={`Search TheSportsDB for "${searchQuery.trim()}"`}
            variant="secondary"
            leftIcon="globe"
            onPress={handleGlobalSearch}
          />
        ) : null}
      </View>

      <View style={styles.leaguesSection}>
        <SectionHeader
          title="Featured Leagues"
          subtitle={
            selectedLeague
              ? `${selectedLeague.name} · ${selectedLeague.sport}`
              : 'Select a league to explore clubs'
          }
        />

        {isLeaguesLoading ? (
          <LoadingIndicator message="Loading leagues..." />
        ) : isLeaguesError ? (
          <ErrorView
            title="Could not load leagues"
            message={getSportsErrorMessage(leaguesError)}
            onRetry={refetchLeagues}
          />
        ) : leagues.length === 0 ? (
          <EmptyState
            icon="award"
            title="No leagues found"
            description="No sports leagues were returned by TheSportsDB."
            actionLabel="Retry"
            onAction={refetchLeagues}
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
        subtitle={
          isGlobalSearchActive
            ? `Results for "${submittedSearchTerm}"`
            : `${filteredTeams.length} ${filteredTeams.length === 1 ? 'team' : 'teams'}`
        }
        actionLabel={isGlobalSearchActive ? 'Back to league' : undefined}
        onActionPress={isGlobalSearchActive ? handleClearSearchMode : undefined}
      />
    </View>
  );

  const isLoadingActiveList = isGlobalSearchActive
    ? isSearchFetching
    : isLeaguesLoading || (Boolean(activeLeagueId) && isTeamsLoading);

  const hasActiveError = isGlobalSearchActive ? isSearchError : isTeamsError;
  const activeError = isGlobalSearchActive ? searchError : teamsError;

  const listEmptyComponent = isLoadingActiveList ? (
    <LoadingIndicator message="Loading teams..." />
  ) : hasActiveError ? (
    <ErrorView
      title="Could not load teams"
      message={getSportsErrorMessage(activeError)}
      onRetry={handleRefresh}
    />
  ) : (
    <EmptyState
      icon="shield"
      title="No teams found"
      description={
        searchQuery.trim().length > 0
          ? `No teams matched "${searchQuery.trim()}". Try another search or clear filters.`
          : 'No teams were returned for this league.'
      }
      actionLabel={searchQuery.trim().length > 0 ? 'Clear search' : undefined}
      onAction={searchQuery.trim().length > 0 ? handleClearSearchMode : undefined}
    />
  );

  const displayName = user?.firstName || user?.fullName || 'Athlete';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.topBar}>
        <View style={styles.brandGroup}>
          <View style={styles.brandBadge}>
            <Feather name="activity" size={16} color={colors.onAccent} />
            <Text style={styles.brandText}>PLAYZONE</Text>
          </View>
          <Text numberOfLines={1} style={styles.greeting}>
            Hello, {displayName}
          </Text>
        </View>

        <Pressable
          onPress={() => navigation.navigate('ProfileTab')}
          accessibilityRole="button"
          accessibilityLabel="Open profile tab"
          style={({ pressed }) => [styles.profileButton, pressed && styles.profilePressed]}
        >
          <Feather name="user" size={20} color={colors.text} />
        </Pressable>
      </View>

      <TeamList
        teams={isLoadingActiveList || hasActiveError ? [] : filteredTeams}
        onSelectTeam={handleOpenTeamDetails}
        favouriteIds={favouritePreviewIds}
        onToggleFavourite={handleToggleFavouritePreview}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmptyComponent}
        refreshing={!isLoadingActiveList && (isTeamsFetching || isSearchFetching)}
        onRefresh={handleRefresh}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
    gap: spacing.md,
  },
  brandGroup: {
    flex: 1,
    gap: spacing.xs,
  },
  brandBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  brandText: {
    ...typography.caption,
    color: colors.onAccent,
    letterSpacing: 1.3,
  },
  greeting: {
    ...typography.subheading,
    color: colors.text,
  },
  profileButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profilePressed: {
    backgroundColor: colors.surfaceElevated,
  },
  headerSections: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.lg,
  },
  discoveryIntro: {
    gap: spacing.xs,
  },
  discoveryTitle: {
    ...typography.heading,
    color: colors.text,
  },
  discoverySubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  searchGroup: {
    gap: spacing.sm,
  },
  leaguesSection: {
    gap: spacing.md,
  },
  leaguesListContent: {
    paddingVertical: 2,
  },
  leagueSeparator: {
    width: spacing.md,
  },
});
