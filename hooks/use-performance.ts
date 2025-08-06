'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

// Hook para medir el tiempo de renderizado
export function useRenderTime() {
  const startTime = useRef<number>(Date.now());
  const [renderTime, setRenderTime] = useState<number>(0);
  const hasMeasured = useRef<boolean>(false);

  useEffect(() => {
    // Solo medir una vez por montaje del componente
    if (!hasMeasured.current) {
      const endTime = Date.now();
      const time = endTime - startTime.current;
      setRenderTime(time);
      hasMeasured.current = true;
      
      // Log para desarrollo
      if (process.env.NODE_ENV === 'development') {
        console.log(`🔄 Render time: ${time}ms`);
      }
    }
  }, []); // Array de dependencias vacío para que solo se ejecute una vez

  return renderTime;
}

// Hook para medir el tiempo de renderizado (versión segura para múltiples instancias)
export function useRenderTimeSafe() {
  // Deshabilitado temporalmente para evitar bucles infinitos
  return 0;
  
  // Código original comentado para referencia
  /*
  const startTime = useRef<number>(Date.now());
  const [renderTime, setRenderTime] = useState<number>(0);
  const hasMeasured = useRef<boolean>(false);

  useEffect(() => {
    // Solo medir una vez por montaje del componente
    if (!hasMeasured.current) {
      const endTime = Date.now();
      const time = endTime - startTime.current;
      setRenderTime(time);
      hasMeasured.current = true;
      
      // Log para desarrollo (solo en desarrollo y no en producción)
      if (process.env.NODE_ENV === 'development') {
        console.log(`🔄 Render time: ${time}ms`);
      }
    }
  }, []); // Array de dependencias vacío para que solo se ejecute una vez

  return renderTime;
  */
}

// Hook para medir el tiempo de carga de datos
export function useDataLoadTime<T>(
  fetcher: () => Promise<T>,
  deps: any[] = []
) {
  const [loadTime, setLoadTime] = useState<number>(0);
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    const startTime = Date.now();
    setLoading(true);
    setError(null);

    try {
      const result = await fetcher();
      const endTime = Date.now();
      setLoadTime(endTime - startTime);
      setData(result);
      
      // Log para desarrollo
      if (process.env.NODE_ENV === 'development') {
        console.log(`📊 Data load time: ${endTime - startTime}ms`);
      }
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [fetcher]);

  useEffect(() => {
    fetchData();
  }, deps);

  return { data, loading, error, loadTime, refetch: fetchData };
}

// Hook para optimizar re-renders
export function useMemoizedCallback<T extends (...args: any[]) => any>(
  callback: T,
  deps: any[]
): T {
  return useCallback(callback, deps);
}

// Hook para debounce
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Hook para throttle
export function useThrottle<T>(value: T, delay: number): T {
  const [throttledValue, setThrottledValue] = useState<T>(value);
  const lastRun = useRef<number>(Date.now());

  useEffect(() => {
    const handler = setTimeout(() => {
      if (Date.now() - lastRun.current >= delay) {
        setThrottledValue(value);
        lastRun.current = Date.now();
      }
    }, delay - (Date.now() - lastRun.current));

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return throttledValue;
}

// Hook para medir el tamaño del viewport
export function useViewportSize() {
  const [size, setSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleResize = () => {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return size;
}

// Hook para detectar conexión lenta
export function useSlowConnection() {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    if (typeof navigator === 'undefined') return;

    const connection = (navigator as any).connection;
    if (connection) {
      const updateConnectionInfo = () => {
        const effectiveType = connection.effectiveType;
        const downlink = connection.downlink;
        
        // Considerar conexión lenta si:
        // - effectiveType es 'slow-2g', '2g', o '3g'
        // - downlink es menor a 1 Mbps
        const slow = effectiveType === 'slow-2g' || 
                    effectiveType === '2g' || 
                    effectiveType === '3g' ||
                    downlink < 1;
        
        setIsSlow(slow);
      };

      connection.addEventListener('change', updateConnectionInfo);
      updateConnectionInfo();

      return () => connection.removeEventListener('change', updateConnectionInfo);
    }
  }, []);

  return isSlow;
}

// Hook para optimizar imágenes en conexiones lentas
export function useOptimizedImage(src: string, isSlow: boolean) {
  const [optimizedSrc, setOptimizedSrc] = useState(src);

  useEffect(() => {
    if (isSlow && src) {
      // En conexiones lentas, usar imágenes de menor calidad
      // Aquí podrías implementar lógica para cambiar la URL de la imagen
      setOptimizedSrc(src);
    } else {
      setOptimizedSrc(src);
    }
  }, [src, isSlow]);

  return optimizedSrc;
}

// Hook para medir métricas de Web Vitals
export function useWebVitals() {
  const [metrics, setMetrics] = useState({
    fcp: 0, // First Contentful Paint
    lcp: 0, // Largest Contentful Paint
    fid: 0, // First Input Delay
    cls: 0, // Cumulative Layout Shift
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // First Contentful Paint
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const fcp = entries[entries.length - 1];
      setMetrics(prev => ({ ...prev, fcp: fcp.startTime }));
    }).observe({ entryTypes: ['paint'] });

    // Largest Contentful Paint
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lcp = entries[entries.length - 1];
      setMetrics(prev => ({ ...prev, lcp: lcp.startTime }));
    }).observe({ entryTypes: ['largest-contentful-paint'] });

    // First Input Delay
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const fid = entries[entries.length - 1];
      setMetrics(prev => ({ ...prev, fid: fid.processingStart - fid.startTime }));
    }).observe({ entryTypes: ['first-input'] });

    // Cumulative Layout Shift
    new PerformanceObserver((list) => {
      let cls = 0;
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) {
          cls += (entry as any).value;
        }
      }
      setMetrics(prev => ({ ...prev, cls }));
    }).observe({ entryTypes: ['layout-shift'] });
  }, []);

  return metrics;
} 