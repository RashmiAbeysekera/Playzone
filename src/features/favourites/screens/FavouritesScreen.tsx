import React, { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '../../../components/EmptyState';
import { OfflineBanner } from '../../../components/OfflineBanner';
import { SectionHeader } from '../../../components/SectionHeader';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { colors } from '../../../theme/colors';
import { spacing } from '../../../theme/spacing';
import type { MainTabScreenProps } from '../../../types/navigation';
import { TeamList } from '../../sports/components/TeamList';
import type { Team } from '../../sports/sportsTypes';
import {
  removeFavouriteTeam,
  selectFavouriteIds,
  selectFavouriteTeams,
} from '../favouritesSlice';

/**
 * Displays persisted favourite teams stored in Redux + AsyncStorage.
 * Works fully offline and reuses TeamList / TeamCard.
 */
export function FavouritesScreen({ navigation }: MainTabScreenProps<'FavouritesTab'>) {
  const dispatch = useAppDispatch();
  const favouriteTeams = useAppSelector(selectFavouriteTeams);
  const favouriteIds = useAppSelector(selectFavouriteIds);

  const handleOpenTeam = useCallback(
    (teamId: string) => {
      navigation.navigate('HomeTab', {
        screen: 'TeamDetails',
        params: { teamId },
      });
    },
    [navigation]
  );

  const handleRemoveFavourite = useCallback(
    (team: Team) => {
      dispatch(removeFavouriteTeam(team.id));
    },
    [dispatch]
  );

  const handleDiscoverTeams = useCallback(() => {
    navigation.navigate('HomeTab', { screen: 'HomeMain' });
  }, [navigation]);

  const listHeader = (
    <View style={styles.header}>
      <SectionHeader
        title="Saved Clubs"
        subtitle={`${favouriteTeams.length} ${favouriteTeams.length === 1 ? 'team' : 'teams'} saved offline`}
      />
    </View>
  );

  const emptyComponent = (
    <View style={styles.emptyContainer}>
      <EmptyState
        icon="heart"
        title="No favourite teams yet"
        description="Tap the heart icon on any club in Home or Team Details to keep it available here even when offline."
        actionLabel="Discover Teams"
        onAction={handleDiscoverTeams}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <OfflineBanner />
      <TeamList
        teams={favouriteTeams}
        favouriteIds={favouriteIds}
        onSelectTeam={handleOpenTeam}
        onToggleFavourite={handleRemoveFavourite}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={emptyComponent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  emptyContainer: {
    paddingTop: spacing.lg,
  },
});
