import Feather from '@expo/vector-icons/Feather';
import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';
import type { Team } from '../sportsTypes';
import { RemoteBadgeImage } from './RemoteBadgeImage';

export interface TeamCardProps {
  team: Team;
  onPress: (teamId: string) => void;
  isFavourite?: boolean;
  onToggleFavourite?: (team: Team) => void;
}

/**
 * Sports team discovery card displaying logo, name, country, and persisted favourite toggle.
 * Navigates using only the team ID.
 */
export const TeamCard = memo(function TeamCard({
  team,
  onPress,
  isFavourite = false,
  onToggleFavourite,
}: TeamCardProps) {
  const { theme } = useTheme();
  const { colors, layout, radii, spacing, typography } = theme;
  const imageUri = team.badgeUrl ?? team.logoUrl;
  const secondaryLine = team.stadium
    ? `${team.country} · ${team.stadium}`
    : team.country;

  return (
    <Pressable
      onPress={() => onPress(team.id)}
      accessibilityRole="button"
      accessibilityLabel={`Open details for ${team.name}`}
      style={({ pressed }) => [
        styles.card,
        {
          gap: spacing.md,
          backgroundColor: pressed ? colors.elevatedSurface : colors.surface,
          borderColor: colors.border,
          borderRadius: radii.lg,
          paddingHorizontal: spacing.base,
          paddingVertical: spacing.md,
        },
      ]}
    >
      <RemoteBadgeImage uri={imageUri} size={52} fallbackIcon="shield" />

      <View style={styles.info}>
        <Text numberOfLines={1} style={[typography.subheading, { color: colors.text }]}>
          {team.name}
        </Text>
        <Text numberOfLines={1} style={[typography.bodySmall, { color: colors.textSecondary }]}>
          {secondaryLine}
        </Text>
        <Text numberOfLines={1} style={[typography.caption, { color: colors.textSecondary }]}>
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
          accessibilityState={{ selected: isFavourite }}
          accessibilityLabel={
            isFavourite
              ? `Remove ${team.name} from favourites`
              : `Add ${team.name} to favourites`
          }
          style={({ pressed }) => [
            styles.favouriteButton,
            {
              width: layout.minTouchTarget,
              height: layout.minTouchTarget,
              borderRadius: radii.pill,
              backgroundColor: isFavourite ? colors.accentMuted : 'transparent',
              opacity: pressed ? 0.75 : 1,
            },
          ]}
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
    borderWidth: 1,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  favouriteButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
