// View-based car sprite. Used for both the player and traffic.
// The game engine positions it via absolute left/top each frame; the inner
// detail Views (windows, lights, wheels) are static styling.
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS } from '../../theme';

function shade(hex, amount) {
  // Darken/lighten a #rrggbb hex by amount in [-1, 1].
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + 255 * amount)));
  r = f(r); g = f(g); b = f(b);
  return `rgb(${r},${g},${b})`;
}

function CarBase({ x, y, width, height, color, isPlayer }) {
  const dark = shade(color, -0.28);
  // Player faces "up" (lights at top); traffic faces "down" (lights at bottom,
  // i.e. toward the player). We just flip the headlight strip accordingly.
  const lightsTop = isPlayer;
  return (
    <View
      style={[
        styles.car,
        {
          left: x,
          top: y,
          width,
          height,
          backgroundColor: color,
          borderColor: dark,
        },
        isPlayer && styles.playerGlow,
      ]}>
      {/* roof / cabin */}
      <View
        style={[
          styles.cabin,
          { backgroundColor: dark, height: height * 0.34, top: height * 0.33 },
        ]}
      />
      {/* windshield */}
      <View
        style={[
          styles.glass,
          {
            height: height * 0.16,
            top: lightsTop ? height * 0.2 : height * 0.64,
          },
        ]}
      />
      {/* rear window */}
      <View
        style={[
          styles.glass,
          {
            height: height * 0.12,
            opacity: 0.7,
            top: lightsTop ? height * 0.66 : height * 0.22,
          },
        ]}
      />
      {/* headlights */}
      <View
        style={[
          styles.lightRow,
          { top: lightsTop ? height * 0.04 : height * 0.9 },
        ]}>
        <View style={[styles.light, { backgroundColor: isPlayer ? '#fff7cc' : '#ffe08a' }]} />
        <View style={[styles.light, { backgroundColor: isPlayer ? '#fff7cc' : '#ffe08a' }]} />
      </View>
      {/* wheels */}
      <View style={[styles.wheel, { left: -2, top: height * 0.16 }]} />
      <View style={[styles.wheel, { right: -2, top: height * 0.16 }]} />
      <View style={[styles.wheel, { left: -2, top: height * 0.66 }]} />
      <View style={[styles.wheel, { right: -2, top: height * 0.66 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  car: {
    position: 'absolute',
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
  },
  playerGlow: {
    shadowColor: COLORS.player,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 12,
    elevation: 14,
  },
  cabin: {
    position: 'absolute',
    width: '78%',
    borderRadius: 6,
    opacity: 0.55,
  },
  glass: {
    position: 'absolute',
    width: '62%',
    backgroundColor: COLORS.glass,
    borderRadius: 4,
  },
  lightRow: {
    position: 'absolute',
    width: '80%',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  light: {
    width: '34%',
    height: 6,
    borderRadius: 3,
  },
  wheel: {
    position: 'absolute',
    width: 5,
    height: '18%',
    borderRadius: 3,
    backgroundColor: '#0a0a0e',
  },
});

const Car = React.memo(CarBase);
export default Car;

export function PlayerCar(props) {
  return <Car {...props} isPlayer />;
}
export function TrafficCar(props) {
  return <Car {...props} />;
}
