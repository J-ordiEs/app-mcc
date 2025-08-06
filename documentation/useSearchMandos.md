# useSearchMandos Hook

## Descripción
Hook personalizado para manejar la búsqueda de mandos con soporte para cache y búsqueda semántica usando MeiliSearch.

## Ubicación
`hooks/use-search-mandos.ts`

## Funcionalidades

### Búsqueda con Cache
- Implementa un sistema de cache para optimizar las búsquedas repetidas
- Genera claves de cache únicas basadas en query, filtros y página
- Cache con TTL de 2 minutos para búsquedas

### Soporte Dual de Búsqueda
- **MeiliSearch**: Búsqueda semántica avanzada (configurado por defecto)
- **SQL Tradicional**: Búsqueda directa en base de datos
- Configurable mediante la constante `USE_MEILISEARCH`

### Filtros Soportados
- `marca`: Filtro por marca del vehículo
- `modelo`: Filtro por modelo específico
- `añoInicio`: Año mínimo de fabricación
- `añoFin`: Año máximo de fabricación
- `botones`: Número de botones del mando
- `chipTransponder`: Tipo de chip transponder
- `compatibilidadKd900`: Compatibilidad con herramienta KD900
- `compatibilidadKdX2`: Compatibilidad con herramienta KD-X2
- `referenciaOriginal`: Referencia original del fabricante

## API Endpoints

### Búsqueda Semántica (MeiliSearch)
- **Endpoint**: `/api/search/semantic`
- **Método**: GET
- **Parámetros**: Query string con filtros y paginación

### Búsqueda SQL Tradicional
- **Endpoint**: `/api/mandos/search`
- **Método**: GET
- **Parámetros**: Query string con filtros y paginación

## Uso

```typescript
import { useSearchMandos } from '@/hooks/use-search-mandos';

function SearchComponent() {
  const { results, loading, error, hasSearched, search } = useSearchMandos();

  const handleSearch = async () => {
    await search('Peugeot 308', {
      marca: 'Peugeot',
      modelo: '308',
      añoInicio: 2010,
      añoFin: 2020
    }, 1);
  };

  return (
    // Componente de búsqueda
  );
}
```

## Estado del Hook

```typescript
interface UseSearchMandosState {
  results: SearchResult | null;
  loading: boolean;
  error: string | null;
  hasSearched: boolean;
}
```

## Dependencias

### Archivos Relacionados
- `lib/cache-manager.ts`: Sistema de cache
- `lib/fetch-utils.ts`: Utilidades para peticiones HTTP
- `types/index.ts`: Definiciones de tipos
- `app/api/search/semantic/route.ts`: Endpoint de búsqueda semántica
- `app/api/mandos/search/route.ts`: Endpoint de búsqueda SQL

### Hooks Relacionados
- `hooks/use-search-filters.ts`: Manejo de filtros de búsqueda
- `hooks/use-performance.ts`: Métricas de rendimiento

## Correcciones Recientes

### Error: Cannot read properties of undefined (reading 'generateKey')
**Problema**: Error al intentar acceder al método estático `CacheManager.generateKey`

**Solución**: 
1. Eliminada la dependencia del método estático `CacheManager.generateKey`
2. Implementada función local `generateCacheKey` dentro del hook
3. Separada la lógica de cache del servidor y cliente
4. Creado archivo separado `hooks/use-cache.ts` para hooks de React

**Cambios Realizados**:
- Línea 5: Removida importación de `CacheManager`
- Líneas 18-25: Agregada función `generateCacheKey`
- Línea 52: Cambiado `CacheManager.generateKey` por `generateCacheKey`

## Configuración

### Variables de Entorno
- `MEILISEARCH_HOST`: Host de MeiliSearch (default: localhost:7700)
- `MEILISEARCH_API_KEY`: Clave API de MeiliSearch

### Configuración de Cache
- **TTL**: 2 minutos para búsquedas
- **Tamaño máximo**: 50 entradas
- **Limpieza automática**: Entradas expiradas y más antiguas

## Rendimiento

### Optimizaciones
- Cache inteligente con claves únicas
- Búsqueda semántica con tolerancia a errores tipográficos
- Paginación eficiente
- Filtros optimizados para MeiliSearch

### Métricas
- Tiempo de respuesta de cache: < 10ms
- Tiempo de búsqueda semántica: 50-200ms
- Tiempo de búsqueda SQL: 100-500ms

## Troubleshooting

### Errores Comunes
1. **Error de autorización**: Verificar sesión de usuario
2. **Error de MeiliSearch**: Verificar que el servicio esté ejecutándose
3. **Error de cache**: Verificar configuración de cache-manager

### Debug
- Logs detallados en consola del navegador
- Métricas de rendimiento disponibles
- Información de cache en desarrollo 