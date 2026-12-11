import React, { useCallback, type ReactElement } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
  type ListRenderItemInfo,
} from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';
import type { Team } from '../sportsTypes';
import { TeamCard } from './TeamCard';

export interface TeamListProps {
  teams: Team[];
  onSelectTeam: (teamId: string) => void;
  favouriteIds?: string[];
  onToggleFavourite?: (team: Team) => void;
  ListHeaderComponent?: ReactElement;
  ListEmptyComponent?: ReactElement;
  refreshing?: boolean;
  onRefresh?: () => void;
}

function TeamSeparator() {
  return <View style={styles.separator} />;
}

/**
 * Virtualized FlatList rendering sports TeamCard items with stable keys
 * and smooth scroll performance.
 */
export function TeamList({
  teams,
  onSelectTeam,
  favouriteIds,
  onToggleFavourite,
  ListHeaderComponent,
  ListEmptyComponent,
  refreshing = false,
  onRefresh,
}: TeamListProps) {
  const { theme } = useTheme();
  const { colors, spacing } = theme;

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<Team>) => (
      <TeamCard
        team={item}
        onPress={onSelectTeam}
        isFavourite={favouriteIds ? favouriteIds.includes(item.id) : false}
        onToggleFavourite={onToggleFavourite}
      />
    ),
    [favouriteIds, onSelectTeam, onToggleFavourite]
  );

  const keyExtractor = useCallback((item: Team) => item.id, []);

  return (
    <FlatList
      data={teams}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={ListEmptyComponent}
      ItemSeparatorComponent={TeamSeparator}
      contentContainerStyle={[
        styles.contentContainer,
        {
          paddingHorizontal: spacing.xl,
          paddingBottom: spacing.xxl,
        },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      initialNumToRender={10}
      maxToRenderPerBatch={10}
      windowSize={5}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    flexGrow: 1,
  },
  separator: {
    height: 12,
  },
});
