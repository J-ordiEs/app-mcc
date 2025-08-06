# Solución de Problemas de Autenticación

## Error 403 "No autorizado" en Dashboard

### Problema
Al intentar acceder al dashboard administrativo, aparece el error:
```
Error: ❌ HTTP error response: "{\"success\":false,\"error\":\"No autorizado\"}"
Error: HTTP error! status: 403
```

### Causas Posibles
1. **Usuario no autenticado**: La sesión no se estableció correctamente
2. **Rol incorrecto**: El usuario no tiene rol de ADMINISTRADOR
3. **Sesión expirada**: La sesión JWT expiró
4. **Problema de cookies**: Las cookies de sesión no se envían correctamente

### Soluciones

#### 1. Verificar Usuario Admin
```bash
node scripts/check-session.js
```

#### 2. Resetear Contraseña Admin
```bash
node scripts/reset-admin-password.js
```

#### 3. Limpiar Sesiones (Forzar Logout)
```bash
node scripts/force-logout.js
```

#### 4. Credenciales por Defecto
- **Email**: admin@mandos.com
- **Contraseña**: admin123
- **Rol**: ADMINISTRADOR

### Pasos para Resolver

1. **Ejecutar script de limpieza**:
   ```bash
   node scripts/force-logout.js
   ```

2. **Ir a la página de login**:
   ```
   http://localhost:3000/auth/signin
   ```

3. **Ingresar credenciales**:
   - Email: admin@mandos.com
   - Contraseña: admin123

4. **Acceder al dashboard**:
   ```
   http://localhost:3000/admin
   ```

### Verificaciones Adicionales

#### Verificar Estado de Usuario
```bash
node scripts/check-session.js
```

#### Verificar Configuración NextAuth
- Archivo: `lib/auth.ts`
- Verificar callbacks de JWT y session
- Verificar estrategia de sesión (JWT)

#### Verificar Endpoint de Stats
- Archivo: `app/api/admin/stats-advanced/route.ts`
- Verificar verificación de rol: `session.user.role !== "ADMINISTRADOR"`

### Scripts Disponibles

- `scripts/check-session.js` - Verificar usuarios y sesiones
- `scripts/reset-admin-password.js` - Resetear contraseña admin
- `scripts/force-logout.js` - Limpiar todas las sesiones

### Archivos Relacionados
- `lib/auth.ts` - Configuración NextAuth
- `app/admin/page.tsx` - Dashboard administrativo
- `app/api/admin/stats-advanced/route.ts` - API de estadísticas
- `lib/fetch-utils.ts` - Utilidades de fetch 