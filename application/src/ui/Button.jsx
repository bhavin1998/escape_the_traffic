import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { COLORS, SHADOW } from '../theme';

// Reusable pill button. variant: 'primary' | 'secondary' | 'ghost'.
export default function Button({ title, onPress, variant = 'primary', style }) {
  const palette = VARIANTS[variant] || VARIANTS.primary;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: palette.bg, borderColor: palette.border },
        variant !== 'ghost' && SHADOW,
        pressed && styles.pressed,
        style,
      ]}>
      <Text style={[styles.text, { color: palette.fg }]}>{title}</Text>
    </Pressable>
  );
}

const VARIANTS = {
  primary: { bg: COLORS.player, fg: '#04130a', border: COLORS.playerDark },
  secondary: { bg: COLORS.panelSoft, fg: COLORS.text, border: COLORS.accent2 },
  ghost: { bg: 'transparent', fg: COLORS.textDim, border: 'transparent' },
};

const styles = StyleSheet.create({
  base: {
    paddingVertical: 15,
    paddingHorizontal: 28,
    borderRadius: 30,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 220,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
    opacity: 0.9,
  },
  text: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
