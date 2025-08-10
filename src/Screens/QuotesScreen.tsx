// src/Screens/QuotesScreen.tsx
// -----------------------------------------------------------------------------
// Quotes screen
// - Fetches a random quote with a 4s timeout + fallback list
// - Refresh button to get a new quote
// - Themed gradient/card using your theme store
// -----------------------------------------------------------------------------

import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';

import { useThemeStore } from '../store/useThemeStore';
import { gradientFor, cardBg, primaryText, secondaryText } from '../ui/theme';

type Quote = { content: string; author?: string };

// Fallback quotes if network fails or times out
const FALLBACK: Quote[] = [
  { content: 'With the new day comes new strength and new thoughts.', author: 'Eleanor Roosevelt' },
  { content: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { content: 'Action is the foundational key to all success.', author: 'Pablo Picasso' },
  { content: 'Well begun is half done.', author: 'Aristotle' },
  { content: 'Dream big and dare to fail.', author: 'Norman Vaughan' },
];

const pickFallback = () => FALLBACK[Math.floor(Math.random() * FALLBACK.length)];

export default function QuotesScreen() {
  const { theme } = useThemeStore();
  const [quote, setQuote] = useState<Quote>(pickFallback());
  const [loading, setLoading] = useState(false);
  const timedOut = useRef(false);

  // Fetch one random quote with a 4s timeout
  const loadQuote = useCallback(async () => {
    setLoading(true);
    const controller = new AbortController();

    const timeout = setTimeout(() => {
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
      clearTimeout(timeout);
      if (!timedOut.current) setLoading(false);
      timedOut.current = false;
    }
  }, []);

  // Load on first show and whenever this screen regains focus
  useFocusEffect(
    useCallback(() => {
      loadQuote();
    }, [loadQuote])
  );

  return (
    <LinearGradient
      colors={gradientFor(theme)}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradient}
    >
      {/* Main content card */}
      <View style={[styles.card, { backgroundColor: cardBg(theme) }]}>
        {loading ? (
          <ActivityIndicator color={primaryText(theme)} />
        ) : (
          <>
            <Text style={[styles.q, { color: primaryText(theme) }]}>
              “{quote.content}”
            </Text>
            {!!quote.author && (
              <Text style={[styles.a, { color: secondaryText(theme) }]}>
                — {quote.author}
              </Text>
            )}
          </>
        )}

        {/* Refresh button */}
        <TouchableOpacity
          style={[styles.btn, styles.primary]}
          onPress={loadQuote}
          activeOpacity={0.9}
          accessibilityRole="button"
          accessibilityLabel="Load a new quote"
        >
          <Text style={styles.btnText}>New Quote</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1, padding: 16 },
  card: {
    flex: 1,
    borderRadius: 16,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  q: { fontSize: 18, lineHeight: 26, textAlign: 'center' },
  a: { fontSize: 14, textAlign: 'center' },
  btn: { paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12, marginTop: 8 },
  primary: { backgroundColor: '#1F6FEB' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
