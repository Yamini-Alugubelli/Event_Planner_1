import { create } from 'zustand'; // Imports 'create' from Zustand, a state management library

// Defines the shape of the theme store's state and actions
type ThemeState = {
  theme: 'light' | 'dark'; // The current theme, either 'light' or 'dark'
  toggle: () => void; // Action to switch between light and dark themes
  setTheme: (t: 'light' | 'dark') => void; // Action to explicitly set the theme
};

// Creates the Zustand store for managing the application's theme
export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: 'light', // Initial theme is set to 'light'

  // Action to toggle the theme: if current is 'light', switch to 'dark', else switch to 'light'
  toggle: () => set({ theme: get().theme === 'light' ? 'dark' : 'light' }),

  // Action to explicitly set the theme to a given value ('light' or 'dark')
  setTheme: (t) => set({ theme: t }),
}));