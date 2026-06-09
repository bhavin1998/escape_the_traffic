// Scrolling highway surface: dark asphalt, bright edge lines, and dashed lane
// dividers. The dashes are laid out once; only a single translateY transform
// changes per frame, so scrolling is cheap.
import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS } from '../../theme';
import { LAYOUT, LANES } from '../world';

function RoadBase({ offset }) {
  const { width, height, roadLeft, roadWidth, laneWidth, carHeight } = LAYOUT;
  const dash = carHeight * 0.55;
  const gap = dash * 0.9;
  const period = dash + gap;

  const dividers = useMemo(() => {
    const count = Math.ceil((height * 2) / period) + 2;
    const cols = [];
    for (let lane = 1; lane < LANES; lane++) {
      const x = roadLeft + laneWidth * lane - 2;
      const rows = [];
      for (let i = 0; i < count; i++) {
        rows.push(
          <View
            key={`${lane}_${i}`}
            style={[styles.dash, { left: x, top: i * period, height: dash }]}
          />,
        );
      }
      cols.push(rows);
    }
    return cols.flat();
    // Recompute only if layout-derived geometry changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [height, roadLeft, laneWidth, period, dash]);

  const translateY = (offset % period) - period;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* roadside / grass background */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: COLORS.grass }]} />
      {/* asphalt */}
      <View
        style={{
          position: 'absolute',
          left: roadLeft,
          width: roadWidth,
          height,
          backgroundColor: COLORS.road,
        }}
      />
      {/* solid edge lines */}
      <View style={[styles.edge, { left: roadLeft }]} />
      <View style={[styles.edge, { left: roadLeft + roadWidth - 4 }]} />
      {/* moving dashed dividers */}
      <View
        style={[
          StyleSheet.absoluteFill,
          { transform: [{ translateY }] },
        ]}>
        {dividers}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  edge: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: COLORS.roadEdge,
    opacity: 0.85,
  },
  dash: {
    position: 'absolute',
    width: 4,
    borderRadius: 2,
    backgroundColor: COLORS.laneMark,
  },
});

const Road = React.memo(RoadBase);
export default Road;
