import { useCallback, useEffect, useState } from 'react';

const IDLE = { stepIndex: null, durationMs: 0, remainingMs: 0, endsAt: null, status: 'idle' };

/**
 * One countdown timer for Cooking Mode (multiple simultaneous timers are an unapproved option).
 * It belongs to a step but keeps running while the cook reads other steps.
 * Tracks an end timestamp, so it stays accurate even if intervals are throttled in the background.
 * status: 'idle' | 'running' | 'paused' | 'done'
 */
export default function useCountdown() {
  const [timer, setTimer] = useState(IDLE);

  useEffect(() => {
    if (timer.status !== 'running') return undefined;
    const tick = () => {
      const remainingMs = timer.endsAt - Date.now();
      if (remainingMs <= 0) {
        setTimer((current) => ({ ...current, remainingMs: 0, endsAt: null, status: 'done' }));
        navigator.vibrate?.([250, 120, 250]);
      } else {
        setTimer((current) => ({ ...current, remainingMs }));
      }
    };
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [timer.status, timer.endsAt]);

  const start = useCallback((stepIndex, minutes) => {
    const durationMs = minutes * 60_000;
    setTimer({ stepIndex, durationMs, remainingMs: durationMs, endsAt: Date.now() + durationMs, status: 'running' });
  }, []);

  const pause = useCallback(
    () =>
      setTimer((current) =>
        current.status === 'running'
          ? { ...current, remainingMs: Math.max(0, current.endsAt - Date.now()), endsAt: null, status: 'paused' }
          : current,
      ),
    [],
  );

  const resume = useCallback(
    () =>
      setTimer((current) =>
        current.status === 'paused' ? { ...current, endsAt: Date.now() + current.remainingMs, status: 'running' } : current,
      ),
    [],
  );

  const reset = useCallback(
    () => setTimer((current) => ({ ...current, remainingMs: current.durationMs, endsAt: null, status: 'idle' })),
    [],
  );

  return { ...timer, start, pause, resume, reset };
}

/** 754000 -> "12:34", 3_725_000 -> "1:02:05" */
export function formatClock(ms) {
  const totalSeconds = Math.ceil(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}` : `${minutes}:${seconds}`;
}
