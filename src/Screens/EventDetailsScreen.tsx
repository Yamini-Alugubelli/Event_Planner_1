import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Platform } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Picker } from '@react-native-picker/picker';

import { useEventStore } from '../store/useEventStore';
import { useThemeStore } from '../store/useThemeStore';
import { gradientFor, cardBg, primaryText, secondaryText } from '../ui/theme';
import { Event, RootStackParamList, Category } from '../types';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'EventDetail'>;
type RtProp  = RouteProp<RootStackParamList, 'EventDetail'>;

const CATEGORIES: Category[] = ['Personal', 'Work', 'School', 'Others'];

export default function EventDetailScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RtProp>();
  const existing = route.params?.event;

  const { theme } = useThemeStore();
  const { addEvent, updateEvent, deleteEvent } = useEventStore();

  // Form state
  const [form, setForm] = useState<Event>({
    id: existing?.id,
    title: existing?.title ?? '',
    description: existing?.description ?? '',
    date: existing?.date ?? '',
    category: (existing?.category as Category) ?? 'Personal',
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  });
  const [showDate, setShowDate] = useState(false);

  const isEditing = useMemo(() => form.id != null, [form.id]);
  const onChange = (patch: Partial<Event>) => setForm((f) => ({ ...f, ...patch }));
  const toIsoDate = (d: Date) => d.toISOString().slice(0, 10);

  const onSave = async () => {
    const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(form.date ?? '');
    if (!form.title?.trim() || !dateOk) {
      Alert.alert('Invalid data', 'Please enter a Title and a valid Date (YYYY-MM-DD).');
      return;
    }
    try {
      if (isEditing) {
        await updateEvent(form);
      } else {
        await addEvent({ ...form, id: undefined, createdAt: new Date().toISOString() } as Event);
      }
      navigation.goBack();
    } catch {
      Alert.alert('Error', 'Failed to save the event.');
    }
  };

  const onDelete = async () => {
    if (form.id == null) return;
    Alert.alert('Delete Event', 'Are you sure you want to delete this event?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteEvent(form.id!);
            navigation.goBack();
          } catch {
            Alert.alert('Error', 'Failed to delete the event.');
          }
        },
      },
    ]);
  };

  return (
    <LinearGradient
      colors={gradientFor(theme)}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradient}
    >
      {/* Main content card */}
      <View style={[styles.card, { backgroundColor: cardBg(theme) }]}>
        <Text style={[styles.header, { color: primaryText(theme) }]}>
          {isEditing ? 'Edit Event' : 'New Event'}
        </Text>

        {/* Title */}
        <Text style={[styles.label, { color: primaryText(theme) }]}>Title</Text>
        <TextInput
          style={[styles.input, { color: primaryText(theme) }]}
          placeholder="Event title"
          placeholderTextColor={secondaryText(theme)}
          value={form.title}
          onChangeText={(v) => onChange({ title: v })}
        />

        {/* Description */}
        <Text style={[styles.label, { color: primaryText(theme) }]}>Description</Text>
        <TextInput
          style={[styles.input, styles.multiline, { color: primaryText(theme) }]}
          placeholder="Add details…"
          placeholderTextColor={secondaryText(theme)}
          value={form.description ?? ''}
          onChangeText={(v) => onChange({ description: v })}
          multiline
        />

        {/* Date */}
        <Text style={[styles.label, { color: primaryText(theme) }]}>Date</Text>
        <TouchableOpacity style={styles.dateField} onPress={() => setShowDate(true)}>
          <MaterialCommunityIcons name="calendar" size={18} color={primaryText(theme)} />
          <Text style={[styles.dateText, { color: primaryText(theme) }]}>
            {form.date || 'Select Date'}
          </Text>
        </TouchableOpacity>

        {showDate && (
          <DateTimePicker
            value={form.date ? new Date(form.date) : new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            onChange={(e: DateTimePickerEvent, d?: Date) => {
              setShowDate(false);
              if (d) onChange({ date: toIsoDate(d) });
            }}
          />
        )}

        {/* Category */}
        <Text style={[styles.label, { color: primaryText(theme) }]}>Category</Text>
        <View style={styles.pickerWrap}>
          <Picker
            selectedValue={form.category}
            onValueChange={(v: Category) => onChange({ category: v })}
            dropdownIconColor={primaryText(theme)}
            style={{ color: primaryText(theme) }}
          >
            {CATEGORIES.map((c) => (
              <Picker.Item key={c} label={c} value={c} />
            ))}
          </Picker>
        </View>

        {/* Actions */}
        <View style={styles.row}>
          <TouchableOpacity style={[styles.btn, styles.save]} onPress={onSave} activeOpacity={0.9}>
            <Text style={styles.btnText}>Save</Text>
          </TouchableOpacity>
          {isEditing && (
            <TouchableOpacity style={[styles.btn, styles.delete]} onPress={onDelete} activeOpacity={0.9}>
              <Text style={styles.btnText}>Delete</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1, padding: 16 },
  card: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  header: { fontSize: 18, fontWeight: '800', marginBottom: 8 },
  label: { fontWeight: '700', marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.4)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  multiline: { minHeight: 72, textAlignVertical: 'top' },
  dateField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.4)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  dateText: { fontSize: 15 },
  pickerWrap: {
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.4)',
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  row: { flexDirection: 'row', gap: 12, marginTop: 8 },
  btn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  save: { backgroundColor: '#1F6FEB' },
  delete: { backgroundColor: '#EF4444' },
  btnText: { color: '#fff', fontWeight: '700' },
});
