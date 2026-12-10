import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../theme/colors';
import { radii, spacing } from '../../../theme/spacing';
import { typography } from '../../../theme/typography';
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
  const avatarUri = player.cutoutUrl ?? player.thumbUrl;
  const metaParts = [player.position, player.nationality].filter(Boolean);

  return (
    <View style={styles.card}>
      <RemoteBadgeImage
        uri={avatarUri}
        size={46}
        fallbackIcon="user"
        circular
      />
      <View style={styles.info}>
        <Text numberOfLines={1} style={styles.name}>
          {player.name}
        </Text>
        <Text numberOfLines={1} style={styles.meta}>
          {metaParts.length > 0 ? metaParts.join(' · ') : 'Squad member'}
        </Text>
      </View>
      {player.jerseyNumber ? (
        <View style={styles.numberBadge}>
          <Text style={styles.numberText}>#{player.jerseyNumber}</Text>
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    ...typography.label,
    color: colors.text,
  },
  meta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  numberBadge: {
    backgroundColor: colors.accentMuted,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  numberText: {
    ...typography.caption,
    color: colors.text,
  },
});
