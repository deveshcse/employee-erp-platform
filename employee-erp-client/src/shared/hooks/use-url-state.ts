import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * A hook to manage state synchronized with URL query parameters.
 * Ideal for pagination, filtering, and sorting.
 */
export function useUrlState<T extends Record<string, string | number | boolean | undefined>>(
  defaultValues: T
) {
  const [searchParams, setSearchParams] = useSearchParams();

  const state = useMemo(() => {
    const currentState = { ...defaultValues } as Record<string, any>;
    
    searchParams.forEach((value, key) => {
      if (key in defaultValues) {
        const defaultValue = defaultValues[key];
        if (typeof defaultValue === 'number') {
          currentState[key] = Number(value);
        } else if (typeof defaultValue === 'boolean') {
          currentState[key] = value === 'true';
        } else {
          currentState[key] = value;
        }
      }
    });

    return currentState as T;
  }, [searchParams, defaultValues]);

  const setState = useCallback(
    (newState: Partial<T> | ((prev: T) => Partial<T>)) => {
      const nextParams = new URLSearchParams(searchParams);
      
      const updates = typeof newState === 'function' ? newState(state) : newState;

      Object.entries(updates).forEach(([key, value]) => {
        if (value === undefined || value === '' || value === defaultValues[key]) {
          nextParams.delete(key);
        } else {
          nextParams.set(key, String(value));
        }
      });

      setSearchParams(nextParams, { replace: true });
    },
    [searchParams, setSearchParams, state, defaultValues]
  );

  return [state, setState] as const;
}
