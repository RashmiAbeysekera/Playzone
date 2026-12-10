import Feather from '@expo/vector-icons/Feather';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { ComponentProps } from 'react';
import React from 'react';

import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { ProfileScreen } from '../features/settings/screens/ProfileScreen';
import { HomeScreen } from '../features/sports/screens/HomeScreen';
import { TeamDetailsScreen } from '../features/sports/screens/TeamDetailsScreen';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import type { HomeStackParamList, MainTabParamList } from '../types/navigation';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_ICONS: Record<keyof MainTabParamList, FeatherIconName> = {
  HomeTab: 'home',
  FavouritesTab: 'heart',
  ProfileTab: 'user',
};

const sharedHeaderOptions = {
  headerStyle: { backgroundColor: colors.surface },
  headerTintColor: colors.text,
  headerTitleStyle: { ...typography.subheading, color: colors.text },
  headerShadowVisible: false,
};

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator
      screenOptions={{
        ...sharedHeaderOptions,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <HomeStack.Screen
        name="HomeMain"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <HomeStack.Screen
        name="TeamDetails"
        component={TeamDetailsScreen}
        options={{ title: 'Team Details' }}
      />
    </HomeStack.Navigator>
  );
}

/**
 * Authenticated application shell with bottom tabs (Home, Favourites, Profile)
 * and a nested Home -> TeamDetails native stack.
 */
export function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...sharedHeaderOptions,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          minHeight: 60,
          paddingBottom: 6,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          ...typography.caption,
        },
        tabBarIcon: ({ color, size }) => (
          <Feather name={TAB_ICONS[route.name]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{ title: 'Home', headerShown: false }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesScreen}
        options={{ title: 'Favourites' }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
}
