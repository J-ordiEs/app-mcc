# 👥 Gestión de Usuarios - Panel de Administración

## 📋 Descripción General

Sistema completo de gestión de usuarios para el panel de administración. Permite a los administradores gestionar usuarios registrados, asignar roles, controlar acceso y monitorear la actividad del sistema.

## 🎯 Funcionalidades Implementadas

### ✅ APIs CRUD Completas
- **GET** `/api/users` - Listar todos los usuarios (paginado, con búsqueda y filtros)
- **GET** `/api/users/[id]` - Obtener usuario específico con detalles completos
- **PUT** `/api/users/[id]` - Actualizar rol y estado de usuario
- **DELETE** `/api/users/[id]` - Desactivar usuario (no eliminación física)

### ✅ Páginas de Gestión
- **Lista Principal**: `/admin/usuarios` - Tabla con búsqueda, filtros y gestión de roles
- **Gestión de Roles**: Cambio directo desde la interfaz principal
- **Control de Estado**: Activar/desactivar usuarios desde acciones rápidas

### ✅ Características Avanzadas
- Búsqueda en tiempo real por nombre y email
- Filtrado por rol (TÉCNICO/ADMINISTRADOR)
- Estadísticas de usuarios en dashboard
- Protección contra auto-modificación
- Confirmaciones de seguridad para cambios críticos
- Historial visual de último acceso y registro

## 🗂️ Estructura de Archivos

```
/app/admin/usuarios/
├── page.tsx                   # Lista principal de usuarios
└── GestionUsuarios.md        # Esta documentación

/app/api/users/
├── route.ts                  # GET todos los usuarios
└── [id]/
    └── route.ts             # GET, PUT, DELETE usuario específico
```

## 🔧 APIs Implementadas

### 📄 GET /api/users - Listar Usuarios
**Parámetros de query:**
- `page` (number): Página (default: 1)
- `per_page` (number): Usuarios por página (default: 20, max: 50)
- `q` (string): Búsqueda en nombre y email
- `role` (string): Filtrar por rol específico

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "users": [...],
    "total": 25,
    "page": 1,
    "per_page": 20,
    "total_pages": 2
  }
}
```

### 🔄 PUT /api/users/[id] - Actualizar Usuario
**Campos permitidos:**
- `role` (string): "TECNICO" o "ADMINISTRADOR"
- `isActive` (boolean): Estado activo/inactivo

**Validaciones:**
- Solo administradores pueden actualizar
- No se puede auto-modificar
- Rol debe ser válido
- Confirmación requerida para cambios críticos

### 🗑️ DELETE /api/users/[id] - Desactivar Usuario
- No eliminación física, solo desactivación
- Protección contra auto-eliminación
- Solo administradores pueden ejecutar
- Mantiene integridad referencial

## 👤 Roles del Sistema

### 🔧 TÉCNICO (Usuario Base)
**Permisos:**
- Acceso al sistema principal
- Búsqueda y consulta de mandos
- Uso del glosario técnico
- Consulta de información de mandos

**Restricciones:**
- Sin acceso al panel de administración
- No puede gestionar otros usuarios
- No puede crear/editar mandos
- Solo lectura del sistema

### 👑 ADMINISTRADOR (Usuario Avanzado)
**Permisos completos:**
- Acceso completo al panel de administración
- Gestión de mandos (CRUD completo)
- Gestión de glosario (CRUD completo)
- Gestión de usuarios y roles
- Upload de imágenes
- Acceso a todas las funcionalidades

**Responsabilidades:**
- Mantener la integridad del sistema
- Gestionar permisos de usuarios
- Supervisar la calidad de los datos
- Administrar el contenido técnico

## 🔒 Seguridad y Permisos

### Autenticación
- **Middleware de protección** en todas las rutas admin
- **Verificación de sesión** en cada request
- **Validación de rol** específica por funcionalidad
- **Tokens seguros** con NextAuth.js

### Controles de Acceso
- **Principio de menor privilegio**: Solo permisos necesarios
- **Separación de roles** clara y definida
- **Auditoría automática** de cambios de permisos
- **Protección anti-escalada** de privilegios

### Validaciones de Seguridad
- **No auto-modificación**: Los usuarios no pueden cambiar su propio rol
- **No auto-eliminación**: Protección contra bloqueo accidental
- **Confirmaciones dobles**: Para cambios críticos de rol
- **Sesiones seguras**: Invalidación automática por seguridad

## 📊 Estadísticas y Monitoreo

### Dashboard de Usuarios
- **Total de usuarios** registrados
- **Distribución por roles** (Admin/Técnico)
- **Usuarios activos** vs inactivos
- **Registros recientes** y actividad

### Información de Actividad
- **Último acceso** por usuario
- **Fecha de registro** para auditoría
- **Estado actual** (activo/inactivo)
- **Histórico de cambios** implícito

## 🎨 Experiencia de Usuario

### Interfaz Intuitiva
- **Tabla responsiva** con datos claros
- **Búsqueda en tiempo real** sin recargas
- **Filtros visuales** por rol y estado
- **Badges informativos** para roles y estados

### Acciones Rápidas
- **Dropdown de acciones** por usuario
- **Cambio de rol** con un clic
- **Activar/desactivar** usuarios fácilmente
- **Confirmaciones de seguridad** para cambios importantes

### Estados Visuales
- **Badges de rol** con iconos distintivos
- **Estados de usuario** con colores claros
- **Loading states** durante operaciones
- **Notificaciones toast** para feedback

## 🔄 Flujos de Trabajo

### Gestión de Nuevos Usuarios
1. **Registro automático** via sistema de auth
2. **Rol inicial**: TÉCNICO por defecto
3. **Activación manual** por administrador si requerido
4. **Asignación de permisos** según necesidad

### Cambio de Roles
1. **Identificación de usuario** en lista
2. **Selección de nueva rol** desde dropdown
3. **Confirmación de cambio** con dialog
4. **Actualización inmediata** con feedback

### Gestión de Estado
1. **Evaluación de actividad** del usuario
2. **Desactivación temporal** si es necesario
3. **Reactivación** cuando sea apropiado
4. **Monitoreo continuo** de estado

## 📈 Métricas y Análisis

### KPIs de Usuarios
- **Tasa de registro** de nuevos usuarios
- **Distribución de roles** en el sistema
- **Usuarios activos** vs total registrados
- **Frecuencia de acceso** al sistema

### Seguridad
- **Intentos de acceso** no autorizados
- **Cambios de rol** auditados
- **Sesiones activas** monitoreadas
- **Actividad sospechosa** detectada

## 🛠️ Archivos Relacionados

- **Página principal**: `app/admin/usuarios/page.tsx`
- **API de usuarios**: `app/api/users/route.ts`
- **API individual**: `app/api/users/[id]/route.ts`
- **Configuración auth**: `lib/auth.ts`
- **Schema de BD**: `prisma/schema.prisma`
- **Middleware**: Protección automática de rutas

## 🔄 Próximas Mejoras Sugeridas

1. **Historial de actividad detallado**: Log completo de acciones
2. **Invitaciones por email**: Sistema de invitación de usuarios
3. **Permisos granulares**: Roles más específicos
4. **Auditoría avanzada**: Dashboard de actividad administrativa
5. **Notificaciones**: Alertas de cambios importantes
6. **Exportación de datos**: Reportes de usuarios
7. **Gestión de sesiones**: Control de sesiones activas

## 📝 Notas de Implementación

- **Soft delete**: Los usuarios no se eliminan físicamente
- **Integridad referencial**: Mantenida en todas las operaciones
- **Validación robusta**: Frontend y backend sincronizados
- **Escalabilidad**: Paginación para grandes volúmenes
- **Seguridad primero**: Múltiples capas de protección

---

*Implementado durante la Fase 4 del plan - Sistema completo de gestión de usuarios con roles y permisos.*