import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native'; // Core React Native components
import LinearGradient from 'react-native-linear-gradient'; // For background gradients
import { useNavigation, useFocusEffect } from '@react-navigation/native'; // Navigation hooks
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'; // Type for stack navigation prop
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons'; // Icon library

import { useEventStore } from '../store/useEventStore'; // Custom Zustand store for event data
import { useThemeStore } from '../store/useThemeStore'; // Custom Zustand store for theme data
import { gradientFor, cardBg, primaryText, secondaryText, chipBg, dateChipBg } from '../ui/theme'; // Theme-related helper functions
import { Event, RootStackParamList } from '../types'; // Type definitions for Event and navigation parameters

type NavProp = NativeStackNavigationProp<RootStackParamList>; // Define the type for navigation prop

// UpcomingEventsScreen component to display events that are yet to occur
export default function UpcomingEventsScreen() {
  const navigation = useNavigation<NavProp>(); // Get navigation object
  const { events, loadFromSQLite } = useEventStore(); // Get all events and the function to load them from SQLite
  const { theme } = useThemeStore(); // Get current theme from theme store
  const [refreshing, setRefreshing] = React.useState(false); // State for refresh control loading indicator

  // Load events from SQLite when the screen comes into focus
  useFocusEffect(React.useCallback(() => { loadFromSQLite(); }, [loadFromSQLite]));
  // Function to handle pull-to-refresh
  const onRefresh = async () => { setRefreshing(true); await loadFromSQLite(); setRefreshing(false); };

  const today = new Date(); // Get today's date
  // Filter events to get only those that are upcoming (date is today or in the future)
  const upcoming = events.filter(e => new Date(e.date) >= today);

  // Key extractor for FlatList, ensuring unique keys for each item
  const keyExtractor = (item: Event, idx: number) => (item?.id != null ? String(item.id) : `idx-${idx}`);

  // Renders each individual event item in the FlatList
  const renderItem = ({ item }: { item: Event }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: cardBg(theme) }]} // Card styling with theme background
      onPress={() => navigation.navigate('EventDetail', { event: item })} // Navigate to event detail on press
      activeOpacity={0.85} // Opacity when pressed
    >
      <View style={styles.cardHeader}>
        <Text style={[styles.title, { color: primaryText(theme) }]} numberOfLines={1}>{item.title}</Text> {/* Event title */}
        {!!item.category && ( // Show category chip if category exists
          <View style={[styles.chip, { backgroundColor: chipBg(theme) }]}>
            <Text style={[styles.chipText, { color: primaryText(theme) }]}>{item.category}</Text>
          </View>
        )}
      </View>
      <View style={styles.metaRow}>
        {!!item.date && ( // Show date chip if date exists
          <View style={[styles.chip, { backgroundColor: dateChipBg(theme) }]}>
            <MaterialCommunityIcons name="calendar" size={14} color={primaryText(theme)} /> {/* Calendar icon */}
            <Text style={[styles.chipText, { color: primaryText(theme), marginLeft: 6 }]}>{item.date}</Text> {/* Event date */}
          </View>
        )}
      </View>
      {!!item.description && ( // Show description if it exists
        <Text style={[styles.desc, { color: secondaryText(theme) }]} numberOfLines={2}>
          {item.description}
        </Text>
      )}
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={gradientFor(theme)} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.gradient}> {/* Full screen background gradient */}
      <FlatList
        data={upcoming} // Data source for the list (filtered upcoming events)
        renderItem={renderItem} // Function to render each item
        keyExtractor={keyExtractor} // Function to extract unique keys
        contentContainerStyle={styles.listPad} // Padding for list content
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />} // Pull-to-refresh functionality
        ListEmptyComponent={ // Component to show when the list of upcoming events is empty
          <View style={styles.emptyWrap}>
            <MaterialCommunityIcons name="calendar-clock" size={40} color="#fff" /> {/* Empty state icon */}
            <Text style={styles.emptyText}>No upcoming events</Text> {/* Empty state text */}
          </View>
        }
      />
      <TouchableOpacity
        onPress={() => navigation.navigate('EventDetail', { event: undefined })} // Floating action button to add a new event
        style={styles.fab}
        activeOpacity={0.85}
      >
        <MaterialCommunityIcons name="plus" size={28} color="#fff" /> {/* Plus icon */}
      </TouchableOpacity>
    </LinearGradient>
  );
}

// Stylesheet for the components
const styles = StyleSheet.create({
  gradient: { flex: 1 }, // Styles for the background gradient
  listPad: { padding: 16, paddingBottom: 96 }, // Padding for the FlatList content
  card: { borderRadius: 14, padding: 14, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 8, elevation: 2 }, // Styles for each event card
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, // Header section of the card
  title: { fontSize: 16, fontWeight: '700', flex: 1, marginRight: 10 }, // Event title style
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 8 }, // Row for meta information like date
  desc: { marginTop: 8 }, // Event description style
  chip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 }, // Style for category/date chips
  chipText: { fontWeight: '600' }, // Text style inside chips
  fab: { position: 'absolute', right: 16, bottom: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: '#1F6FEB', alignItems: 'center', justifyContent: 'center', elevation: 4 }, // Floating Action Button style
  emptyWrap: { alignItems: 'center', marginTop: 60, gap: 10, paddingHorizontal: 20 }, // Container for empty list message
  emptyText: { color: '#fff', fontWeight: '700', fontSize: 16 }, // Text for empty state
});