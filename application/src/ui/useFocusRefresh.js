import { useEffect, useState } from 'react';

// Bumps a counter each time `visible` flips to true, so a screen can refetch
// data whenever it (re)appears in our simple state-based navigator.
export function useFocusRefresh(visible) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (visible) setTick((t) => t + 1);
  }, [visible]);
  return tick;
}
