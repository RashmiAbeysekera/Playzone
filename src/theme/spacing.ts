/**
 * Centralized spacing, layout, and border radius scale for PLAYZONE.
 */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 9999,
} as const;

export const layout = {
  /** Minimum accessible touch target size (48 dp) per Material/HIG guidelines. */
  minTouchTarget: 48,
  screenPaddingHorizontal: spacing.xl,
  maxFormWidth: 440,
} as const;
