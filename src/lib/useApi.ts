import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage, NetworkError } from './api';

export interface Loaded<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
  reload: () => void;
}

/** Charge une ressource admin (recharge quand `path` ou `version` change) ; 401 → `onUnauth`. */
export function useApi<T>(path: string, onUnauth: () => void, version = 0): Loaded<T> {
  // La donnée garde le chemin dont elle vient : un autre filtre n'affiche jamais les résultats du précédent.
  const [loaded, setLoaded] = useState<{ path: string; data: T } | null>(null);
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
          setLoaded({ path, data: r.data });
          setError(null);
        } else setError(errorMessage(r.data, r.status === 403 ? 'Accès refusé.' : `Erreur ${r.status}.`));
      })
      .catch((e) => alive && setError(e instanceof NetworkError ? 'Serveur injoignable.' : 'Erreur inattendue.'))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [path, tick, version, onUnauth]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data: loaded?.path === path ? loaded.data : null, error, loading, reload };
}
