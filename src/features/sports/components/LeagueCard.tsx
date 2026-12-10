import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../theme/colors';
import { layout, radii, spacing } from '../../../theme/spacing';
import { typography } from '../../../theme/typography';
import type { League } from '../sportsTypes';
import { RemoteBadgeImage } from './RemoteBadgeImage';

export interface LeagueCardProps {
  league: League;
  selected: boolean;
  onSelect: (league: League) => void;
}

/**
 * Selectable horizontal league card with badge fallback and maroon active styling.
 */
export const LeagueCard = memo(function LeagueCard({
  league,
  selected,
  onSelect,
}: LeagueCardProps) {
  return (
    <Pressable
      onPress={() => onSelect(league)}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${league.name} (${league.sport})`}
      style={({ pressed }) => [
        styles.card,
        selected && styles.cardSelected,
        pressed && styles.cardPressed,
      ]}
    >
      <RemoteBadgeImage
        uri={league.badgeUrl}
        size={40}
        fallbackIcon="award"
        circular
      />
      <View style={styles.textGroup}>
        <Text
          numberOfLines={1}
          style={[styles.name, selected && styles.nameSelected]}
        >
          {league.name}
        </Text>
        <Text numberOfLines={1} style={styles.sport}>
          {league.sport}
        </Text>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    minHeight: layout.minTouchTarget + 12,
    minWidth: 185,
    maxWidth: 230,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  cardSelected: {
    backgroundColor: colors.accentMuted,
    borderColor: colors.accent,
  },
  cardPressed: {
    opacity: 0.85,
  },
  textGroup: {
    flex: 1,
    gap: 2,
  },
  name: {
    ...typography.label,
    color: colors.text,
  },
  nameSelected: {
    color: colors.text,
  },
  sport: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
