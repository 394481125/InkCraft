import { useState, useCallback } from 'react';

export function useHistory<T>(initialState: T) {
  const [history, setHistory] = useState<T[]>([initialState]);
  const [pointer, setPointer] = useState<number>(0);

  const current = history[pointer];

  const set = useCallback((newState: T | ((prev: T) => T)) => {
    const resolvedState = typeof newState === 'function' ? (newState as any)(current) : newState;
    
    // If not strictly different by simple JSON equality (optional optimization), skip
    
    setHistory(prev => {
      const newHistory = prev.slice(0, pointer + 1);
      newHistory.push(resolvedState);
      // Keep last 50
      if (newHistory.length > 50) newHistory.shift();
      return newHistory;
    });
    setPointer(prev => Math.min(prev + 1, 49));
  }, [current, pointer]);

  const undo = useCallback(() => {
    setPointer(prev => Math.max(0, prev - 1));
  }, []);

  const redo = useCallback(() => {
    setPointer(prev => Math.min(history.length - 1, prev + 1));
  }, [history.length]);

  return { current, set, undo, redo, canUndo: pointer > 0, canRedo: pointer < history.length - 1 };
}
