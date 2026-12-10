import type { TextStyle } from 'react-native';

/**
 * Centralized typography scale and semantic presets for PLAYZONE.
 */
export const fontSizes = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  display: 34,
} as const;

export const fontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
} as const;

export const typography: Record<
  'display' | 'heading' | 'subheading' | 'body' | 'bodySmall' | 'label' | 'caption' | 'button',
  TextStyle
> = {
  display: {
    fontSize: fontSizes.display,
    fontWeight: fontWeights.extrabold,
    lineHeight: 40,
    letterSpacing: 1.2,
  },
  heading: {
    fontSize: fontSizes.xxl,
    fontWeight: fontWeights.bold,
    lineHeight: 34,
    letterSpacing: -0.3,
  },
  subheading: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.semibold,
    lineHeight: 24,
  },
  body: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.regular,
    lineHeight: 22,
  },
  bodySmall: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.regular,
    lineHeight: 20,
  },
  label: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    lineHeight: 18,
    letterSpacing: 0.2,
  },
  caption: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.medium,
    lineHeight: 16,
  },
  button: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.semibold,
    lineHeight: 20,
    letterSpacing: 0.3,
  },
};
