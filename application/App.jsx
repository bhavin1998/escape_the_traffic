import React, { useState, useEffect } from 'react';
import { StatusBar, BackHandler } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import MenuScreen from './src/screens/MenuScreen';
import GameScreen from './src/screens/GameScreen';
import LeaderboardScreen from './src/screens/LeaderboardScreen';

// Simple state-based navigator (no nav library) keeps the app fully offline
// and dependency-light. Screens: menu | game | leaderboard.
export default function App() {
  const [screen, setScreen] = useState('menu');

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen !== 'menu') {
        setScreen('menu');
        return true; // we handled it
      }
      return false; // let the OS exit the app
    });
    return () => sub.remove();
  }, [screen]);

  return (
    <SafeAreaProvider>
      <StatusBar hidden />
      {screen === 'menu' && (
        <MenuScreen
          visible
          onPlay={() => setScreen('game')}
          onLeaderboard={() => setScreen('leaderboard')}
        />
      )}
      {screen === 'game' && (
        <GameScreen
          onExit={() => setScreen('menu')}
          onLeaderboard={() => setScreen('leaderboard')}
        />
      )}
      {screen === 'leaderboard' && (
        <LeaderboardScreen visible onBack={() => setScreen('menu')} />
      )}
    </SafeAreaProvider>
  );
}
