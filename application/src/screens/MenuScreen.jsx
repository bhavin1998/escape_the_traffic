import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useFocusRefresh } from '../ui/useFocusRefresh';
import Button from '../ui/Button';
import HighwayLogo from '../ui/HighwayLogo';
import { COLORS } from '../theme';
import { getBest } from '../storage/scores';
import ScreenBackground from '../ui/ScreenBackground';

export default function MenuScreen({ visible, onPlay, onLeaderboard }) {
  const [best, setBest] = useState(0);
  const tick = useFocusRefresh(visible);

  useEffect(() => {
    getBest().then(setBest);
  }, [tick]);

  return (
    <ScreenBackground>
      <View style={styles.container}>
        <HighwayLogo />
        <Text style={styles.title}>ESCAPE THE</Text>
        <Text style={styles.titleAccent}>TRAFFIC</Text>
        <Text style={styles.tagline}>Weave through endless traffic. Find the gap. Survive.</Text>

        <View style={styles.bestPill}>
          <Text style={styles.bestLabel}>BEST</Text>
          <Text style={styles.bestValue}>{best}</Text>
        </View>

        <View style={styles.actions}>
          <Button title="▶  PLAY" onPress={onPlay} />
          <Button title="🏆  Leaderboard" variant="secondary" onPress={onLeaderboard} />
        </View>

        <Text style={styles.hint}>Drag anywhere to steer your car</Text>
      </View>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    color: COLORS.text,
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: 3,
    marginTop: 18,
  },
  titleAccent: {
    color: COLORS.player,
    fontSize: 52,
    fontWeight: '900',
    letterSpacing: 4,
    marginTop: -6,
    textShadowColor: COLORS.player,
    textShadowRadius: 18,
  },
  tagline: {
    color: COLORS.textDim,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 14,
    marginBottom: 8,
    maxWidth: 300,
    lineHeight: 20,
  },
  bestPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.panelSoft,
    borderColor: COLORS.gold,
    borderWidth: 1.5,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    marginVertical: 18,
  },
  bestLabel: { color: COLORS.gold, fontWeight: '800', letterSpacing: 2, fontSize: 13 },
  bestValue: { color: COLORS.text, fontWeight: '900', fontSize: 20 },
  actions: { gap: 14, alignItems: 'center' },
  hint: { color: COLORS.textDim, fontSize: 13, marginTop: 26 },
});
