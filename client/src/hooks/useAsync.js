import { useCallback, useEffect, useState } from 'react';

/**
 * Runs an async service call and tracks { status: 'loading' | 'ready' | 'error', data, error }.
 * Re-runs when `deps` change; `reload()` retries (used by error states). Stale responses are ignored.
 */
export default function useAsync(asyncFn, deps = []) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState((current) => ({ ...current, status: 'loading', error: null }));
    asyncFn()
      .then((data) => active && setState({ status: 'ready', data, error: null }))
      .catch((error) => active && setState({ status: 'error', data: null, error }));
    return () => {
      active = false;
    };
    // asyncFn is intentionally excluded: callers pass inline functions and list their inputs in deps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  return { ...state, reload };
}
