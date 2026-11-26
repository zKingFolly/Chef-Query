import { useEffect, useState } from 'react';

/** The value, updated only after it has stopped changing for `delay` ms (search-as-you-type). */
export default function useDebouncedValue(value, delay = 250) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
