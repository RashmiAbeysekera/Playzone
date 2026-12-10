import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import React, { useCallback, useEffect, useState } from 'react';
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
import { SectionHeader } from '../../../components/SectionHeader';
import { colors } from '../../../theme/colors';
import { radii, spacing } from '../../../theme/spacing';
import { typography } from '../../../theme/typography';
import type { HomeStackScreenProps } from '../../../types/navigation';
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
  return (
    <View style={styles.factCard}>
      <View style={styles.factHeader}>
        <Feather name={icon} size={14} color={colors.accent} />
        <Text style={styles.factLabel}>{label}</Text>
      </View>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

/**
 * Team details screen displaying full club metadata and squad players fetched via RTK Query
 * using strictly the `teamId` route parameter.
 */
export function TeamDetailsScreen({
  route,
  navigation,
}: HomeStackScreenProps<'TeamDetails'>) {
  const { teamId } = route.params;
  const [failedBannerUri, setFailedBannerUri] = useState<string | null>(null);
  const [isFavouritePreview, setIsFavouritePreview] = useState(false);

  const {
    data: team,
    isLoading: isTeamLoading,
    isFetching: isTeamFetching,
    isError: isTeamError,
    error: teamError,
    refetch: refetchTeam,
  } = useGetTeamByIdQuery(teamId);

  const {
    data: players = [],
    isLoading: isPlayersLoading,
    isError: isPlayersError,
    error: playersError,
    refetch: refetchPlayers,
  } = useGetPlayersByTeamQuery(teamId);

  useEffect(() => {
    if (team?.name) {
      navigation.setOptions({ title: team.name });
    }
  }, [navigation, team?.name]);

  const handleRefresh = useCallback(() => {
    void refetchTeam();
    void refetchPlayers();
  }, [refetchPlayers, refetchTeam]);

  if (isTeamLoading) {
    return <LoadingIndicator fullScreen message="Loading team details..." />;
  }

  if (isTeamError) {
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
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <View style={styles.emptyWrapper}>
          <EmptyState
            icon="shield"
            title="Team not found"
            description={`No team details were returned for ID ${teamId}.`}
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
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isTeamFetching && !isTeamLoading}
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
            style={styles.banner}
          />
        ) : null}

        <View style={styles.heroCard}>
          <RemoteBadgeImage uri={imageUri} size={88} fallbackIcon="shield" />
          <View style={styles.heroText}>
            <Text style={styles.teamName}>{team.name}</Text>
            <Text style={styles.teamSubtitle}>
              {[team.shortName, formedLine].filter(Boolean).join(' · ') || team.league}
            </Text>
          </View>

          <AppButton
            title={isFavouritePreview ? 'Favourited (Day 3 Preview)' : 'Add to Favourites'}
            leftIcon="heart"
            variant={isFavouritePreview ? 'primary' : 'secondary'}
            onPress={() => setIsFavouritePreview((prev) => !prev)}
            style={styles.favouriteButton}
          />
          <Text style={styles.day3Hint}>
            Offline favourite persistence will be enabled in Day 3.
          </Text>
        </View>

        <View style={styles.factsGrid}>
          <FactItem icon="globe" label="Country" value={team.country} />
          <FactItem icon="activity" label="Sport" value={team.sport} />
          <FactItem icon="award" label="League" value={team.league} />
          <FactItem icon="map-pin" label="Stadium" value={stadiumDisplay} />
        </View>

        <View style={styles.sectionCard}>
          <SectionHeader title="Club Overview" />
          <Text style={styles.description}>
            {team.description ?? 'No club description is available from TheSportsDB.'}
          </Text>
        </View>

        <View style={styles.playersSection}>
          <SectionHeader
            title="Squad & Key Personnel"
            subtitle={
              players.length > 0
                ? `${players.length} profiles from TheSportsDB free tier`
                : 'Provided by TheSportsDB where supported'
            }
          />

          {isPlayersLoading ? (
            <LoadingIndicator message="Loading squad..." />
          ) : isPlayersError ? (
            <ErrorView
              title="Could not load players"
              message={getSportsErrorMessage(playersError)}
              onRetry={refetchPlayers}
            />
          ) : players.length === 0 ? (
            <EmptyState
              icon="users"
              title="No squad data available"
              description="TheSportsDB free tier did not return player profiles for this team."
            />
          ) : (
            <View style={styles.playerList}>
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
    backgroundColor: colors.background,
  },
  emptyWrapper: {
    flex: 1,
    padding: spacing.xl,
    justifyContent: 'center',
  },
  scrollContent: {
    padding: spacing.xl,
    gap: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  banner: {
    width: '100%',
    height: 120,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  heroText: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  teamName: {
    ...typography.heading,
    color: colors.text,
    textAlign: 'center',
  },
  teamSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  favouriteButton: {
    alignSelf: 'stretch',
  },
  day3Hint: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  factsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  factCard: {
    flexGrow: 1,
    flexBasis: '45%',
    minWidth: 140,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.base,
    gap: spacing.xs,
  },
  factHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  factLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  factValue: {
    ...typography.label,
    color: colors.text,
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.xl,
    gap: spacing.md,
  },
  description: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  playersSection: {
    gap: spacing.md,
  },
  playerList: {
    gap: spacing.sm,
  },
});
