# use-performance.ts

Hook personalizado para optimización de rendimiento y métricas de performance en la aplicación.

## Funcionalidades

### useRenderTime()
Mide el tiempo de renderizado de un componente.

**Problema resuelto**: Se agregó array de dependencias vacío `[]` para evitar bucle infinito.

**Uso**:
```tsx
const renderTime = useRenderTime();
```

### useRenderTimeSafe()
Versión segura del hook para medir tiempo de renderizado, deshabilitada temporalmente para evitar bucles infinitos.

**Uso**:
```tsx
const renderTime = useRenderTimeSafe();
```

### useDataLoadTime()
Mide el tiempo de carga de datos con un fetcher.

**Uso**:
```tsx
const { data, loading, error, loadTime, refetch } = useDataLoadTime(
  () => fetchData(),
  [dependencies]
);
```

### useMemoizedCallback()
Optimiza re-renders memorizando callbacks.

### useDebounce()
Implementa debounce para valores.

### useThrottle()
Implementa throttle para valores.

### useViewportSize()
Detecta cambios en el tamaño del viewport.

### useSlowConnection()
Detecta conexiones lentas usando la API de Network Information.

### useOptimizedImage()
Optimiza imágenes según la velocidad de conexión.

### useWebVitals()
Mide métricas de Web Vitals (FCP, LCP, FID, CLS).

## Archivos relacionados
- `components/search/mando-card.tsx` - Usa useRenderTime, useSlowConnection, useOptimizedImage
- `components/ui/performance-metrics.tsx` - Componente que muestra métricas de performance

## Actualizaciones recientes
- **Línea 13**: Agregado array de dependencias `[]` en useRenderTime para evitar bucle infinito 