export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const BorderRadius = {
  xs: 6,
  sm: 8,
  md: 10,
  base: 12,
  lg: 14,
  xl: 16,
  xxl: 20,
  xxxl: 24,
  full: 9999,
} as const;

export const IconSize = {
  xs: 12,
  sm: 14,
  md: 16,
  base: 18,
  lg: 20,
  xl: 22,
  xxl: 24,
  xxxl: 28,
} as const;

export const FontSize = {
  xs: 11,
  sm: 12,
  md: 13,
  base: 14,
  lg: 15,
  xl: 16,
  xxl: 18,
  xxxl: 20,
  title: 24,
  heading: 28,
  display: 32,
} as const;

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

export const CardStyle = {
  radius: 16,
  radiusLg: 20,
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  } as const,
  shadowDark: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 3,
  } as const,
  padding: 16,
  paddingLg: 20,
} as const;

export const SheetStyle = {
  topRadius: 24,
  handleWidth: 36,
  handleHeight: 4,
  paddingHorizontal: 20,
  paddingTop: 12,
  paddingBottom: 36,
} as const;

export const ChipStyle = {
  radius: 20,
  paddingH: 14,
  paddingV: 8,
  fontSize: 13,
} as const;

export const HeaderStyle = {
  titleSize: 28,
  titleWeight: '800' as const,
  titleLetterSpacing: -0.6,
  subtitleSize: 13,
  subtitleWeight: '500' as const,
  paddingHorizontal: 20,
  paddingTop: 8,
  paddingBottom: 16,
} as const;

export default Spacing;
