import Feather from '@expo/vector-icons/Feather';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { ComponentProps } from 'react';
import React, { useMemo } from 'react';

import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { ProfileScreen } from '../features/settings/screens/ProfileScreen';
import { HomeScreen } from '../features/sports/screens/HomeScreen';
import { TeamDetailsScreen } from '../features/sports/screens/TeamDetailsScreen';
import { useTheme } from '../theme/ThemeProvider';
import type { HomeStackParamList, MainTabParamList } from '../types/navigation';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_ICONS: Record<keyof MainTabParamList, FeatherIconName> = {
  HomeTab: 'home',
  FavouritesTab: 'heart',
  ProfileTab: 'user',
};

function HomeStackNavigator() {
  const { theme } = useTheme();

  return (
    <HomeStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.text,
        headerTitleStyle: { ...theme.typography.subheading, color: theme.colors.text },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.colors.background },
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
 * and a nested Home -> TeamDetails native stack, dynamically styled via ThemeProvider.
 */
export function MainNavigator() {
  const { theme } = useTheme();

  const sharedHeaderOptions = useMemo(
    () => ({
      headerStyle: { backgroundColor: theme.colors.surface },
      headerTintColor: theme.colors.text,
      headerTitleStyle: { ...theme.typography.subheading, color: theme.colors.text },
      headerShadowVisible: false,
    }),
    [theme]
  );

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...sharedHeaderOptions,
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: 1,
          minHeight: 60,
          paddingBottom: 6,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          ...theme.typography.caption,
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
