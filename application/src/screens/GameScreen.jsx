import React, { useState, useCallback, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';
import GameWorld from '../game/GameWorld';
import { initLayout } from '../game/world';
import Button from '../ui/Button';
import { COLORS, SHADOW } from '../theme';
import { saveScore, getBest, getName, setName as persistName } from '../storage/scores';
import { submitScore } from '../storage/leaderboard';

export default function GameScreen({ onExit, onLeaderboard }) {
  // Compute world layout once, before the engine mounts.
  useState(() => initLayout());

  const [runKey, setRunKey] = useState(1);
  const [running, setRunning] = useState(true);
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [over, setOver] = useState(false);
  const [best, setBest] = useState(0);
  const [isBest, setIsBest] = useState(false);
  const [name, setNameState] = useState('');
  const [submitState, setSubmitState] = useState('idle'); // idle|sending|done|offline
  const finalScore = useRef(0);

  useEffect(() => {
    getName().then((n) => setNameState(n));
  }, []);

  const handleGameOver = useCallback(async (sc) => {
    const newBest = await saveScore(sc);
    setIsBest(newBest);
    setBest(await getBest());
  }, []);

  const onEvent = useCallback(
    (e) => {
      if (e.type === 'score') {
        setScore(e.score);
        setSpeed(e.speed);
      } else if (e.type === 'game-over') {
        finalScore.current = e.score;
        setRunning(false);
        setOver(true);
        handleGameOver(e.score);
      }
    },
    [handleGameOver],
  );

  const retry = () => {
    setScore(0);
    setSpeed(0);
    setOver(false);
    setIsBest(false);
    setSubmitState('idle');
    setRunning(true);
    setRunKey((k) => k + 1);
  };

  const submit = async () => {
    setSubmitState('sending');
    await persistName(name);
    const res = await submitScore(name, finalScore.current);
    setSubmitState(res.ok ? 'done' : 'offline');
  };

  const kmh = Math.round(speed * 180);

  return (
    <View style={styles.root}>
      <GameWorld key={runKey} running={running} onEvent={onEvent} />

      {/* Heads-up display — non-interactive so drags reach the road. */}
      <View style={styles.hud} pointerEvents="none">
        <View style={styles.hudPill}>
          <Text style={styles.hudLabel}>SCORE</Text>
          <Text style={styles.hudScore}>{score}</Text>
        </View>
        <View style={styles.hudPill}>
          <Text style={styles.hudLabel}>SPEED</Text>
          <Text style={styles.hudSpeed}>{kmh} km/h</Text>
        </View>
      </View>

      {over && (
        <View style={styles.overlay}>
          <View style={styles.card}>
            <Text style={styles.crashed}>CRASHED!</Text>
            {isBest && <Text style={styles.newBest}>★ NEW BEST ★</Text>}

            <View style={styles.scoreRow}>
              <View style={styles.scoreBox}>
                <Text style={styles.scoreBoxLabel}>SCORE</Text>
                <Text style={styles.scoreBoxValue}>{finalScore.current}</Text>
              </View>
              <View style={styles.scoreBox}>
                <Text style={styles.scoreBoxLabel}>BEST</Text>
                <Text style={[styles.scoreBoxValue, { color: COLORS.gold }]}>{best}</Text>
              </View>
            </View>

            <View style={styles.submitRow}>
              <TextInput
                value={name}
                onChangeText={setNameState}
                placeholder="Your name"
                placeholderTextColor={COLORS.textDim}
                maxLength={16}
                style={styles.input}
              />
              <Button
                title={SUBMIT_LABEL[submitState]}
                variant="secondary"
                style={styles.submitBtn}
                onPress={submitState === 'sending' ? undefined : submit}
              />
            </View>

            <Button title="↻  RETRY" onPress={retry} style={styles.cardBtn} />
            <View style={styles.cardRow}>
              <Button title="🏆 Board" variant="secondary" style={styles.halfBtn} onPress={onLeaderboard} />
              <Button title="≡ Menu" variant="ghost" style={styles.halfBtn} onPress={onExit} />
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const SUBMIT_LABEL = {
  idle: 'Submit',
  sending: 'Sending…',
  done: '✓ Submitted',
  offline: 'Offline',
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.grass },
  hud: {
    position: 'absolute',
    top: 44,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  hudPill: {
    backgroundColor: COLORS.panel,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minWidth: 96,
    alignItems: 'center',
  },
  hudLabel: { color: COLORS.textDim, fontSize: 11, fontWeight: '700', letterSpacing: 2 },
  hudScore: { color: COLORS.text, fontSize: 26, fontWeight: '900' },
  hudSpeed: { color: COLORS.accent2, fontSize: 18, fontWeight: '800' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(4,6,18,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: COLORS.panel,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: COLORS.accent,
    padding: 22,
    alignItems: 'center',
    ...SHADOW,
  },
  crashed: {
    color: COLORS.accent,
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 2,
    textShadowColor: COLORS.accent,
    textShadowRadius: 14,
  },
  newBest: { color: COLORS.gold, fontWeight: '900', letterSpacing: 2, marginTop: 4 },
  scoreRow: { flexDirection: 'row', gap: 16, marginVertical: 18 },
  scoreBox: {
    backgroundColor: COLORS.panelSoft,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 26,
    alignItems: 'center',
  },
  scoreBoxLabel: { color: COLORS.textDim, fontSize: 12, fontWeight: '700', letterSpacing: 2 },
  scoreBoxValue: { color: COLORS.text, fontSize: 32, fontWeight: '900' },
  submitRow: { flexDirection: 'row', gap: 10, marginBottom: 16, width: '100%' },
  input: {
    flex: 1,
    backgroundColor: COLORS.panelSoft,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: COLORS.accent2,
    color: COLORS.text,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  submitBtn: { minWidth: 0, paddingHorizontal: 18 },
  cardBtn: { marginBottom: 12 },
  cardRow: { flexDirection: 'row', gap: 12 },
  halfBtn: { minWidth: 0, flex: 1, paddingHorizontal: 10 },
});
