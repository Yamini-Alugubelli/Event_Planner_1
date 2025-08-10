import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'; // Bottom tab navigator
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons'; // Icons

// Event list sub-screens
import AllEventsScreen from './AllEventsScreen';
import UpcomingEventsScreen from './UpcomingEventsScreen';
import PastEventsScreen from './PastEventsScreen';

// NOTE: If your App.tsx already defines a Tab navigator (e.g., EventsTabs),
// keep only ONE of them to avoid duplicate navigators.

const Tab = createBottomTabNavigator();

/**
 * Bottom tabs for the three event lists:
 * - All
 * - Upcoming
 * - Past
 */
export default function EventListScreen() {
  return (
    <Tab.Navigator
      // General tab options
      screenOptions={{
        headerShown: false,       // hide per-screen header (Drawer/Stack may have it)
        tabBarShowLabel: true,    // show tab labels
      }}
    >
      {/* All events */}
      <Tab.Screen
        name="All"
        component={AllEventsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="format-list-bulleted"
              color={color}
              size={size}
            />
          ),
        }}
      />

      {/* Upcoming events */}
      <Tab.Screen
        name="Upcoming"
        component={UpcomingEventsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="calendar-clock"
              color={color}
              size={size}
            />
          ),
        }}
      />

      {/* Past events */}
      <Tab.Screen
        name="Past"
        component={PastEventsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="history"
              color={color}
              size={size}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
