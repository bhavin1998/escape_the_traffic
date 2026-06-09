// Full-screen vertical gradient background + safe-area content wrapper.
import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { COLORS } from '../theme';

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
      </Svg>
      <SafeAreaView style={styles.safe}>{children}</SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bgBottom },
  safe: { flex: 1 },
});
