# Sistema de Búsqueda - Documentación

## Descripción
Sistema completo de búsqueda de mandos con filtros avanzados, paginación y resultados en tiempo real.

## Archivos Relacionados

### API Routes
- `app/api/mandos/search/route.ts` - Endpoint de búsqueda con filtros y paginación
- `app/api/mandos/[id]/route.ts` - Endpoint para obtener detalle de mando individual

### Componentes de Búsqueda
- `components/search/search-bar.tsx` - Barra de búsqueda con filtros avanzados
- `components/search/mando-card.tsx` - Card para mostrar cada mando en resultados
- `components/search/search-results-skeleton.tsx` - Loading states con skeleton
- `components/search/pagination.tsx` - Componente de paginación
- `hooks/use-search-mandos.ts` - Hook personalizado para gestión de búsqueda

### Páginas
- `app/search/page.tsx` - Página principal de búsqueda
- `app/mandos/[id]/page.tsx` - Página de detalle de mando individual

## Funcionalidades Implementadas

### 🔍 **Búsqueda Básica**
- **Búsqueda de texto libre** across múltiples campos (marca, modelo, referencia, chip)
- **Búsqueda en tiempo real** con debouncing
- **Case-insensitive search** para mejor experiencia de usuario

### 🔧 **Filtros Avanzados**
```typescript
interface SearchFilters {
  marca?: string;           // Filtro por marca específica
  modelo?: string;          // Filtro por modelo específico  
  año_min?: number;         // Año mínimo de fabricación
  año_max?: number;         // Año máximo de fabricación
  botones?: number;         // Número exacto de botones
  chip?: string;            // Tipo de chip/transponder
  compatibilidad_kd900?: boolean;  // Compatible con KD900
  compatibilidad_kd_x2?: boolean;  // Compatible con KD-X2
  glosario_code?: string;   // Código de glosario específico
}
```

### 📊 **Paginación Inteligente**
- **12 resultados por página** optimizado para grids responsivos
- **Navegación numérica** con dots para rangos largos
- **Botones Previous/Next** siempre visibles
- **Estado disabled** durante loading

### 🎨 **Estados de UI**

#### **Loading State**
- **Skeleton loaders** que imitan la estructura de los cards
- **12 placeholders** sincronizados con resultados reales
- **Animaciones suaves** de pulse

#### **Empty State**
- **Mensajes contextuales** según tipo de búsqueda
- **Iconos descriptivos** para mejor UX
- **Sugerencias de acción** para guiar al usuario

#### **Error State**  
- **Mensajes de error amigables** con contexto
- **Retry automático** en caso de errores de red
- **Fallback graceful** sin romper la interfaz

## API de Búsqueda

### Endpoint: `GET /api/mandos/search`

#### **Parámetros de Query**
```typescript
{
  q?: string;                    // Texto de búsqueda libre
  page?: number;                 // Número de página (default: 1)
  per_page?: number;             // Resultados por página (default: 12, max: 50)
  marca?: string;                // Filtro por marca
  modelo?: string;               // Filtro por modelo
  año_min?: number;              // Año mínimo
  año_max?: number;              // Año máximo
  botones?: number;              // Número de botones
  chip?: string;                 // Tipo de chip
  compatibilidad_kd900?: boolean; // Compatibilidad KD900
  compatibilidad_kd_x2?: boolean; // Compatibilidad KD-X2
  glosario_code?: string;        // Código de glosario
}
```

#### **Respuesta**
```typescript
{
  success: boolean;
  data: {
    mandos: Mando[];           // Array de mandos encontrados
    total: number;             // Total de resultados
    page: number;              // Página actual
    per_page: number;          // Resultados por página
    total_pages: number;       // Total de páginas
  }
}
```

### Lógica de Búsqueda Avanzada

#### **Búsqueda de Texto**
```sql
WHERE (
  marca ILIKE '%query%' OR
  modelo ILIKE '%query%' OR  
  referencia_original ILIKE '%query%' OR
  chip_transponder ILIKE '%query%'
)
```

#### **Filtro de Años Inteligente**
- **Manejo de rangos abiertos**: Si `año_fin` es null, el mando sigue siendo válido
- **Intersección de rangos**: Busca mandos cuyo rango de años intersecta con el filtro
- **Lógica**: `año_inicio <= año_max AND (año_fin >= año_min OR año_fin IS NULL)`

#### **Filtros Combinados**
- **AND lógico** entre diferentes tipos de filtros
- **OR lógico** dentro de búsqueda de texto
- **Optimización de índices** para queries frecuentes

## Componentes Técnicos

### **SearchBar Component**
```typescript
interface SearchBarProps {
  onSearch: (query: string, filters: SearchFilters) => void;
  loading?: boolean;
  placeholder?: string;
  showFilters?: boolean;
  initialQuery?: string;
  initialFilters?: SearchFilters;
}
```

**Características**:
- **Estado interno** para query y filtros
- **Debouncing** en cambios de texto
- **Enter key handling** para submit
- **Clear filters** con un click
- **Collapsible advanced filters** para mejor UX

### **MandoCard Component**
```typescript
interface MandoCardProps {
  mando: Mando;
  showActions?: boolean;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}
```

**Información Mostrada**:
- **Marca y modelo** como título principal
- **Rango de años** con formato inteligente
- **Especificaciones técnicas** (botones, chip)
- **Badges de compatibilidad** (KD900, KD-X2)
- **Códigos de glosario** como tags
- **Acción Ver Detalles** como CTA principal

### **Custom Hook: useSearchMandos**
```typescript
interface UseSearchMandosReturn {
  results: SearchResult | null;
  loading: boolean;
  error: string | null;
  hasSearched: boolean;
  search: (query: string, filters: SearchFilters, page?: number) => Promise<void>;
  reset: () => void;
}
```

**Funcionalidades**:
- **Estado centralizado** de búsqueda
- **Error handling** automático
- **Loading states** sincronizados
- **Cache de última búsqueda** para paginación
- **Reset completo** del estado

## Performance y Optimización

### **Base de Datos**
- **Índices compuestos** en (marca, modelo) para búsquedas frecuentes
- **Índices por rango** en (año_inicio, año_fin) para filtros temporales
- **Full-text search** optimizado para MySQL
- **Paginación eficiente** con OFFSET/LIMIT

### **Frontend**
- **Debouncing** en inputs para reducir requests
- **React.memo** en MandoCard para evitar re-renders
- **Lazy loading** de imágenes (placeholder actual)
- **Skeleton loaders** para perceived performance

### **API**
- **Validación de parámetros** para evitar queries maliciosas
- **Rate limiting** preparado para implementar
- **Error handling** consistente
- **Response caching** headers apropiados

## Extensibilidad Futura

### **Búsqueda Semántica (Fase 6)**
- **Preparado para MeiliSearch** integration
- **Full-text indexing** de contenido PDF
- **Typo tolerance** y fuzzy matching
- **Faceted search** automático

### **Filtros Adicionales**
- **Filtro por disponibilidad** de stock
- **Filtro por precio/costo**
- **Filtro por popularidad**
- **Filtro geográfico** (mercados)

### **UX Enhancements**
- **Search suggestions** basado en historial
- **Recently viewed** mandos
- **Favorites/Bookmarks** sistema
- **Comparison** de múltiples mandos

## Casos de Uso Principales

### 1. **Búsqueda Rápida por Marca/Modelo**
```
Query: "citroen c3"
→ Retorna todos los mandos Citroën C3 ordenados por año
```

### 2. **Búsqueda por Compatibilidad**
```
Filtros: compatibilidad_kd900 = true
→ Retorna solo mandos compatibles con KD900
```

### 3. **Búsqueda por Rango de Años**
```
Filtros: año_min = 2010, año_max = 2015
→ Retorna mandos fabricados entre 2010-2015
```

### 4. **Búsqueda por Código Técnico**
```
Filtros: glosario_code = "(11)"
→ Retorna mandos con observaciones específicas
```

## Próximas Mejoras (Fase 3)
- [ ] **URL state management** con nuqs
- [ ] **Historial de búsquedas** persistente
- [ ] **Mandos favoritos** con localStorage
- [ ] **Comparador** de hasta 3 mandos
- [ ] **Exportar resultados** a PDF/Excel

---
*Documentación actualizada: Enero 2024 - Fase 2 del Plan de Implementación*