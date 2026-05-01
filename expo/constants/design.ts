import { useColorScheme } from 'react-native';

export const COLORS = {
  dark: {
    background: '#0A0A0F',
    surface: '#141420',
    surfaceRaised: '#1E1E2E',
    border: 'rgba(255,255,255,0.08)',
    textPrimary: '#FFFFFF',
    textSecondary: '#9090A8',
    textMuted: '#52526A',
    accent: '#6C63FF',
    success: '#00D4A0',
    warning: '#FFB547',
    danger: '#FF5C5C',
  },
  light: {
    background: '#F5F5FA',
    surface: '#FFFFFF',
    surfaceRaised: '#FFFFFF',
    border: 'rgba(0,0,0,0.08)',
    textPrimary: '#0A0A0F',
    textSecondary: '#52526A',
    textMuted: '#9090A8',
    accent: '#6C63FF',
    success: '#00B389',
    warning: '#E5A040',
    danger: '#E54545',
  },
} as const;

export const TYPOGRAPHY = {
  display: { fontSize: 32, fontWeight: 'bold' as const },
  heading: { fontSize: 22, fontWeight: 'bold' as const },
  title: { fontSize: 17, fontWeight: '600' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  label: { fontSize: 13, fontWeight: '500' as const },
  caption: { fontSize: 11, fontWeight: '400' as const },
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

export const RADIUS = {
  small: 8,
  medium: 12,
  large: 16,
  full: 999,
} as const;

export const BUTTON = {
  height: 52,
  radius: 12,
} as const;

export const OVERLAYS = {
  scrim: 'rgba(0,0,0,0.45)',
  scrimLight: 'rgba(0,0,0,0.25)',
  scrimHeavy: 'rgba(0,0,0,0.65)',
  scrimPhoto: 'rgba(0,0,0,0.75)',
  glass: 'rgba(255,255,255,0.15)',
  glassLight: 'rgba(255,255,255,0.08)',
  glassDim: 'rgba(255,255,255,0.3)',
} as const;

export const SHADOWS = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
  },
} as const;

export function useColors() {
  const scheme = useColorScheme();
  return scheme === 'dark' ? COLORS.dark : COLORS.light;
}
