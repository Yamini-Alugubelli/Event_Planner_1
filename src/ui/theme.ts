export type AppTheme = 'light' | 'dark'; // Defines a custom type 'AppTheme' which can only be 'light' or 'dark'.

// Function to return an array of color codes for a linear gradient based on the selected theme.
export const gradientFor = (theme: AppTheme) =>
  theme === 'dark' // If theme is 'dark', use dark blue/gray shades.
    ? ['#0F172A', '#1F2937', '#334155']
    : ['#6EE7F9', '#A78BFA', '#F472B6']; // Otherwise, use a vibrant light/purple/pink gradient.

// Function to determine the background color of cards based on the theme.
export const cardBg = (theme: AppTheme) =>
  theme === 'dark' ? 'rgba(15,23,42,0.85)' : 'rgba(255,255,255,0.95)'; // Darker, slightly transparent for dark; lighter, more transparent for light.

// Function to determine the primary text color based on the theme.
export const primaryText = (theme: AppTheme) =>
  theme === 'dark' ? '#E5E7EB' : '#0F172A'; // Light gray for dark; very dark blue for light.

// Function to determine the secondary text color (for less emphasis) based on the theme.
export const secondaryText = (theme: AppTheme) =>
  theme === 'dark' ? '#CBD5E1' : '#374151'; // Slightly darker gray for dark; dark gray for light.

// Function to determine the background color for general "chip" elements.
export const chipBg = (theme: AppTheme) =>
  theme === 'dark' ? '#1F2937' : '#EEF2FF'; // Dark gray for dark; very light blue for light.

// Function to determine the background color for "date chip" elements, slightly different from general chips.
export const dateChipBg = (theme: AppTheme) =>
  theme === 'dark' ? '#0B1220' : '#F1F5F9'; // Very dark blue for dark; light gray for light.