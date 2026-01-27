export const Colors = {
  light: {
    primary: '#6B4EFF',
    primaryLight: '#8B5CF6',
    primaryDark: '#5B3FE8',
    secondary: '#FF6B6B',
    secondaryLight: '#FF8C8C',
    accent: '#10B981',
    accentLight: '#34D399',
    warning: '#F59E0B',
    warningLight: '#FCD34D',
    error: '#EF4444',
    errorLight: '#FCA5A5',
    
    backgroundColor: '#FAFAFA',
    backgroundSecondary: '#F3F4F6',
    surface: '#FFFFFF',
    surfaceSecondary: '#F9FAFB',
    
    text: '#1A1A1A',
    textSecondary: '#4B5563',
    textTertiary: '#6B7280',
    textMuted: '#9CA3AF',
    textInverse: '#FFFFFF',
    
    border: '#E5E7EB',
    borderLight: '#F3F4F6',
    divider: '#E5E7EB',
    
    tabBar: '#FFFFFF',
    tabBarBorder: '#F3F4F6',
    tabIconActive: '#1A1A1A',
    tabIconInactive: '#9CA3AF',
    
    cardBackground: '#FFFFFF',
    cardBorder: '#E5E7EB',
    
    overlay: 'rgba(0,0,0,0.5)',
    overlayLight: 'rgba(0,0,0,0.3)',
    
    success: '#10B981',
    successBg: '#D1FAE5',
    infoBg: '#DBEAFE',
    warningBg: '#FEF3C7',
    errorBg: '#FEE2E2',
    
    skeleton: '#E5E7EB',
    skeletonHighlight: '#F3F4F6',
  },
  dark: {
    primary: '#8B5CF6',
    primaryLight: '#A78BFA',
    primaryDark: '#6B4EFF',
    secondary: '#FF8C8C',
    secondaryLight: '#FFADAD',
    accent: '#34D399',
    accentLight: '#6EE7B7',
    warning: '#FCD34D',
    warningLight: '#FDE68A',
    error: '#F87171',
    errorLight: '#FCA5A5',
    
    backgroundColor: '#0A0A0B',
    backgroundSecondary: '#141416',
    surface: '#1A1A1E',
    surfaceSecondary: '#222226',
    
    text: '#FAFAFA',
    textSecondary: '#D1D5DB',
    textTertiary: '#9CA3AF',
    textMuted: '#6B7280',
    textInverse: '#1A1A1A',
    
    border: '#2D2D32',
    borderLight: '#222226',
    divider: '#2D2D32',
    
    tabBar: '#0A0A0B',
    tabBarBorder: '#1A1A1E',
    tabIconActive: '#FAFAFA',
    tabIconInactive: '#6B7280',
    
    cardBackground: '#1A1A1E',
    cardBorder: '#2D2D32',
    
    overlay: 'rgba(0,0,0,0.7)',
    overlayLight: 'rgba(0,0,0,0.5)',
    
    success: '#34D399',
    successBg: '#064E3B',
    infoBg: '#1E3A5F',
    warningBg: '#78350F',
    errorBg: '#7F1D1D',
    
    skeleton: '#2D2D32',
    skeletonHighlight: '#3D3D42',
  },
};

export type ThemeColors = typeof Colors.light;

export const getColors = (isDark: boolean): ThemeColors => {
  return isDark ? Colors.dark : Colors.light;
};

export default Colors;
