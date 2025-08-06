# 🚗 Gestión de Mandos - Panel de Administración

## 📋 Descripción General

Sistema completo de CRUD (Crear, Leer, Actualizar, Eliminar) para la gestión de mandos de coche en el panel de administración. Permite a los administradores gestionar toda la base de datos de mandos de forma eficiente y segura.

## 🎯 Funcionalidades Implementadas

### ✅ APIs CRUD Completas
- **GET** `/api/mandos` - Listar todos los mandos (paginado, con búsqueda)
- **POST** `/api/mandos` - Crear nuevo mando
- **GET** `/api/mandos/[id]` - Obtener mando específico
- **PUT** `/api/mandos/[id]` - Actualizar mando existente
- **DELETE** `/api/mandos/[id]` - Eliminar mando

### ✅ Páginas de Gestión
- **Lista Principal**: `/admin/mandos` - Tabla con búsqueda, paginación y acciones
- **Crear Nuevo**: `/admin/mandos/nuevo` - Formulario completo de creación
- **Editar Existente**: `/admin/mandos/[id]/editar` - Formulario de edición pre-cargado

### ✅ Componentes y Features
- Tabla responsive con todos los datos del mando
- Búsqueda en tiempo real por marca, modelo y referencia
- Paginación automática (20 mandos por página)
- Validaciones de formulario completas
- Notificaciones toast para feedback al usuario
- Confirmación de eliminación con dialog modal
- Control de permisos (solo administradores)

## 🗂️ Estructura de Archivos

```
/app/admin/mandos/
├── page.tsx                    # Lista principal de mandos
├── nuevo/
│   └── page.tsx               # Formulario crear nuevo mando
├── [id]/
│   └── editar/
│       └── page.tsx           # Formulario editar mando
└── GestionMandos.md          # Esta documentación

/app/api/mandos/
├── route.ts                   # GET todos, POST crear
├── [id]/
│   └── route.ts              # GET uno, PUT actualizar, DELETE eliminar
└── search/
    └── route.ts              # API búsqueda existente
```

## 🔧 APIs Implementadas

### 📝 POST /api/mandos - Crear Mando
**Campos requeridos:**
- `marca` (string): Marca del vehículo
- `modelo` (string): Modelo del vehículo  
- `añoInicio` (number): Año de inicio de fabricación
- `botones` (number): Número de botones del mando

**Campos opcionales:**
- `añoFin` (number): Año de fin de fabricación
- `chipTransponder` (string): Tipo de chip transponder
- `compatibilidadKd900` (boolean): Compatible con KD900
- `compatibilidadKdX2` (boolean): Compatible con KD-X2
- `referenciaOriginal` (string): Referencia original del mando
- `imagenUrl` (string): URL de imagen del mando
- `glosarioCodes` (string): Códigos del glosario (separados por comas)

### ✏️ PUT /api/mandos/[id] - Actualizar Mando
Mismos campos que POST, actualiza el mando existente.

### 🗑️ DELETE /api/mandos/[id] - Eliminar Mando
Elimina el mando y sus relaciones automáticamente (onDelete: Cascade).

### 📋 GET /api/mandos - Listar Mandos (Admin)
**Parámetros de consulta:**
- `page` (number): Página a mostrar (default: 1)
- `per_page` (number): Mandos por página (default: 20, max: 50)
- `q` (string): Término de búsqueda

## 🔒 Control de Acceso

Todas las operaciones requieren:
- Usuario autenticado con NextAuth.js
- Rol de `ADMINISTRADOR` 
- Verificación en cada API endpoint y página

## 💾 Modelo de Datos

```typescript
interface Mando {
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
  created_at: string;
  updated_at: string;
}
```

## 🎨 Componentes UI Utilizados

- **Tabla**: `Table`, `TableBody`, `TableCell`, `TableHead`, `TableHeader`, `TableRow`
- **Formularios**: `Input`, `Label`, `Checkbox`, `Textarea`, `Button`
- **Feedback**: `Toaster` (Sonner), `AlertDialog` 
- **Layout**: `Card`, `CardContent`, `CardHeader`, `CardTitle`, `Badge`
- **Iconos**: `Car`, `Plus`, `Edit`, `Trash2`, `Save`, `ArrowLeft`, `Shield`, `Loader2`

## 🔗 Integración con Otras Funcionalidades

- **Dashboard Admin**: Enlaces directos desde acciones rápidas
- **Base de Datos**: Prisma ORM con modelo `Mando`
- **Autenticación**: NextAuth.js con verificación de roles
- **Glosario**: Vinculación a través de `glosario_codes`
- **PDFs**: Relación many-to-many con documentos PDF

## 🚀 Próximos Pasos (Fase 4 Restante)

- **Upload de Imágenes**: Sistema de carga de imágenes para mandos
- **CRUD Glosario**: Gestión de entradas del glosario técnico
- **Gestión de Usuarios**: Lista y asignación de roles
- **Historial de Actividad**: Registro de acciones administrativas

## 📊 Métricas y Rendimiento

- **Paginación**: 20 mandos por página para optimizar carga
- **Búsqueda**: Indizada en base de datos (marca, modelo)
- **Validaciones**: Cliente y servidor para mejor UX
- **Estados de Carga**: Loading states en todas las operaciones

---

**Última actualización**: Febrero 2025  
**Desarrollado por**: Jorge  
**Estado**: ✅ Completado - Fase 4 CRUD Mandos