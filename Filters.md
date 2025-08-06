# Sistema de Filtros Avanzados

Este documento describe el sistema de filtros avanzados implementado en la Fase 3 del proyecto.

## 📁 Arquitectura

### Componentes Principales

#### `FilterPanel` (`components/search/filter-panel.tsx`)
- **Propósito**: Panel de filtros avanzados con interfaz rica
- **Características**:
  - Filtros por marca (dropdown con opciones predefinidas)
  - Filtro por modelo (input libre)
  - Rango de años (desde/hasta)
  - Número de botones (selección visual)
  - Tipo de chip/transponder (dropdown)
  - Compatibilidad con herramientas (checkboxes)
  - Referencia original (input)
  - Visualización de filtros activos con badges
  - Contador de filtros activos
  - Funcionalidad para eliminar filtros individuales

#### `useSearchFilters` (`hooks/use-search-filters.ts`)
- **Propósito**: Hook para manejar estado de filtros en URL usando nuqs
- **Características**:
  - Sincronización automática con URL
  - Parseo inteligente de parámetros
  - Funciones para actualizar filtros individuales
  - Limpieza de filtros
  - Estado de paginación integrado

### Integración con nuqs

**Configuración en `app/layout.tsx`:**
```tsx
<NuqsAdapter>
  <ThemeProvider>
    {/* App content */}
  </ThemeProvider>
</NuqsAdapter>
```

**Parsers configurados:**
- `marca`: parseAsString
- `modelo`: parseAsString
- `añoInicio`: parseAsInteger
- `añoFin`: parseAsInteger
- `botones`: parseAsInteger
- `chipTransponder`: parseAsString
- `compatibilidadKd900`: parseAsBoolean
- `compatibilidadKdX2`: parseAsBoolean
- `referenciaOriginal`: parseAsString
- `q`: parseAsString (query de búsqueda)
- `page`: parseAsInteger (paginación)

## 🔄 Flujo de Datos

### 1. Usuario interactúa con FilterPanel
```mermaid
graph TD
    A[Usuario cambia filtro] --> B[FilterPanel.onFiltersChange]
    B --> C[useSearchFilters.updateFilters]
    C --> D[nuqs actualiza URL]
    D --> E[useEffect en SearchPage]
    E --> F[API call con nuevos filtros]
    F --> G[Resultados actualizados]
```

### 2. Navegación directa con URL
```mermaid
graph TD
    A[URL con parámetros] --> B[nuqs parsea parámetros]
    B --> C[useSearchFilters retorna estado]
    C --> D[useEffect en SearchPage]
    D --> E[API call automático]
    E --> F[Resultados mostrados]
```

## 🔍 API de Búsqueda

### Endpoint: `/api/mandos/search`

**Parámetros soportados:**
- `q`: Búsqueda de texto libre
- `marca`: Filtro por marca específica
- `modelo`: Filtro por modelo (parcial)
- `añoInicio`: Año mínimo de fabricación
- `añoFin`: Año máximo de fabricación
- `botones`: Número exacto de botones
- `chipTransponder`: Tipo de chip/transponder (parcial)
- `compatibilidadKd900`: true/false para compatibilidad KD900
- `compatibilidadKdX2`: true/false para compatibilidad KD-X2
- `referenciaOriginal`: Referencia original (parcial)
- `page`: Número de página
- `per_page`: Elementos por página (máx 50)

**Lógica de búsqueda:**
- Búsqueda de texto libre usa OR entre campos principales
- Filtros específicos usan AND
- Rangos de años consideran solapamiento con años de fabricación del mando
- Búsquedas parciales son case-insensitive (SQLite)

## 🎨 UI/UX

### Estados Visuales
- **Filtros activos**: Badge con contador en header del panel
- **Filtros individuales**: Badges eliminables en la sección "Filtros Activos"
- **Botones de número**: Selección visual tipo toggle
- **Dropdowns**: Con opciones predefinidas para marca y chip
- **Checkboxes**: Para compatibilidad con herramientas

### Responsividad
- Panel se adapta a diferentes tamaños de pantalla
- Grid de filtros se reorganiza en móviles
- Badges de filtros activos se ajustan automáticamente

## 🔗 URLs de Ejemplo

```
/search?q=citroën&marca=Citroën&añoInicio=2005&botones=3
/search?chipTransponder=PCF7936&compatibilidadKd900=true
/search?modelo=C4&añoInicio=2010&añoFin=2015&page=2
```

## 🔧 Mantenimiento

### Agregar nuevo filtro:
1. Añadir campo a `SearchFilters` interface
2. Añadir parser en `useSearchFilters`
3. Añadir UI component en `FilterPanel`
4. Añadir lógica de API en `route.ts`

### Opciones predefinidas:
- **Marcas**: Definidas en `FilterPanel` (array `marcas`)
- **Chips**: Definidas en `FilterPanel` (array `chips`)
- **Botones**: Rango 1-6 botones

## ⚡ Rendimiento

- **Debouncing**: No implementado - búsquedas son manuales por botón
- **Cache**: Ninguno implementado actualmente
- **Paginación**: Implementada para manejar grandes resultados
- **URL sharing**: URLs son completamente shareables y bookmarkables

## 🚀 Mejoras Futuras

- [ ] Debouncing en inputs de texto
- [ ] Cache de resultados de búsqueda
- [ ] Filtros guardados/favoritos
- [ ] Búsqueda por rangos de compatibilidad
- [ ] Filtros por fecha de creación/modificación
- [ ] Exportación de resultados filtrados