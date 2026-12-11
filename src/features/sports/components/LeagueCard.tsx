import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';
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
  const { theme } = useTheme();
  const { colors, layout, radii, spacing, typography } = theme;

  return (
    <Pressable
      onPress={() => onSelect(league)}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${league.name} (${league.sport})`}
      style={({ pressed }) => [
        styles.card,
        {
          minHeight: layout.minTouchTarget + 12,
          gap: spacing.md,
          backgroundColor: selected ? colors.accentMuted : colors.surface,
          borderColor: selected ? colors.accent : colors.border,
          borderRadius: radii.md,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
        },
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
        <Text numberOfLines={1} style={[typography.label, { color: colors.text }]}>
          {league.name}
        </Text>
        <Text numberOfLines={1} style={[typography.caption, { color: colors.textSecondary }]}>
          {league.sport}
        </Text>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    minWidth: 185,
    maxWidth: 230,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  cardPressed: {
    opacity: 0.85,
  },
  textGroup: {
    flex: 1,
    gap: 2,
  },
});
