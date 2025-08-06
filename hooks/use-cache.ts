'use client';

import { useState, useEffect, useCallback } from 'react';
import { CacheManager } from '@/lib/cache-manager';

// Hook para usar cache en componentes
export function useCache<T>(
  cache: CacheManager,
  key: string,
  fetcher: () => Promise<T>,
  options?: { ttl?: number }
): { data: T | null; loading: boolean; error: Error | null; refetch: () => Promise<void> } {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Intentar obtener del cache primero
      const cachedData = cache.get<T>(key);
      if (cachedData) {
        setData(cachedData);
        setLoading(false);
        return;
      }

      // Si no está en cache, hacer la petición
      const freshData = await fetcher();
      cache.set(key, freshData, options?.ttl);
      setData(freshData);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [cache, key, fetcher, options?.ttl]);

  const refetch = useCallback(async () => {
    cache.delete(key);
    await fetchData();
  }, [cache, key, fetchData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch };
} 