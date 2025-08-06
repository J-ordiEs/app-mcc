# Historial de Actividad - Documentación

## Descripción
El componente `ActivityHistory` proporciona una interfaz para visualizar el historial de actividades del sistema o de usuarios específicos. Permite a los administradores monitorear las acciones realizadas en la aplicación.

## Ubicación
- **Archivo**: `components/admin/activity-history.tsx`
- **API Endpoints**: 
  - `/api/activity` - Historial del sistema
  - `/api/users/[id]/activity` - Historial de usuario específico

## Funcionalidades Implementadas

### ✅ Visualización de Actividad
- Lista de actividades con paginación
- Filtros por tipo de acción
- Información detallada de cada actividad
- Formato de fechas relativas (ej. "hace 2 horas")

### ✅ Tipos de Actividad Registradas
- **LOGIN/LOGOUT**: Inicios y cierres de sesión
- **CREATE/UPDATE/DELETE_MANDO**: Gestión de mandos
- **CREATE/UPDATE/DELETE_GLOSARIO**: Gestión del glosario
- **UPLOAD/DELETE_PDF**: Gestión de archivos PDF
- **UPDATE_USER_ROLE**: Cambios de rol de usuario
- **TOGGLE_USER_STATUS**: Activación/desactivación de usuarios
- **SEARCH_MANDOS**: Búsquedas realizadas
- **VIEW_MANDO_DETAIL**: Visualización de detalles

### ✅ Interfaz de Usuario
- Tabla responsive con información detallada
- Iconos distintivos por tipo de acción
- Badges con códigos de color por categoría
- Filtros dropdown para acciones específicas
- Paginación para navegación eficiente

## Estructura de Datos

### ActivityLog Model
```typescript
{
  id: string;
  userId: string;
  action: ActivityAction;
  entity?: string;        // "mando", "glosario", "user", etc.
  entityId?: string;      // ID del elemento afectado
  details?: string;       // JSON con detalles adicionales
  ipAddress?: string;     // IP del usuario
  userAgent?: string;     // User agent del navegador
  createdAt: string;      // Timestamp de la actividad
  user: {
    name: string;
    email: string;
  }
}
```

### Detalles Adicionales
El campo `details` almacena información específica como:
- Nombres de entidades afectadas
- Valores anteriores y nuevos en actualizaciones
- Email del usuario objetivo en cambios de rol
- Información contextual relevante

## Permisos y Seguridad

### Acceso al Historial del Sistema
- **Restricción**: Solo administradores
- **Endpoint**: `/api/activity`
- **Funcionalidad**: Ver toda la actividad del sistema

### Acceso al Historial de Usuario
- **Restricción**: Administradores pueden ver cualquier usuario
- **Restricción**: Usuarios pueden ver solo su propia actividad
- **Endpoint**: `/api/users/[id]/activity`

## Configuración y Uso

### Props del Componente
```typescript
interface ActivityHistoryProps {
  userId?: string;        // Opcional: ID del usuario específico
  showUserInfo?: boolean; // Mostrar información del usuario
  maxHeight?: string;     // Altura máxima del contenedor
}
```

### Ejemplo de Uso
```tsx
// Historial del sistema (solo admins)
<ActivityHistory 
  showUserInfo={true}
  maxHeight="500px"
/>

// Historial de usuario específico
<ActivityHistory 
  userId="user123"
  showUserInfo={false}
  maxHeight="400px"
/>
```

## Implementación Técnica

### Logging de Actividad
El sistema utiliza `lib/activity-logger.ts` para registrar actividades:

```typescript
await logActivity({
  userId: "user123",
  action: "UPDATE_USER_ROLE",
  entity: "user",
  entityId: "target-user-id",
  details: {
    targetUser: "usuario@ejemplo.com",
    oldRole: "TECNICO",
    newRole: "ADMINISTRADOR"
  },
  ipAddress: req.ip,
  userAgent: req.headers["user-agent"]
});
```

### APIs Integradas
El logging está integrado en:
- ✅ Sistema de autenticación (login)
- ✅ Gestión de usuarios (cambios de rol/estado)
- 🔄 Gestión de mandos (pendiente)
- 🔄 Gestión de glosario (pendiente)
- 🔄 Upload de PDFs (pendiente)

## Características del UI

### Código de Colores
- **Verde**: Login/activación
- **Gris**: Logout/búsquedas/visualización
- **Azul**: Creación de contenido
- **Amarillo**: Actualizaciones
- **Rojo**: Eliminaciones
- **Naranja**: Cambios administrativos
- **Morado**: Upload de archivos

### Responsividad
- Tabla adaptable a pantallas móviles
- Scroll vertical en contenedores con altura limitada
- Información condensada en dispositivos pequeños

## Mantenimiento

### Consideraciones de Rendimiento
- Paginación implementada (20 registros por página)
- Índices en base de datos por userId, action y createdAt
- Filtros optimizados para reducir carga

### Limpieza de Datos
- **Recomendación**: Implementar job para limpiar registros antiguos
- **Retención sugerida**: 6-12 meses para actividad normal
- **Conservar**: Actividades críticas (cambios de rol, eliminaciones)

## Próximas Mejoras
- [ ] Exportación de historial a CSV/PDF
- [ ] Alertas para actividades sospechosas
- [ ] Métricas y dashboards de actividad
- [ ] Integración con sistema de auditoría externa

---

**Última actualización**: Enero 2025  
**Estado**: ✅ Implementado y funcional  
**Documentado por**: Sistema de gestión de mandos