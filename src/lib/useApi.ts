import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage, NetworkError } from './api';

export interface Loaded<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
  reload: () => void;
}

/** Charge une ressource admin ; 401 → `onUnauth`, 403 → message d'accès refusé. */
export function useApi<T>(path: string, onUnauth: () => void): Loaded<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api<T>('GET', path)
      .then((r) => {
        if (!alive) return;
        if (r.status === 401) return onUnauth();
        if (r.status === 200) {
          setData(r.data);
          setError(null);
        } else setError(errorMessage(r.data, r.status === 403 ? 'Accès refusé.' : `Erreur ${r.status}.`));
      })
      .catch((e) => alive && setError(e instanceof NetworkError ? 'Serveur injoignable.' : 'Erreur inattendue.'))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [path, tick, onUnauth]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, error, loading, reload };
}
