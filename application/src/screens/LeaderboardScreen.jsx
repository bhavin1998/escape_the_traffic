import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, ActivityIndicator } from 'react-native';
import ScreenBackground from '../ui/ScreenBackground';
import Button from '../ui/Button';
import { useFocusRefresh } from '../ui/useFocusRefresh';
import { COLORS } from '../theme';
import { getBest, getRecentRuns } from '../storage/scores';
import { fetchTop } from '../storage/leaderboard';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function LeaderboardScreen({ visible, onBack }) {
  const [tab, setTab] = useState('global');
  const [best, setBest] = useState(0);
  const [runs, setRuns] = useState([]);
  const [entries, setEntries] = useState([]);
  const [status, setStatus] = useState('loading'); // loading|ok|offline
  const tick = useFocusRefresh(visible);

  useEffect(() => {
    getBest().then(setBest);
    getRecentRuns().then(setRuns);
    setStatus('loading');
    fetchTop().then((r) => {
      setEntries(r.entries);
      setStatus(r.ok ? 'ok' : 'offline');
    });
  }, [tick]);

  const localData = runs.map((r, i) => ({
    name: new Date(r.at).toLocaleDateString(),
    score: r.score,
    key: `l${i}`,
  }));
  const globalData = entries.map((e, i) => ({ ...e, key: `g${i}` }));
  const data = tab === 'global' ? globalData : localData;

  const renderRow = ({ item, index }) => (
    <View style={styles.row}>
      <Text style={styles.rank}>{index < 3 ? MEDALS[index] : index + 1}</Text>
      <Text style={styles.rowName} numberOfLines={1}>{item.name}</Text>
      <Text style={styles.rowScore}>{item.score}</Text>
    </View>
  );

  return (
    <ScreenBackground>
      <View style={styles.container}>
        <Text style={styles.title}>🏆 Leaderboard</Text>
        <View style={styles.bestPill}>
          <Text style={styles.bestLabel}>YOUR BEST</Text>
          <Text style={styles.bestValue}>{best}</Text>
        </View>

        <View style={styles.tabs}>
          <Tab label="Global" active={tab === 'global'} onPress={() => setTab('global')} />
          <Tab label="My Runs" active={tab === 'local'} onPress={() => setTab('local')} />
        </View>

        {tab === 'global' && status === 'loading' && (
          <ActivityIndicator color={COLORS.accent2} style={{ marginTop: 30 }} />
        )}
        {tab === 'global' && status === 'offline' && (
          <Text style={styles.offline}>
            Global board unavailable (offline or no server).{'\n'}Your scores are still saved on this device.
          </Text>
        )}

        {!(tab === 'global' && status === 'loading') && (
          <FlatList
            data={data}
            renderItem={renderRow}
            keyExtractor={(it) => it.key}
            style={styles.list}
            contentContainerStyle={data.length === 0 && styles.emptyWrap}
            ListEmptyComponent={
              status !== 'offline' ? <Text style={styles.empty}>No scores yet — go race!</Text> : null
            }
          />
        )}

        <Button title="← Back" variant="secondary" onPress={onBack} style={styles.back} />
      </View>
    </ScreenBackground>
  );
}

function Tab({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.tab, active && styles.tabActive]}>
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 22, paddingTop: 14, alignItems: 'center' },
  title: { color: COLORS.text, fontSize: 28, fontWeight: '900', letterSpacing: 1 },
  bestPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.panelSoft,
    borderColor: COLORS.gold,
    borderWidth: 1.5,
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 18,
    marginTop: 12,
  },
  bestLabel: { color: COLORS.gold, fontWeight: '800', letterSpacing: 1.5, fontSize: 12 },
  bestValue: { color: COLORS.text, fontWeight: '900', fontSize: 18 },
  tabs: { flexDirection: 'row', gap: 10, marginTop: 18 },
  tab: {
    paddingHorizontal: 22,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: COLORS.panelSoft,
  },
  tabActive: { borderColor: COLORS.accent2, backgroundColor: COLORS.panelSoft },
  tabText: { color: COLORS.textDim, fontWeight: '700' },
  tabTextActive: { color: COLORS.text },
  list: { width: '100%', marginTop: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.panelSoft,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  rank: { color: COLORS.text, fontSize: 16, fontWeight: '800', width: 36 },
  rowName: { color: COLORS.text, fontSize: 16, fontWeight: '600', flex: 1 },
  rowScore: { color: COLORS.accent2, fontSize: 18, fontWeight: '900' },
  offline: { color: COLORS.textDim, textAlign: 'center', marginTop: 26, lineHeight: 20 },
  emptyWrap: { flexGrow: 1, justifyContent: 'center' },
  empty: { color: COLORS.textDim, textAlign: 'center', marginTop: 30 },
  back: { marginVertical: 14 },
});
