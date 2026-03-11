/**
 * TodoList Premium Theme Colors
 */

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#11181C',
    textSecondary: '#687076',
    textMuted: '#9BA1A6',
    background: '#F8F9FA',
    surface: '#FFFFFF',
    surfaceHover: '#F0F1F3',
    border: '#E4E7EB',
    tint: '#6C63FF',
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: '#6C63FF',
    accent: '#6C63FF',
    accentSecondary: '#A855F7',
    success: '#22C55E',
    danger: '#EF4444',
    warning: '#F59E0B',
    cardBg: '#FFFFFF',
    inputBg: '#F0F1F3',
  },
  dark: {
    text: '#F0F0FF',
    textSecondary: '#9090B8',
    textMuted: '#606088',
    background: '#0A0A1A',
    surface: 'rgba(30, 30, 60, 0.6)',
    surfaceHover: 'rgba(255, 255, 255, 0.08)',
    border: 'rgba(255, 255, 255, 0.08)',
    tint: '#6C63FF',
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: '#6C63FF',
    accent: '#6C63FF',
    accentSecondary: '#A855F7',
    success: '#22C55E',
    danger: '#EF4444',
    warning: '#F59E0B',
    cardBg: 'rgba(30, 30, 60, 0.6)',
    inputBg: 'rgba(255, 255, 255, 0.04)',
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
});
