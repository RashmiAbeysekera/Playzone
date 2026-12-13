import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../../../components/AppButton';
import { EmptyState } from '../../../components/EmptyState';
import { ErrorView } from '../../../components/ErrorView';
import { LoadingIndicator } from '../../../components/LoadingIndicator';
import { OfflineBanner } from '../../../components/OfflineBanner';
import { SectionHeader } from '../../../components/SectionHeader';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useTheme } from '../../../theme/ThemeProvider';
import type { HomeStackScreenProps } from '../../../types/navigation';
import {
  selectIsTeamFavourite,
  toggleFavouriteTeam,
} from '../../favourites/favouritesSlice';
import { PlayerCard } from '../components/PlayerCard';
import { RemoteBadgeImage } from '../components/RemoteBadgeImage';
import {
  getSportsErrorMessage,
  useGetPlayersByTeamQuery,
  useGetTeamByIdQuery,
} from '../sportsApi';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

interface FactItemProps {
  icon: FeatherIconName;
  label: string;
  value: string;
}

function FactItem({ icon, label, value }: FactItemProps) {
  const { theme } = useTheme();
  const { colors, radii, spacing, typography } = theme;

  return (
    <View
      style={[
        styles.factCard,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radii.md,
          padding: spacing.base,
          gap: spacing.xs,
        },
      ]}
    >
      <View style={[styles.factHeader, { gap: spacing.xs }]}>
        <Feather name={icon} size={14} color={colors.accent} />
        <Text style={[typography.caption, { color: colors.textSecondary }]}>
          {label}
        </Text>
      </View>
      <Text style={[typography.label, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

/**
 * Team details screen backed by RTK Query, offline cache, persisted favourites,
 * and dynamic theme tokens.
 */
export function TeamDetailsScreen({
  route,
  navigation,
}: HomeStackScreenProps<'TeamDetails'>) {
  const { teamId } = route.params;
  const dispatch = useAppDispatch();
  const { theme } = useTheme();
  const { colors, radii, spacing, typography } = theme;
  const [failedBannerUri, setFailedBannerUri] = useState<string | null>(null);

  const isFavourite = useAppSelector((state) => selectIsTeamFavourite(state, teamId));
  const favouriteTeam = useAppSelector((state) => state.favourites.entities[teamId]);
  const {
    networkStatus,
    reconnectSignal,
    teamDetailsById,
    teamsByLeague,
    lastTeamList,
    playersByTeamId,
  } = useAppSelector((state) => state.offline);

  const isOffline = networkStatus === 'disconnected';
  const lastHandledReconnectRef = useRef(reconnectSignal);

  const {
    data: apiTeam,
    isLoading: isTeamLoading,
    isFetching: isTeamFetching,
    isUninitialized: isTeamUninitialized,
    isError: isTeamError,
    error: teamError,
    refetch: refetchTeam,
  } = useGetTeamByIdQuery(teamId, {
    skip: isOffline,
  });

  const {
    data: apiPlayers = [],
    isLoading: isPlayersLoading,
    isUninitialized: isPlayersUninitialized,
    isError: isPlayersError,
    error: playersError,
    refetch: refetchPlayers,
  } = useGetPlayersByTeamQuery(teamId, {
    skip: isOffline,
  });

  const cachedDetail = teamDetailsById[teamId];

  const fallbackTeamFromLists = useMemo(() => {
    if (favouriteTeam) {
      return favouriteTeam;
    }
    if (lastTeamList) {
      const found = lastTeamList.teams.find((item) => item.id === teamId);
      if (found) {
        return found;
      }
    }
    for (const entry of Object.values(teamsByLeague)) {
      const found = entry.teams.find((item) => item.id === teamId);
      if (found) {
        return found;
      }
    }
    return null;
  }, [favouriteTeam, lastTeamList, teamId, teamsByLeague]);

  const team = apiTeam ?? cachedDetail?.team ?? fallbackTeamFromLists;

  const players = useMemo(() => {
    if (apiPlayers.length > 0) {
      return apiPlayers;
    }
    if (cachedDetail?.players?.length) {
      return cachedDetail.players;
    }
    return playersByTeamId[teamId] ?? [];
  }, [apiPlayers, cachedDetail?.players, playersByTeamId, teamId]);

  useEffect(() => {
    if (team?.name) {
      navigation.setOptions({ title: team.name });
    }
  }, [navigation, team?.name]);

  useEffect(() => {
    if (networkStatus !== 'connected') {
      return;
    }
    if (reconnectSignal === lastHandledReconnectRef.current) {
      return;
    }
    lastHandledReconnectRef.current = reconnectSignal;
    if (!isTeamUninitialized) {
      void refetchTeam();
    }
    if (!isPlayersUninitialized) {
      void refetchPlayers();
    }
  }, [
    isPlayersUninitialized,
    isTeamUninitialized,
    networkStatus,
    reconnectSignal,
    refetchPlayers,
    refetchTeam,
  ]);

  const handleRefresh = useCallback(() => {
    if (isOffline) {
      return;
    }
    void refetchTeam();
    void refetchPlayers();
  }, [isOffline, refetchPlayers, refetchTeam]);

  const handleToggleFavourite = useCallback(() => {
    if (!team) {
      return;
    }
    dispatch(toggleFavouriteTeam(team));
  }, [dispatch, team]);

  if (!isOffline && isTeamLoading && !team) {
    return <LoadingIndicator fullScreen message="Loading team details..." />;
  }

  if (!isOffline && isTeamError && !team) {
    return (
      <ErrorView
        fullScreen
        title="Unable to load team details"
        message={getSportsErrorMessage(teamError)}
        onRetry={refetchTeam}
      />
    );
  }

  if (!team) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: colors.background }]}
        edges={['bottom']}
      >
        <OfflineBanner />
        <View style={[styles.emptyWrapper, { padding: spacing.xl }]}>
          <EmptyState
            icon={isOffline ? 'wifi-off' : 'shield'}
            title={isOffline ? 'Team not cached offline' : 'Team not found'}
            description={
              isOffline
                ? 'This team has not been saved locally yet. Connect to the internet to load its profile.'
                : `No team details were returned for ID ${teamId}.`
            }
            actionLabel="Go back"
            onAction={() => navigation.goBack()}
          />
        </View>
      </SafeAreaView>
    );
  }

  const imageUri = team.badgeUrl ?? team.logoUrl;
  const formedLine = team.formedYear ? `Founded ${team.formedYear}` : null;
  const stadiumDisplay = team.stadium
    ? team.stadiumLocation
      ? `${team.stadium} (${team.stadiumLocation})`
      : team.stadium
    : 'Not specified';

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['bottom']}
    >
      <OfflineBanner />
      <ScrollView
        contentContainerStyle={{
          padding: spacing.xl,
          gap: spacing.lg,
          paddingBottom: spacing.xxxl,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={!isOffline && isTeamFetching && !isTeamLoading}
            onRefresh={handleRefresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
      >
        {team.bannerUrl && failedBannerUri !== team.bannerUrl ? (
          <Image
            source={{ uri: team.bannerUrl }}
            onError={() => setFailedBannerUri(team.bannerUrl)}
            resizeMode="cover"
            style={[
              styles.banner,
              {
                borderRadius: radii.lg,
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          />
        ) : null}

        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.lg,
              padding: spacing.xl,
              gap: spacing.md,
            },
          ]}
        >
          <RemoteBadgeImage uri={imageUri} size={88} fallbackIcon="shield" />
          <View style={[styles.heroText, { gap: spacing.xs }]}>
            <Text style={[typography.heading, styles.centeredText, { color: colors.text }]}>
              {team.name}
            </Text>
            <Text
              style={[
                typography.bodySmall,
                styles.centeredText,
                { color: colors.textSecondary },
              ]}
            >
              {[team.shortName, formedLine].filter(Boolean).join(' · ') || team.league}
            </Text>
          </View>

          <AppButton
            title={isFavourite ? 'Remove from Favourites' : 'Add to Favourites'}
            leftIcon="heart"
            variant={isFavourite ? 'primary' : 'secondary'}
            onPress={handleToggleFavourite}
            style={styles.favouriteButton}
          />
        </View>

        <View style={[styles.factsGrid, { gap: spacing.md }]}>
          <FactItem icon="globe" label="Country" value={team.country} />
          <FactItem icon="activity" label="Sport" value={team.sport} />
          <FactItem icon="award" label="League" value={team.league} />
          <FactItem icon="map-pin" label="Stadium" value={stadiumDisplay} />
        </View>

        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.lg,
              padding: spacing.xl,
              gap: spacing.md,
            },
          ]}
        >
          <SectionHeader title="Club Overview" />
          <Text
            style={[
              typography.bodySmall,
              { color: colors.textSecondary, lineHeight: 22 },
            ]}
          >
            {team.description ?? 'No club description is available from TheSportsDB.'}
          </Text>
        </View>

        <View style={{ gap: spacing.md }}>
          <SectionHeader
            title="Squad & Key Personnel"
            subtitle={
              players.length > 0
                ? `${players.length} profiles from TheSportsDB`
                : isOffline
                  ? 'Cached squad view'
                  : 'Provided by TheSportsDB where supported'
            }
          />

          {!isOffline && isPlayersLoading && players.length === 0 ? (
            <LoadingIndicator message="Loading squad..." />
          ) : !isOffline && isPlayersError && players.length === 0 ? (
            <ErrorView
              title="Could not load players"
              message={getSportsErrorMessage(playersError)}
              onRetry={refetchPlayers}
            />
          ) : players.length === 0 ? (
            <EmptyState
              icon={isOffline ? 'wifi-off' : 'users'}
              title={isOffline ? 'Squad not cached offline' : 'No squad data available'}
              description={
                isOffline
                  ? 'Squad members are cached once loaded online. Reconnect to view player profiles.'
                  : 'TheSportsDB free tier did not return player profiles for this team.'
              }
            />
          ) : (
            <View style={{ gap: spacing.sm }}>
              {players.map((player) => (
                <PlayerCard key={player.id} player={player} />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  emptyWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  banner: {
    width: '100%',
    height: 120,
    borderWidth: 1,
  },
  heroCard: {
    borderWidth: 1,
    alignItems: 'center',
  },
  heroText: {
    alignItems: 'center',
  },
  centeredText: {
    textAlign: 'center',
  },
  favouriteButton: {
    alignSelf: 'stretch',
  },
  factsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  factCard: {
    flexGrow: 1,
    flexBasis: '45%',
    minWidth: 140,
    borderWidth: 1,
  },
  factHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionCard: {
    borderWidth: 1,
  },
});
