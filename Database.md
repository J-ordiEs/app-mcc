# Base de Datos - Documentación

## Descripción
Sistema de base de datos MySQL con Prisma ORM para gestionar mandos de coche, glosario técnico y documentación PDF.

## Archivos Relacionados

### Configuración Principal
- `prisma/schema.prisma` - Schema de base de datos Prisma
- `lib/db.ts` - Cliente Prisma singleton
- `prisma/seed.ts` - Datos de ejemplo para testing
- `types/index.ts` - Tipos TypeScript para la aplicación

### Schema de Base de Datos

#### Tabla `usuarios`
```prisma
model Usuario {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String
  role      Role     @default(TECNICO)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

enum Role {
  TECNICO
  ADMINISTRADOR
}
```

**Propósito**: Gestión de usuarios con roles diferenciados para acceso al sistema.

#### Tabla `mandos`
```prisma
model Mando {
  id                   String   @id @default(cuid())
  marca                String
  modelo               String
  añoInicio            Int
  añoFin               Int?
  imagenUrl            String?
  botones              Int
  chipTransponder      String?
  compatibilidadKd900  Boolean  @default(false)
  compatibilidadKdX2   Boolean  @default(false)
  referenciaOriginal   String?
  glosarioCodes        String?  @db.Text // Comma-separated codes
  createdAt            DateTime @default(now())
  updatedAt            DateTime @updatedAt
}
```

**Propósito**: Almacena información técnica completa de cada mando de coche.

**Campos Clave**:
- `glosarioCodes`: Códigos del glosario separados por comas (ej: "(11),(12)")
- `compatibilidadKd900/KdX2`: Compatibilidad con dispositivos de programación
- `chipTransponder`: Tipo de chip utilizado (ID46, ID47, etc.)

#### Tabla `glosario_entries`
```prisma
model GlosarioEntry {
  id               String   @id @default(cuid())
  codigo           String   @unique
  descripcion      String
  detalles         String?  @db.Text
  mandosAfectados  String?  @db.Text // Comma-separated mando IDs
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
}
```

**Propósito**: Códigos de referencia técnica y casos especiales.

**Ejemplos de Códigos**:
- `(11)`: Compatibilidad con palas CIT1 y HUHCA
- `(12)`: Problemas con cierre centralizado
- `(13)`: Procedimientos especiales de programación

#### Tabla `pdf_documents`
```prisma
model PDFDocument {
  id              String   @id @default(cuid())
  filename        String
  originalName    String
  fileUrl         String
  fileSize        Int
  extractedText   String?  @db.LongText
  uploadDate      DateTime @default(now())
  processed       Boolean  @default(false)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}
```

**Propósito**: Almacena documentos PDF y texto extraído via OCR.

#### Tabla `mando_pdf_documents` (Relación Many-to-Many)
```prisma
model MandoPdfDocument {
  id            String      @id @default(cuid())
  mandoId       String
  pdfDocumentId String
  pageNumbers   String?     @db.Text // Comma-separated page numbers
  createdAt     DateTime    @default(now())
}
```

**Propósito**: Vincula mandos específicos con páginas de documentos PDF.

### Configuración de la Base de Datos

#### Variables de Entorno Requeridas
```env
DATABASE_URL="mysql://username:password@localhost:3306/mandos_db"
```

#### Cliente Prisma (`lib/db.ts`)
- **Singleton pattern** para evitar múltiples conexiones
- **Query logging** habilitado en desarrollo
- **Global instance** para hot-reloading en desarrollo

### Datos de Ejemplo (Seed)

#### Mandos Precargados
- **Citroën C1** (2005-2012) - ID46, 2 botones, código (11)
- **Citroën C2** (2003-2009) - ID46, 2 botones, código (11)  
- **Citroën C3** (2002-2016) - ID46, 3 botones, código (11)
- **Citroën C4** (2004-2018) - ID46, 3 botones, código (12)
- **DS DS3** (2009-2019) - ID46, 3 botones, código (13)

#### Glosario Precargado
- **6 códigos** basados en documentación real
- **Descripciones detalladas** con procedimientos específicos
- **Mandos afectados** vinculados por código

### Scripts de Base de Datos

#### Comandos Disponibles
```bash
npm run db:generate  # Genera cliente Prisma
npm run db:push      # Aplica cambios al schema
npm run db:seed      # Carga datos de ejemplo
npm run db:studio    # Abre Prisma Studio
```

### Características Técnicas

#### Adaptación para MySQL
- **Arrays convertidos** a texto separado por comas
- **Campos TEXT** para contenido largo
- **Índices optimizados** para búsquedas frecuentes
- **Cascading deletes** para integridad referencial

#### Tipos TypeScript Generados
- **Interfaces automáticas** basadas en Prisma schema
- **Tipos de búsqueda** y filtros personalizados
- **Validación de datos** en tiempo de compilación

### Relaciones

#### Mandos ↔ PDFs
- **Many-to-Many** a través de `MandoPdfDocument`
- **Páginas específicas** vinculadas por mando
- **Metadatos** de relación (fecha de vinculación)

#### Glosario ↔ Mandos
- **Referencia por códigos** en campo `glosarioCodes`
- **Búsqueda bidireccional** (código → mandos, mando → códigos)
- **Flexibilidad** para múltiples códigos por mando

### Próximas Mejoras
- [ ] Histórico de cambios en mandos
- [ ] Estadísticas de uso por consultas
- [ ] Caché de búsquedas frecuentes
- [ ] Backup automático programado
- [ ] Replicación para alta disponibilidad

---
*Documentación actualizada: Enero 2024 - Fase 1 del Plan de Implementación*