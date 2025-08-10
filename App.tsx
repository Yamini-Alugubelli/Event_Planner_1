// App.tsx
// -----------------------------------------------------------------------------
// Entry for Event Planner. Sets up Drawer (root), Stack (Events area), and Tabs
// (All / Upcoming / Past). Initializes SQLite on mount.
// -----------------------------------------------------------------------------

import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// Screens
import HomeScreen from './src/Screens/HomeScreen';
import AllEventsScreen from './src/Screens/AllEventsScreen';
import UpcomingEventsScreen from './src/Screens/UpcomingEventsScreen';
import PastEventsScreen from './src/Screens/PastEventsScreen';
import SettingsScreen from './src/Screens/SettingsScreen';
import EventDetailScreen from './src/Screens/EventDetailsScreen';
import QuotesScreen from './src/Screens/QuotesScreen';

// Local DB bootstrap
import { initDB } from './src/db/sqlite';

// Navigator factories. Each call returns a typed Navigator component.
const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

/**
 * Tabs under “Events”.
 * - All: shows every event
 * - Upcoming: future-dated events
 * - Past: already-occurred events
 */
function EventsTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen
        name="All"
        component={AllEventsScreen}
        options={{
          // Icon for the "All" tab
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="format-list-bulleted" color={color} size={size} />
          ),
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Upcoming"
        component={UpcomingEventsScreen}
        options={{
          // Icon for the "Upcoming" tab
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="calendar-clock" color={color} size={size} />
          ),
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Past"
        component={PastEventsScreen}
        options={{
          // Icon for the "Past" tab
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="history" color={color} size={size} />
          ),
          headerShown: false,
        }}
      />
    </Tab.Navigator>
  );
}

/**
 * Stack for the Events area:
 * - EventTabs (the tab navigator above)
 * - EventDetail (add/edit screen)
 */
function EventsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="EventTabs"
        component={EventsTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="EventDetail"
        component={EventDetailScreen}
        options={{ title: 'Event Details' }}
      />
    </Stack.Navigator>
  );
}

/**
 * Root Drawer
 * - Home (brand + quote)
 * - Events (stack with tabs + detail)
 * - Quotes (standalone quote fetcher)
 * - Settings (dark theme toggle, Firebase sync)
 */
function Root() {
  return (
    <Drawer.Navigator initialRouteName="Home">
      <Drawer.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Home',
          // Drawer icon
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home" color={color} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="Events"
        component={EventsStack}
        options={{
          title: 'Events',
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="calendar" color={color} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="Quotes"
        component={QuotesScreen}
        options={{
          title: 'Motivational Quotes',
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="message-text" color={color} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Settings',
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="cog" color={color} size={size} />
          ),
        }}
      />
    </Drawer.Navigator>
  );
}

/**
 * App entry point.
 * - Initializes the SQLite database once on mount.
 * - Hosts NavigationContainer which manages navigation state.
 */
export default function App() {
  useEffect(() => {
    // Ensure the events table exists before any screen tries to read/write.
    initDB();
  }, []);

  return (
    <NavigationContainer>
      {/* Root drawer wraps all other navigators */}
      <Root />
    </NavigationContainer>
  );
}
