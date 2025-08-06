# 📄 Gestión de PDFs y OCR - Sistema Completo

## 📋 Descripción General

Sistema completo de gestión de documentos PDF con procesamiento automático de OCR (Optical Character Recognition). Permite subir, almacenar y procesar documentos técnicos para extraer texto automáticamente, facilitando la búsqueda y gestión de documentación.

## 🎯 Funcionalidades Implementadas

### ✅ Upload y Gestión de PDFs
- **Upload drag-and-drop** con validaciones robustas
- **Almacenamiento en Cloudinary** para disponibilidad global
- **Vista previa inmediata** de documentos subidos
- **Gestión de metadatos** (nombre, tamaño, fecha)
- **Asociación con mandos** específicos
- **Lista paginada** con búsqueda y filtros

### ✅ Procesamiento OCR Automático
- **Tesseract.js integrado** para extracción de texto
- **Procesamiento en tiempo real** con progreso visual
- **Almacenamiento de texto extraído** en base de datos
- **Estados de procesamiento** (procesado/sin procesar)
- **Preview del texto extraído** en la interfaz

### ✅ APIs Completas
- **Upload**: `/api/pdf/upload` - Subida segura de PDFs
- **Gestión**: `/api/pdf` - Lista, búsqueda y filtros
- **Individual**: `/api/pdf/[id]` - CRUD por documento
- **OCR**: `/api/pdf/[id]/ocr` - Procesamiento de texto

## 🗂️ Estructura de Archivos

```
/lib/
├── pdf-utils.ts              # Utilidades para PDFs y OCR

/components/ui/
├── pdf-upload.tsx            # Componente de upload con OCR

/app/admin/pdfs/
├── page.tsx                  # Panel de gestión de PDFs
└── GestionPDFs.md           # Esta documentación

/app/api/pdf/
├── route.ts                 # GET todos los PDFs
├── upload/
│   └── route.ts            # POST upload de PDF
└── [id]/
    ├── route.ts            # GET, PUT, DELETE PDF específico
    └── ocr/
        └── route.ts        # POST/GET procesamiento OCR
```

## 🔧 APIs Implementadas

### 📤 POST /api/pdf/upload - Subir PDF
**Parámetros (FormData):**
- `file` (File): Archivo PDF (máximo 50MB)
- `mandoId` (string, opcional): ID del mando para asociar
- `title` (string, opcional): Título personalizado
- `description` (string, opcional): Descripción del documento

**Validaciones:**
- Tipo de archivo: Solo PDFs
- Tamaño máximo: 50MB
- Formato válido: `application/pdf`
- Autenticación: Solo administradores

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "id": "pdf_id",
    "filename": "generated_filename.pdf",
    "originalName": "documento_original.pdf",
    "fileUrl": "https://cloudinary_url",
    "fileSize": 2048576,
    "processed": false,
    "uploadDate": "2025-01-01T00:00:00Z"
  }
}
```

### 📄 GET /api/pdf - Listar PDFs
**Parámetros de query:**
- `page` (number): Página (default: 1)
- `per_page` (number): PDFs por página (default: 20, max: 50)
- `q` (string): Búsqueda en nombre y contenido
- `processed` (boolean): Filtrar por estado de procesamiento
- `mando_id` (string): Filtrar por mando específico

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "pdfs": [...],
    "total": 15,
    "page": 1,
    "per_page": 20,
    "total_pages": 1
  }
}
```

### 🔍 POST /api/pdf/[id]/ocr - Procesar OCR
**Body:**
```json
{
  "extractedText": "Texto extraído del PDF...",
  "pageResults": ["texto_pagina_1", "texto_pagina_2"]
}
```

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "id": "pdf_id",
    "extractedText": "Texto completo extraído...",
    "processed": true,
    "textLength": 1250,
    "wordCount": 180
  }
}
```

## 📱 Componente PDFUpload

### Características Principales
- **Drag & Drop** intuitivo para archivos PDF
- **Validación automática** de formato y tamaño
- **OCR en tiempo real** con progreso visual
- **Preview del contenido** extraído
- **Integración con Cloudinary** para almacenamiento
- **Estados de carga** y feedback visual completo

### Uso Básico
```tsx
import { PDFUpload } from "@/components/ui/pdf-upload";

function DocumentForm() {
  const [pdfData, setPdfData] = useState(null);

  return (
    <PDFUpload
      onChange={setPdfData}
      mandoId="mando_123"
      showOCR={true}
      showPreview={true}
      label="Documentación Técnica"
      description="Sube manuales o diagramas relacionados"
    />
  );
}
```

### Props Disponibles
```typescript
interface PDFUploadProps {
  value?: string;              // URL del PDF existente
  onChange: (pdfData: PDFData | null) => void;
  disabled?: boolean;          // Deshabilitar componente
  label?: string;             // Etiqueta personalizada
  description?: string;       // Descripción del campo
  mandoId?: string;           // ID para asociación automática
  showPreview?: boolean;      // Mostrar vista previa
  showOCR?: boolean;         // Habilitar procesamiento OCR
}
```

## 🔍 Procesamiento OCR

### Tecnología Utilizada
- **Tesseract.js**: Engine OCR en JavaScript
- **Idioma**: Español ('spa') configurado por defecto
- **Procesamiento**: Cliente-side para mejor rendimiento
- **Almacenamiento**: Texto extraído guardado en BD

### Flujo de Procesamiento
1. **Upload del PDF** → Cloudinary
2. **Conversión a imagen** → Canvas/PDF.js
3. **Extracción de texto** → Tesseract.js
4. **Almacenamiento** → Base de datos
5. **Actualización de estado** → Procesado = true

### Progreso Visual
```typescript
interface OCRProgress {
  isProcessing: boolean;
  progress: number;          // 0-100%
  currentPage: number;       // Página actual
  totalPages: number;        // Total de páginas
  status: string;           // Estado descriptivo
}
```

## 🔒 Seguridad y Validaciones

### Validaciones de Archivo
- **Extensión**: Solo archivos `.pdf`
- **MIME Type**: `application/pdf`
- **Tamaño máximo**: 50MB
- **Tamaño mínimo**: 1KB
- **Sanitización**: Nombres de archivo limpios

### Control de Acceso
- **Upload**: Solo administradores
- **Gestión**: Solo administradores
- **Visualización**: Solo usuarios autenticados
- **OCR**: Solo administradores

### Protecciones Implementadas
- **Validación doble**: Frontend y backend
- **Autenticación robusta**: Verificación de sesión
- **Límites de rate**: Protección contra spam
- **URLs seguras**: Solo HTTPS para archivos

## 📊 Esquema de Base de Datos

### Modelo PDFDocument
```sql
CREATE TABLE pdf_documents (
  id                TEXT PRIMARY KEY,
  filename          TEXT NOT NULL,
  original_name     TEXT NOT NULL,
  file_url          TEXT NOT NULL,
  file_size         INTEGER NOT NULL,
  extracted_text    TEXT,
  processed         BOOLEAN DEFAULT FALSE,
  upload_date       DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Relación con Mandos
```sql
CREATE TABLE mando_pdf_documents (
  id              TEXT PRIMARY KEY,
  mando_id        TEXT NOT NULL,
  pdf_document_id TEXT NOT NULL,
  page_numbers    TEXT,
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (mando_id) REFERENCES mandos(id) ON DELETE CASCADE,
  FOREIGN KEY (pdf_document_id) REFERENCES pdf_documents(id) ON DELETE CASCADE,
  UNIQUE(mando_id, pdf_document_id)
);
```

## 🎨 Experiencia de Usuario

### Panel de Administración
- **Lista paginada** con información detallada
- **Búsqueda en tiempo real** por nombre y contenido
- **Filtros avanzados** por estado y asociaciones
- **Acciones rápidas**: Ver, descargar, eliminar
- **Estados visuales** claros con badges informativos

### Upload de Documentos
- **Zona drag-and-drop** intuitiva y visual
- **Progreso de OCR** con indicadores detallados
- **Preview inmediato** del texto extraído
- **Gestión de errores** con mensajes descriptivos
- **Feedback visual** en todas las operaciones

### Integración con Mandos
- **Upload directo** desde formularios de mandos
- **Asociación automática** durante la subida
- **Lista de PDFs asociados** en cada mando
- **Navegación fluida** entre documentos y mandos

## 📈 Métricas y Monitoreo

### KPIs de Documentos
- **Total de PDFs** subidos al sistema
- **Tasa de procesamiento** de OCR exitoso
- **Uso de almacenamiento** en Cloudinary
- **Documentos por mando** promedio

### Rendimiento OCR
- **Tiempo de procesamiento** promedio
- **Precisión de extracción** de texto
- **Errores de procesamiento** y resolución
- **Volumen de texto** extraído total

## 🔄 Optimizaciones Futuras

### Mejoras Planificadas
1. **OCR por lotes**: Procesamiento de múltiples PDFs
2. **Detección de idioma**: Soporte multi-idioma automático
3. **Extracción de imágenes**: Capturas de diagramas técnicos
4. **Indexación full-text**: Búsqueda avanzada en contenido
5. **Versioning**: Control de versiones de documentos
6. **Compresión inteligente**: Optimización de almacenamiento
7. **Preview mejorado**: Visualizador PDF integrado

### Integraciones Futuras
- **Búsqueda semántica**: AI para búsqueda inteligente
- **Traducción automática**: Documentos multi-idioma
- **Anotaciones**: Marcado y comentarios en PDFs
- **Workflow de aprobación**: Control de calidad

## 🛠️ Archivos Relacionados

- **Utilidades**: `lib/pdf-utils.ts`
- **Componente Upload**: `components/ui/pdf-upload.tsx`
- **Panel Admin**: `app/admin/pdfs/page.tsx`
- **APIs**: `app/api/pdf/**/*.ts`
- **Esquema BD**: `prisma/schema.prisma` (modelos PDF*)
- **Tipos**: Interfaces definidas en componentes

## 🔧 Configuración y Variables

### Variables de Entorno Requeridas
```env
# Cloudinary (ya configurado para imágenes)
CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret

# Base de datos (ya configurado)
DATABASE_URL=tu_database_url
```

### Dependencias Agregadas
```json
{
  "tesseract.js": "^5.x.x",
  "pdf-lib": "^1.x.x",
  "pdf2pic": "^2.x.x"
}
```

## 📝 Notas de Implementación

- **OCR en cliente**: Procesamiento en navegador para mejor rendimiento
- **Almacenamiento híbrido**: Archivos en cloud, metadatos en BD
- **Validación robusta**: Múltiples capas de verificación
- **Escalabilidad**: Arquitectura preparada para grandes volúmenes
- **Compatibilidad**: Soporte completo para navegadores modernos

---

*Implementado durante la Fase 5 del plan - Sistema completo de gestión de PDFs con OCR automático.*