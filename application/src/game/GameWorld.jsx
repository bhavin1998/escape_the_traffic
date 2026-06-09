// Thin wrapper around react-native-game-engine that wires our systems and a
// fresh entity set. Remount with a new `key` (see GameScreen) to restart a run.
import React, { useRef } from 'react';
import { StyleSheet } from 'react-native';
import { GameEngine } from 'react-native-game-engine';
import SYSTEMS from './systems';
import { setupEntities } from './entities';

export default function GameWorld({ running, onEvent }) {
  const entitiesRef = useRef(null);
  if (!entitiesRef.current) entitiesRef.current = setupEntities();

  return (
    <GameEngine
      style={styles.engine}
      systems={SYSTEMS}
      entities={entitiesRef.current}
      running={running}
      onEvent={onEvent}
    />
  );
}

const styles = StyleSheet.create({
  engine: {
    flex: 1,
    overflow: 'hidden',
  },
});
