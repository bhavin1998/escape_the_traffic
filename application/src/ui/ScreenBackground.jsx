// Full-screen vertical gradient background + safe-area content wrapper.
import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Stop, Rect, Ellipse } from 'react-native-svg';
import { COLORS } from '../theme';

// A few soft daylight clouds, placed as fractions of the screen size.
const CLOUDS = [
  { cx: 0.2, cy: 0.12, rx: 64, ry: 22, o: 0.85 },
  { cx: 0.78, cy: 0.08, rx: 50, ry: 18, o: 0.7 },
  { cx: 0.62, cy: 0.22, rx: 78, ry: 26, o: 0.6 },
];

export default function ScreenBackground({ children }) {
  const { width, height } = Dimensions.get('window');
  return (
    <View style={styles.root}>
      <Svg style={StyleSheet.absoluteFill} width={width} height={height}>
        <Defs>
          <LinearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={COLORS.bgTop} />
            <Stop offset="0.5" stopColor={COLORS.bgMid} />
            <Stop offset="1" stopColor={COLORS.bgBottom} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width={width} height={height} fill="url(#bg)" />
        {CLOUDS.map((c, i) => (
          <Ellipse
            key={i}
            cx={width * c.cx}
            cy={height * c.cy}
            rx={c.rx}
            ry={c.ry}
            fill="#ffffff"
            opacity={c.o}
          />
        ))}
      </Svg>
      <SafeAreaView style={styles.safe}>{children}</SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bgBottom },
  safe: { flex: 1 },
});
