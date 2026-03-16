import { Platform } from 'react-native';
import { palette, Spacing, BorderRadius } from './tokens';

export { palette, Spacing, BorderRadius };

export const Colors = {
  light: {
    // Backgrounds
    background: palette.neutral[0],
    backgroundSecondary: palette.neutral[50],
    backgroundTertiary: palette.neutral[100],
    surface: palette.neutral[0],
    surfaceElevated: palette.neutral[0],

    // Text
    text: palette.neutral[900],
    textSecondary: palette.neutral[600],
    textMuted: palette.neutral[400],
    textInverted: palette.neutral[0],

    // Brand
    primary: palette.primary[500],
    primaryLight: palette.primary[100],
    primaryDark: palette.primary[700],
    secondary: palette.secondary[600],
    accent: palette.accent[500],

    // UI
    tint: palette.primary[500],
    border: palette.neutral[200],
    borderLight: palette.neutral[100],
    icon: palette.neutral[500],
    iconActive: palette.primary[500],

    // Tab bar
    tabIconDefault: palette.neutral[400],
    tabIconSelected: palette.primary[500],
    tabBackground: palette.neutral[0],

    // Semantic
    success: palette.success,
    warning: palette.warning,
    error: palette.error,
    info: palette.info,

    // Gradients (start, end)
    gradientPrimary: [palette.primary[500], palette.primary[600]],
    gradientWarm: [palette.primary[400], palette.secondary[500]],
    gradientFresh: [palette.accent[400], palette.accent[600]],
  },
  dark: {
    // Backgrounds
    background: palette.neutral[950],
    backgroundSecondary: palette.neutral[900],
    backgroundTertiary: palette.neutral[800],
    surface: palette.neutral[900],
    surfaceElevated: palette.neutral[800],

    // Text
    text: palette.neutral[50],
    textSecondary: palette.neutral[300],
    textMuted: palette.neutral[500],
    textInverted: palette.neutral[900],

    // Brand
    primary: palette.primary[400],
    primaryLight: palette.primary[900],
    primaryDark: palette.primary[300],
    secondary: palette.secondary[400],
    accent: palette.accent[400],

    // UI
    tint: palette.primary[400],
    border: palette.neutral[800],
    borderLight: palette.neutral[700],
    icon: palette.neutral[400],
    iconActive: palette.primary[400],

    // Tab bar
    tabIconDefault: palette.neutral[500],
    tabIconSelected: palette.primary[400],
    tabBackground: palette.neutral[950],

    // Semantic
    success: palette.accent[400],
    warning: palette.warning,
    error: palette.error,
    info: palette.info,

    // Gradients (start, end)
    gradientPrimary: [palette.primary[500], palette.primary[600]],
    gradientWarm: [palette.primary[500], palette.secondary[600]],
    gradientFresh: [palette.accent[500], palette.accent[700]],
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'System',
    sansBold: 'System',
    serif: 'Georgia',
    rounded: 'SF Pro Rounded',
    mono: 'SF Mono',
  },
  android: {
    sans: 'Roboto',
    sansBold: 'Roboto-Bold',
    serif: 'serif',
    rounded: 'Roboto',
    mono: 'monospace',
  },
  default: {
    sans: 'System',
    sansBold: 'System',
    serif: 'serif',
    rounded: 'System',
    mono: 'monospace',
  },
});

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
  },
} as const;
