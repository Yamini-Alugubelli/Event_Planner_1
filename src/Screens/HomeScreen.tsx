// src/Screens/HomeScreen.tsx
// -----------------------------------------------------------------------------
// Home screen for Event Planner
// - Shows brand logo + title
// - Fetches a motivational quote (with fallback + timeout)
// - Button to navigate to Events
// - Supports light/dark gradient via theme store
// -----------------------------------------------------------------------------

import React, { useRef, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { DrawerNavigationProp } from '@react-navigation/drawer';
import LinearGradient from 'react-native-linear-gradient';

import { DrawerParamList } from '../types';
import { useThemeStore } from '../store/useThemeStore';
import { gradientFor, cardBg, primaryText, secondaryText } from '../ui/theme';

// Drawer navigation type: this screen lives in the Drawer and navigates to "Events"
type NavProp = DrawerNavigationProp<DrawerParamList, 'Home'>;

// Quote shape for local state
type Quote = { content: string; author?: string };

// Fallback quotes used if network fetch fails or times out
const FALLBACK: Quote[] = [
  { content: 'With the new day comes new strength and new thoughts.', author: 'Eleanor Roosevelt' },
  { content: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { content: 'Action is the foundational key to all success.', author: 'Pablo Picasso' },
  { content: 'Well begun is half done.', author: 'Aristotle' },
  { content: 'Dream big and dare to fail.', author: 'Norman Vaughan' },
];

// Pick a random fallback quote
const pickFallback = () => FALLBACK[Math.floor(Math.random() * FALLBACK.length)];

export default function HomeScreen() {
  const navigation = useNavigation<NavProp>();
  const { theme } = useThemeStore();

  // Quote state (initialize with one fallback so UI isn't empty)
  const [quote, setQuote] = useState<Quote>(pickFallback());
  const [loading, setLoading] = useState(true);

  // Tracks if the last fetch timed out; helps avoid flipping loading oddly after abort
  const timedOut = useRef(false);

  // Fetch a random quote with a 4s timeout + graceful fallback
  const loadQuote = useCallback(async () => {
    setLoading(true);
    const controller = new AbortController();

    // Abort fetch after 4 seconds to keep the UI snappy
    const t = setTimeout(() => {
      timedOut.current = true;
      controller.abort();
      setLoading(false);
    }, 4000);

    try {
      const r = await fetch('https://api.quotable.io/random', { signal: controller.signal });
      const d = await r.json();
      if (d?.content) setQuote({ content: d.content, author: d.author });
      else setQuote(pickFallback());
    } catch {
      setQuote(pickFallback());
    } finally {
      clearTimeout(t);
      if (!timedOut.current) setLoading(false);
      timedOut.current = false;
    }
  }, []);

  // Re-fetch quote whenever the Home screen gains focus (also runs on first show)
  useFocusEffect(useCallback(() => {
    loadQuote();
  }, [loadQuote]));

  return (
    <LinearGradient
      colors={gradientFor(theme)}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradient}
    >
      {/* Brand header: logo + title */}
      <View style={styles.header}>
        <Image
          source={require('../../assets/images/logo.png')}
          style={styles.logo}
          resizeMode="contain"
          accessibilityRole="image"
          accessibilityLabel="Event Planner logo"
        />
        <Text style={styles.title}>Event Planner</Text>
      </View>

      {/* Quote card */}
      <View style={[styles.card, { backgroundColor: cardBg(theme) }]}>
        <Text style={[styles.quoteText, { color: primaryText(theme) }]}>
          {loading ? 'Loading quote…' : `“${quote.content}”`}
        </Text>

        {!!quote.author && !loading && (
          <Text style={[styles.author, { color: secondaryText(theme) }]}>— {quote.author}</Text>
        )}

        {/* Primary CTA: go to Events */}
        <TouchableOpacity
          style={[styles.button, styles.primary]}
          activeOpacity={0.9}
          onPress={() => navigation.navigate('Events')}
          accessibilityRole="button"
          accessibilityLabel="View Events"
        >
          <Text style={styles.primaryText}>View Events</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1, paddingHorizontal: 20, paddingTop: 48, paddingBottom: 32 },
  header: { alignItems: 'center', gap: 10, marginBottom: 24 },
  logo: { width: 140, height: 140 },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowRadius: 6,
  },
  card: {
    flex: 1,
    borderRadius: 16,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  quoteText: { fontSize: 18, lineHeight: 26, textAlign: 'center', marginBottom: 8 },
  author: { fontSize: 14, textAlign: 'center', marginBottom: 24 },
  button: { paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12, marginTop: 20 },
  primary: { backgroundColor: '#1F6FEB' },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
