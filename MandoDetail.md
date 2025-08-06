# Sistema de Detalle de Mandos - Documentación

## Descripción
Página completa de detalle de mando individual con especificaciones técnicas, códigos de glosario, documentación PDF y navegación contextual.

## Archivos Relacionados

### API Route
- `app/api/mandos/[id]/route.ts` - Endpoint para obtener detalle completo de mando

### Página de Detalle
- `app/mandos/[id]/page.tsx` - Página de detalle con layout completo

### Componentes Relacionados
- `components/search/mando-card.tsx` - Contiene link hacia detalle
- `components/ui/separator.tsx` - Separadores visuales
- `components/ui/card.tsx` - Layout de secciones
- `components/ui/badge.tsx` - Tags y categorías

## Funcionalidades Implementadas

### 🔍 **Información Completa del Mando**

#### **Header Principal**
- **Imagen placeholder** (preparado para imágenes reales)
- **Marca y modelo** como título principal  
- **Rango de años** con formato inteligente
- **Referencia original** en formato código
- **Breadcrumb navigation** con botón volver

#### **Especificaciones Técnicas**
```typescript
interface TechnicalSpecs {
  botones: number;                    // Número de botones
  chip_transponder?: string;          // Tipo de chip/transponder
  compatibilidad_kd900: boolean;      // Compatible con KD900
  compatibilidad_kd_x2: boolean;      // Compatible con KD-X2
  referencia_original?: string;       // Código de referencia original
}
```

### 📚 **Sistema de Códigos Técnicos**

#### **Códigos de Glosario Expandidos**
- **Integración completa** con tabla `glosario_entries`
- **Descripción detallada** de cada código
- **Información adicional** en campo `detalles`
- **Referencias cruzadas** bidireccionales

#### **Visualización Contextual**
```typescript
interface GlosarioEntry {
  codigo: string;        // Ej: "(11)", "(12)"
  descripcion: string;   // Descripción principal
  detalles?: string;     // Información adicional detallada
}
```

### 📄 **Documentación PDF Vinculada**

#### **PDFs Relacionados**
- **Lista de documentos** técnicos asociados
- **Nombres originales** de archivos
- **Páginas específicas** referenciadas
- **Links directos** para visualización

#### **Metadatos de Documentos**
```typescript
interface PDFDocument {
  id: string;
  filename: string;         // Nombre del archivo
  original_name: string;    // Nombre original del upload
  file_url: string;         // URL de acceso al PDF
  page_numbers: number[];   // Páginas específicas del mando
}
```

## Layout y Diseño

### **Estructura de 3 Columnas**
- **Columna Principal (2/3)**: Información detallada y contenido expandido
- **Sidebar (1/3)**: Información rápida y acciones contextuales

### **Secciones Principales**

#### **1. Header con Imagen**
- **Placeholder visual** con icono de coche
- **Información básica** siempre visible
- **Referencias técnicas** destacadas

#### **2. Especificaciones Técnicas**
- **Grid responsivo** para especificaciones
- **Badges visuales** para compatibilidad
- **Separadores visuales** entre secciones

#### **3. Códigos Técnicos y Observaciones**
- **Expansión completa** de códigos de glosario
- **Formato estructurado** con descripciones
- **Border visual** para detalles adicionales

#### **4. Documentación Técnica**
- **Lista de PDFs** con metadatos
- **Indicadores de páginas** específicas
- **Botones de acción** para abrir documentos

### **Sidebar Features**

#### **Información Rápida**
- **Resumen compacto** de especificaciones principales
- **Vista de tabla** key-value para fácil lectura
- **Información esencial** siempre visible

#### **Códigos de Referencia**
- **Tags visuales** de códigos de glosario
- **Font monospace** para códigos técnicos
- **Agrupación visual** compacta

#### **Acciones Contextuales** 
- **Ver Glosario** completo
- **Nueva Búsqueda** directa
- **Navegación rápida** a secciones relacionadas

## API de Detalle

### Endpoint: `GET /api/mandos/[id]`

#### **Parámetros**
```typescript
{
  id: string;  // ID único del mando
}
```

#### **Respuesta Completa**
```typescript
{
  success: boolean;
  data: {
    // Información básica del mando
    id: string;
    marca: string;
    modelo: string;
    año_inicio: number;
    año_fin?: number;
    imagen_url?: string;
    botones: number;
    chip_transponder?: string;
    compatibilidad_kd900: boolean;
    compatibilidad_kd_x2: boolean;
    referencia_original?: string;
    glosario_codes?: string;
    created_at: Date;
    updated_at: Date;
    
    // Datos relacionados (JOIN queries)
    pdf_documents: PDFDocument[];     // PDFs vinculados
    glosario_entries: GlosarioEntry[]; // Códigos expandidos
  }
}
```

### **Query Optimizada con JOINs**
```sql
-- Consulta principal del mando
SELECT * FROM mandos WHERE id = ?

-- PDFs relacionados (many-to-many)
SELECT pdf.*, mpd.page_numbers 
FROM pdf_documents pdf
JOIN mando_pdf_documents mpd ON pdf.id = mpd.pdf_document_id
WHERE mpd.mando_id = ?

-- Códigos de glosario expandidos
SELECT * FROM glosario_entries 
WHERE codigo IN (codes_from_mando_glosario_codes)
```

## Navegación y UX

### **Flujo de Usuario Optimizado**

#### **Entrada Desde Búsqueda**
1. **Búsqueda** → Resultados → **MandoCard.click**
2. **Navegación** → `/mandos/[id]`
3. **Detalle completo** → Información expandida
4. **Botón volver** → Regresa a búsqueda con estado

#### **Navegación Contextual**
- **Breadcrumb visual** con botones
- **Enlaces relacionados** a glosario
- **Acciones rápidas** en sidebar
- **Deep linking** con URLs amigables

### **Responsive Design**

#### **Desktop (lg+)**
- **Layout 3 columnas** optimizado
- **Sidebar fijo** para acceso rápido
- **Contenido expandido** en área principal

#### **Tablet (md)**
- **Layout 2 columnas** adaptativo
- **Sidebar stacked** debajo del contenido
- **Navegación táctil** optimizada

#### **Mobile (sm)**
- **Layout stacked** vertical
- **Información prioritizada** por relevancia
- **Botones tactil-friendly** grandes

## Casos de Uso Principales

### 1. **Consulta Técnica Completa**
```
Usuario busca: "Citroën C3 2010"
→ Selecciona resultado específico
→ Ve especificaciones completas + códigos técnicos
```

### 2. **Resolución de Incidencias**
```
Usuario encuentra código: "(12)"
→ Ve descripción completa y detalles
→ Entiende el problema específico del modelo
```

### 3. **Consulta de Documentación**
```
Usuario necesita: Manual técnico específico
→ Ve PDFs relacionados con páginas exactas
→ Accede directamente a documentación relevante
```

### 4. **Verificación de Compatibilidad**
```
Usuario programa: Mando con KD900
→ Verifica compatibilidad en especificaciones
→ Confirma procedimiento antes de programar
```

## Extensibilidad y Mejoras Futuras

### **Fase 3 - Funcionalidades Avanzadas**
- [ ] **Comparación de mandos** lado a lado
- [ ] **Mandos favoritos** con persistencia
- [ ] **Historial de visualizados** recientes
- [ ] **Compartir enlaces** con datos específicos

### **Fase 5 - Integración PDF**
- [ ] **Viewer PDF integrado** en la página
- [ ] **Highlights automáticos** en páginas relevantes
- [ ] **Extracción de texto** con OCR para búsqueda
- [ ] **Anotaciones** y notas personales

### **Fase 7 - Optimizaciones**
- [ ] **Lazy loading** de secciones pesadas
- [ ] **Image optimization** para fotos de mandos
- [ ] **PWA support** para acceso offline
- [ ] **Print-friendly** layout para documentación

## Performance y Optimización

### **Server-Side Rendering**
- **Static Generation** cuando sea posible
- **ISR (Incremental Static Regeneration)** para actualizaciones
- **Fetch optimizado** con parallel queries
- **Error boundaries** para degradación graceful

### **Client-Side Optimización**
- **Component memoization** para evitar re-renders
- **Lazy loading** de secciones no críticas
- **Image optimization** automática con Next.js
- **Bundle splitting** para código específico de detalle

### **Database Optimización**
- **Single query** para datos principales
- **Efficient JOINs** para datos relacionados
- **Índices específicos** en campos de búsqueda frecuente
- **Query caching** para datos estáticos

## Error Handling

### **Estados de Error Manejados**

#### **404 - Mando No Encontrado**
- **notFound()** automático de Next.js
- **Página 404 custom** con navegación útil
- **Sugerencias** de mandos similares

#### **500 - Error de Servidor**
- **Error boundary** con mensaje amigable
- **Fallback UI** con información básica
- **Retry automatico** para errores transitorios

#### **Network Errors**
- **Offline detection** y mensaje apropiado
- **Cached data** cuando sea posible
- **Manual retry** con botón explícito

## Accesibilidad (A11y)

### **Características Implementadas**
- **Semantic HTML** con headings apropiados
- **ARIA labels** en botones de acción
- **Keyboard navigation** completa
- **Screen reader** friendly con descripciones
- **Color contrast** cumple WCAG 2.1 AA
- **Focus management** apropiado

### **Próximas Mejoras**
- [ ] **Skip navigation** links
- [ ] **High contrast** mode
- [ ] **Reduced motion** support
- [ ] **Screen reader** announcements para cambios dinámicos

---
*Documentación actualizada: Enero 2024 - Fase 2 del Plan de Implementación*