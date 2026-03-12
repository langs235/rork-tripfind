export const Colors = {
  light: {
    primary: '#6B4EFF',
    primaryLight: '#8B5CF6',
    primaryDark: '#5B3FE8',
    primaryMuted: 'rgba(107,78,255,0.08)',
    secondary: '#E8475F',
    secondaryLight: '#FF8C8C',
    accent: '#10B981',
    accentLight: '#34D399',
    warning: '#F59E0B',
    warningLight: '#FCD34D',
    error: '#EF4444',
    errorLight: '#FCA5A5',

    backgroundColor: '#F9F8FC',
    backgroundSecondary: '#F1EFF6',
    surface: '#FFFFFF',
    surfaceSecondary: '#F7F6FA',
    surfaceElevated: '#FFFFFF',

    text: '#1C1B23',
    textSecondary: '#4A4458',
    textTertiary: '#6E6882',
    textMuted: '#9E98AE',
    textInverse: '#FFFFFF',

    border: '#E6E3EE',
    borderLight: '#F1EFF6',
    divider: '#E6E3EE',

    tabBar: '#FFFFFF',
    tabBarBorder: '#EDE9F5',
    tabIconActive: '#6B4EFF',
    tabIconInactive: '#9E98AE',

    cardBackground: '#FFFFFF',
    cardBorder: '#EBE8F2',

    overlay: 'rgba(0,0,0,0.5)',
    overlayLight: 'rgba(0,0,0,0.3)',

    success: '#10B981',
    successBg: '#D1FAE5',
    infoBg: '#DBEAFE',
    warningBg: '#FEF3C7',
    errorBg: '#FEE2E2',

    skeleton: '#E6E3EE',
    skeletonHighlight: '#F1EFF6',
  },
  dark: {
    primary: '#8B5CF6',
    primaryLight: '#A78BFA',
    primaryDark: '#6B4EFF',
    primaryMuted: 'rgba(139,92,246,0.12)',
    secondary: '#FF8C8C',
    secondaryLight: '#FFADAD',
    accent: '#34D399',
    accentLight: '#6EE7B7',
    warning: '#FCD34D',
    warningLight: '#FDE68A',
    error: '#F87171',
    errorLight: '#FCA5A5',

    backgroundColor: '#0C0B10',
    backgroundSecondary: '#16141D',
    surface: '#1C1A24',
    surfaceSecondary: '#24222E',
    surfaceElevated: '#201E29',

    text: '#F5F3FA',
    textSecondary: '#CCC8D8',
    textTertiary: '#9590A6',
    textMuted: '#6B6580',
    textInverse: '#1C1B23',

    border: '#2E2B38',
    borderLight: '#24222E',
    divider: '#2E2B38',

    tabBar: '#0C0B10',
    tabBarBorder: '#1C1A24',
    tabIconActive: '#A78BFA',
    tabIconInactive: '#6B6580',

    cardBackground: '#1C1A24',
    cardBorder: '#2E2B38',

    overlay: 'rgba(0,0,0,0.7)',
    overlayLight: 'rgba(0,0,0,0.5)',

    success: '#34D399',
    successBg: '#064E3B',
    infoBg: '#1E3A5F',
    warningBg: '#78350F',
    errorBg: '#7F1D1D',

    skeleton: '#2E2B38',
    skeletonHighlight: '#3A3745',
  },
};

export type ThemeColors = typeof Colors.light;

export const getColors = (isDark: boolean): ThemeColors => {
  return isDark ? Colors.dark : Colors.light;
};

export default Colors;
