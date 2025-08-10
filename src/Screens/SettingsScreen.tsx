import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import { useEventStore } from '../store/useEventStore';
import { useThemeStore } from '../store/useThemeStore';
import { gradientFor, cardBg, primaryText } from '../ui/theme';

// Settings screen: theme toggle + Firebase sync actions
export default function SettingsScreen() {
  const { pushToFirebase, pullFromFirebase } = useEventStore();

  const { theme, toggle } = useThemeStore();
  const isDark = theme === 'dark';

  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  // Helper to run async actions with loading + result message
  const run = async (label: string, fn: () => Promise<void>, ok: string, fail: string) => {
    try {
      setBusy(label);
      await fn();
      setMessage(ok);
    } catch {
      setMessage(fail);
    } finally {
      setBusy(null);
      // Optional: auto-clear message after 3s
      setTimeout(() => setMessage(''), 3000);
    }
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
        <Text style={[styles.header, { color: primaryText(theme) }]}>Settings</Text>

        {/* Dark theme toggle */}
        <ActionButton
          label={isDark ? 'Disable Dark Theme' : 'Enable Dark Theme'}
          icon={isDark ? 'weather-sunny' : 'weather-night'}
          onPress={toggle}
        />

        {/* Sync to Firebase */}
        <ActionButton
          label="Sync to Firebase"
          icon="cloud-upload-outline"
          disabled={!!busy}
          loading={busy === 'sync'}
          onPress={() =>
            run('sync', pushToFirebase, 'Events synced to Firebase!', 'Sync failed.')
          }
        />

        {/* Fetch from Firebase */}
        <ActionButton
          label="Fetch from Firebase"
          icon="cloud-download-outline"
          disabled={!!busy}
          loading={busy === 'fetch'}
          onPress={() =>
            run('fetch', pullFromFirebase, 'Events fetched from Firebase!', 'Fetch failed.')
          }
        />

        {!!message && (
          <Text style={[styles.message, { color: primaryText(theme) }]}>{message}</Text>
        )}
      </View>
    </LinearGradient>
  );
}

// Reusable action button (icon + label, with loading state)
function ActionButton({
  label,
  icon,
  onPress,
  disabled,
  loading,
}: {
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap; // type-safe icon name
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <TouchableOpacity
      style={[styles.btn, disabled && styles.btnDisabled]}
      activeOpacity={0.85}
      disabled={disabled}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <>
          <MaterialCommunityIcons name={icon} size={20} color="#fff" style={{ marginRight: 10 }} />
          <Text style={styles.btnText}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1, padding: 16 },
  card: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  header: { position: 'absolute', top: 18, left: 18, fontSize: 18, fontWeight: '800' },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#1F6FEB',
  },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  message: { textAlign: 'center', marginTop: 8 },
});
