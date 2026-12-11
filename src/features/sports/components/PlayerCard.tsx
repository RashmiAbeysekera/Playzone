import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';
import type { Player } from '../sportsTypes';
import { RemoteBadgeImage } from './RemoteBadgeImage';

export interface PlayerCardProps {
  player: Player;
}

/**
 * Compact squad member row displaying avatar fallback, name, position, nationality,
 * and optional jersey number.
 */
export const PlayerCard = memo(function PlayerCard({ player }: PlayerCardProps) {
  const { theme } = useTheme();
  const { colors, radii, spacing, typography } = theme;
  const avatarUri = player.cutoutUrl ?? player.thumbUrl;
  const metaParts = [player.position, player.nationality].filter(Boolean);

  return (
    <View
      style={[
        styles.card,
        {
          gap: spacing.md,
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radii.md,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.md,
        },
      ]}
    >
      <RemoteBadgeImage
        uri={avatarUri}
        size={46}
        fallbackIcon="user"
        circular
      />
      <View style={styles.info}>
        <Text numberOfLines={1} style={[typography.label, { color: colors.text }]}>
          {player.name}
        </Text>
        <Text numberOfLines={1} style={[typography.caption, { color: colors.textSecondary }]}>
          {metaParts.length > 0 ? metaParts.join(' · ') : 'Squad member'}
        </Text>
      </View>
      {player.jerseyNumber ? (
        <View
          style={[
            styles.numberBadge,
            {
              backgroundColor: colors.accentMuted,
              borderColor: colors.accent,
              borderRadius: radii.pill,
              paddingHorizontal: spacing.sm,
              paddingVertical: spacing.xs,
            },
          ]}
        >
          <Text style={[typography.caption, { color: colors.text }]}>
            #{player.jerseyNumber}
          </Text>
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  numberBadge: {
    borderWidth: 1,
  },
});
