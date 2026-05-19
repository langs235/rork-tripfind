export const darkTheme = {
  // Backgrounds
  background:       '#07070D',
  surface:          'rgba(255,255,255,0.04)',
  surfaceRaised:    'rgba(255,255,255,0.07)',

  // Orbs
  orb1:             'rgba(108,99,255,0.5)',
  orb2:             'rgba(0,212,160,0.3)',
  orb3:             'rgba(255,100,150,0.2)',

  // Grid
  grid:             'rgba(108,99,255,0.04)',

  // Text
  textPrimary:      '#FFFFFF',
  textSecondary:    'rgba(255,255,255,0.55)',
  textMuted:        'rgba(255,255,255,0.25)',

  // Borders
  border:           'rgba(255,255,255,0.07)',
  borderAccent:     'rgba(108,99,255,0.3)',

  // Cards
  cardBg:           'rgba(255,255,255,0.04)',
  cardBorder:       'rgba(255,255,255,0.08)',
  cardSecondaryBg:  'rgba(255,255,255,0.05)',

  // Chips
  chipBg:           'rgba(255,255,255,0.05)',
  chipBorder:       'rgba(255,255,255,0.08)',
  chipText:         'rgba(255,255,255,0.55)',

  // Tab bar
  tabBarBg:         'rgba(7,7,13,0.92)',
  tabBarBorder:     'rgba(255,255,255,0.05)',
  tabIconInactive:  'rgba(255,255,255,0.3)',
  tabLabelInactive: 'rgba(255,255,255,0.25)',

  // Divider
  dividerLine:      'rgba(255,255,255,0.06)',
  dividerText:      'rgba(255,255,255,0.35)',

  // Settings rows
  settingsBg:       'rgba(255,255,255,0.03)',
  settingsBorder:   'rgba(255,255,255,0.05)',

  // Modal / sheet
  sheetBg:          '#141420',
  sheetHandle:      'rgba(255,255,255,0.15)',

  // Input
  inputBg:          '#1E1E2E',
  inputBorder:      'rgba(255,255,255,0.08)',

  // Upload card
  uploadCardBg:     '#1E1E2E',

  // Icon wraps (secondary card)
  iconWrapBg:       'rgba(255,255,255,0.07)',
  iconColor:        'rgba(255,255,255,0.7)',

  // Accent (same in both modes)
  accent:           '#6C63FF',
  accentDark:       '#4F46E5',
  success:          '#00D4A0',
  warning:          '#FF9500',
  almost:           '#a78bfa',
  danger:           '#FF5050',
}

export const lightTheme = {
  // Backgrounds
  background:       '#F2F2F8',
  surface:          '#FFFFFF',
  surfaceRaised:    'rgba(0,0,0,0.03)',

  // Orbs (much more subtle in light mode)
  orb1:             'rgba(108,99,255,0.12)',
  orb2:             'rgba(0,212,160,0.1)',
  orb3:             'rgba(108,99,255,0.08)',

  // Grid
  grid:             'rgba(108,99,255,0.03)',

  // Text
  textPrimary:      '#1a1a2e',
  textSecondary:    'rgba(0,0,0,0.5)',
  textMuted:        'rgba(0,0,0,0.3)',

  // Borders
  border:           'rgba(0,0,0,0.07)',
  borderAccent:     'rgba(108,99,255,0.2)',

  // Cards
  cardBg:           '#FFFFFF',
  cardBorder:       'rgba(108,99,255,0.12)',
  cardSecondaryBg:  '#FFFFFF',

  // Chips
  chipBg:           '#FFFFFF',
  chipBorder:       'rgba(108,99,255,0.12)',
  chipText:         'rgba(0,0,0,0.6)',

  // Tab bar
  tabBarBg:         'rgba(242,242,248,0.95)',
  tabBarBorder:     'rgba(0,0,0,0.07)',
  tabIconInactive:  'rgba(0,0,0,0.25)',
  tabLabelInactive: 'rgba(0,0,0,0.3)',

  // Divider
  dividerLine:      'rgba(0,0,0,0.08)',
  dividerText:      'rgba(0,0,0,0.35)',

  // Settings rows
  settingsBg:       '#FFFFFF',
  settingsBorder:   'rgba(0,0,0,0.06)',

  // Modal / sheet
  sheetBg:          '#FFFFFF',
  sheetHandle:      'rgba(0,0,0,0.12)',

  // Input
  inputBg:          '#F0F0F6',
  inputBorder:      'rgba(0,0,0,0.08)',

  // Upload card
  uploadCardBg:     '#FFFFFF',

  // Icon wraps (secondary card)
  iconWrapBg:       'rgba(108,99,255,0.08)',
  iconColor:        '#6C63FF',

  // Accent (same in both modes)
  accent:           '#6C63FF',
  accentDark:       '#4F46E5',
  success:          '#00D4A0',
  warning:          '#FF9500',
  almost:           '#a78bfa',
  danger:           '#FF5050',
}

export type Theme = typeof darkTheme
