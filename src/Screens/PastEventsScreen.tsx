import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import { useEventStore } from '../store/useEventStore';
import { useThemeStore } from '../store/useThemeStore';
import {
  gradientFor,
  cardBg,
  primaryText,
  secondaryText,
  chipBg,
  dateChipBg,
} from '../ui/theme';
import { Event, RootStackParamList } from '../types';

// Navigation type for pushing EventDetail
type NavProp = NativeStackNavigationProp<RootStackParamList>;

/**
 * PastEventsScreen
 * Shows events whose date is before "today".
 */
export default function PastEventsScreen() {
  const navigation = useNavigation<NavProp>();
  const { events, loadFromSQLite } = useEventStore();
  const { theme } = useThemeStore();
  const [refreshing, setRefreshing] = React.useState(false);

  // Normalize "today" at 00:00 to avoid TZ/time-of-day edge cases
  const todayStart = React.useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  // Reload from SQLite whenever the screen gains focus
  useFocusEffect(
    React.useCallback(() => {
      loadFromSQLite();
    }, [loadFromSQLite]),
  );

  // Pull-to-refresh
  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadFromSQLite();
    setRefreshing(false);
  }, [loadFromSQLite]);

  // Filter just past events (strictly before today)
  const past = React.useMemo(
    () => events.filter((e) => new Date(e.date) < todayStart),
    [events, todayStart],
  );

  // Stable keys for FlatList
  const keyExtractor = React.useCallback(
    (item: Event, idx: number) =>
      item?.id != null ? String(item.id) : `idx-${idx}`,
    [],
  );

  // Render a single past event card
  const renderItem = React.useCallback(
    ({ item }: { item: Event }) => (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: cardBg(theme) }]}
        onPress={() => navigation.navigate('EventDetail', { event: item })}
        activeOpacity={0.85}
      >
        {/* Title + category chip */}
        <View style={styles.cardHeader}>
          <Text
            style={[styles.title, { color: primaryText(theme) }]}
            numberOfLines={1}
          >
            {item.title}
          </Text>

          {!!item.category && (
            <View style={[styles.chip, { backgroundColor: chipBg(theme) }]}>
              <Text style={[styles.chipText, { color: primaryText(theme) }]}>
                {item.category}
              </Text>
            </View>
          )}
        </View>

        {/* Date chip */}
        <View style={styles.metaRow}>
          {!!item.date && (
            <View style={[styles.chip, { backgroundColor: dateChipBg(theme) }]}>
              <MaterialCommunityIcons
                name="calendar"
                size={14}
                color={primaryText(theme)}
              />
              <Text
                style={[
                  styles.chipText,
                  { color: primaryText(theme), marginLeft: 6 },
                ]}
              >
                {item.date}
              </Text>
            </View>
          )}
        </View>

        {/* Optional description */}
        {!!item.description && (
          <Text
            style={[styles.desc, { color: secondaryText(theme) }]}
            numberOfLines={2}
          >
            {item.description}
          </Text>
        )}
      </TouchableOpacity>
    ),
    [navigation, theme],
  );

  return (
    <LinearGradient
      colors={gradientFor(theme)}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradient}
    >
      <FlatList
        data={past}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listPad}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <MaterialCommunityIcons name="history" size={40} color="#fff" />
            <Text style={styles.emptyText}>No past events</Text>
          </View>
        }
      />

      {/* Floating Action Button (add new event) */}
      <TouchableOpacity
        onPress={() => navigation.navigate('EventDetail', { event: undefined })}
        style={styles.fab}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Add event"
      >
        <MaterialCommunityIcons name="plus" size={28} color="#fff" />
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  listPad: { padding: 16, paddingBottom: 96 },

  card: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: 16, fontWeight: '700', flex: 1, marginRight: 10 },

  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 8 },

  desc: { marginTop: 8 },

  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  chipText: { fontWeight: '600' },

  fab: {
    position: 'absolute',
    right: 16,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1F6FEB',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },

  emptyWrap: { alignItems: 'center', marginTop: 60, gap: 10, paddingHorizontal: 20 },
  emptyText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
