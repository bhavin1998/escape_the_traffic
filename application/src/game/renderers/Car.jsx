// View-based top-down car sprite, used for both the player and traffic.
// The game engine positions it via absolute left/top each frame; the inner
// detail Views (roof, windows, lights, mirrors) are static styling.
// Clean flat look: a rounded body, a subtly darker roof, glass strips for the
// windshield/rear window, and a soft highlight for simple shading.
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
  const dark = shade(color, -0.22);
  const roof = shade(color, -0.12);
  // Player faces "up" (windshield toward top); traffic faces "down" (toward
  // the player). `front` is the fraction-from-top where the front of the car is.
  const frontTop = isPlayer;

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
        isPlayer ? styles.playerShadow : styles.trafficShadow,
      ]}>
      {/* roof / cabin panel */}
      <View
        style={[
          styles.roof,
          { backgroundColor: roof, top: height * 0.28, height: height * 0.44 },
        ]}
      />
      {/* windshield (at the front) */}
      <View
        style={[
          styles.glass,
          { height: height * 0.13, top: frontTop ? height * 0.3 : height * 0.57 },
        ]}
      />
      {/* rear window */}
      <View
        style={[
          styles.glass,
          { height: height * 0.1, opacity: 0.75, top: frontTop ? height * 0.6 : height * 0.3 },
        ]}
      />
      {/* soft top highlight for simple shading */}
      <View style={styles.highlight} pointerEvents="none" />
      {/* headlights at the very front edge */}
      <View style={[styles.lightRow, { top: frontTop ? height * 0.05 : height * 0.91 }]}>
        <View style={[styles.light, { backgroundColor: isPlayer ? '#fff6d6' : '#ffe9a8' }]} />
        <View style={[styles.light, { backgroundColor: isPlayer ? '#fff6d6' : '#ffe9a8' }]} />
      </View>
      {/* side mirrors */}
      <View style={[styles.mirror, { left: -3, top: frontTop ? height * 0.26 : height * 0.66 }]} />
      <View style={[styles.mirror, { right: -3, top: frontTop ? height * 0.26 : height * 0.66 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  car: {
    position: 'absolute',
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    overflow: 'visible',
  },
  playerShadow: {
    shadowColor: '#0b1d3a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 10,
  },
  trafficShadow: {
    shadowColor: '#0b1d3a',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  roof: {
    position: 'absolute',
    width: '72%',
    borderRadius: 8,
  },
  glass: {
    position: 'absolute',
    width: '56%',
    backgroundColor: COLORS.glass,
    borderRadius: 5,
  },
  highlight: {
    position: 'absolute',
    top: 2,
    left: '14%',
    width: '34%',
    height: '40%',
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  lightRow: {
    position: 'absolute',
    width: '74%',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  light: {
    width: '32%',
    height: 5,
    borderRadius: 3,
  },
  mirror: {
    position: 'absolute',
    width: 5,
    height: '9%',
    borderRadius: 2,
    backgroundColor: 'rgba(0,0,0,0.25)',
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
