import Feather from '@expo/vector-icons/Feather';
import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../theme/colors';
import { layout, radii, spacing } from '../../../theme/spacing';
import { typography } from '../../../theme/typography';
import type { Team } from '../sportsTypes';
import { RemoteBadgeImage } from './RemoteBadgeImage';

export interface TeamCardProps {
  team: Team;
  onPress: (teamId: string) => void;
  isFavourite?: boolean;
  onToggleFavourite?: (team: Team) => void;
}

/**
 * Sports team discovery card displaying logo, name, country, and Day 3 favourite hook.
 * Navigates using only the team ID.
 */
export const TeamCard = memo(function TeamCard({
  team,
  onPress,
  isFavourite = false,
  onToggleFavourite,
}: TeamCardProps) {
  const imageUri = team.badgeUrl ?? team.logoUrl;
  const secondaryLine = team.stadium
    ? `${team.country} · ${team.stadium}`
    : team.country;

  return (
    <Pressable
      onPress={() => onPress(team.id)}
      accessibilityRole="button"
      accessibilityLabel={`Open details for ${team.name}`}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <RemoteBadgeImage uri={imageUri} size={52} fallbackIcon="shield" />

      <View style={styles.info}>
        <Text numberOfLines={1} style={styles.name}>
          {team.name}
        </Text>
        <Text numberOfLines={1} style={styles.meta}>
          {secondaryLine}
        </Text>
        <Text numberOfLines={1} style={styles.league}>
          {team.league}
        </Text>
      </View>

      {onToggleFavourite ? (
        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            onToggleFavourite(team);
          }}
          accessibilityRole="button"
          accessibilityLabel={
            isFavourite
              ? `Remove ${team.name} from favourites`
              : `Favourite ${team.name} (persistence in Day 3)`
          }
          style={({ pressed }) => [styles.favouriteButton, pressed && styles.cardPressed]}
        >
          <Feather
            name="heart"
            size={18}
            color={isFavourite ? colors.accent : colors.textSecondary}
          />
        </Pressable>
      ) : null}

      <Feather name="chevron-right" size={18} color={colors.textSecondary} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
  },
  cardPressed: {
    backgroundColor: colors.surfaceElevated,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    ...typography.subheading,
    color: colors.text,
  },
  meta: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  league: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  favouriteButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
  },
});
