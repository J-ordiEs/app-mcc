# Solución de Problemas de Logout

## Problema: Logout no funciona correctamente

### Síntomas
- Al hacer clic en "Cerrar Sesión" no se cierra la sesión
- El usuario sigue apareciendo como autenticado
- No se puede acceder a páginas protegidas después del logout
- Las cookies de sesión no se eliminan

### Soluciones Implementadas

#### 1. Logout Mejorado en Header
- **Archivo**: `components/layout/header.tsx`
- **Función**: `handleSignOut()` mejorada con:
  - Limpieza de localStorage
  - Manejo de errores
  - Fallback de redirección manual
  - Logs de debug

#### 2. Página de Logout Forzado
- **URL**: `/logout`
- **Archivo**: `app/logout/page.tsx`
- **Funcionalidades**:
  - Limpieza completa de localStorage y sessionStorage
  - Eliminación de cookies de NextAuth
  - Redirección automática
  - Botón de logout manual

#### 3. Opción de Logout Forzado en Menú
- **Ubicación**: Menú de usuario (esquina superior derecha)
- **Opción**: "Cerrar Sesión (Forzado)"
- **Acción**: Redirección a `/logout`

### Cómo Probar el Logout

#### Método 1: Logout Normal
1. Ve a `http://localhost:3001`
2. Inicia sesión con `admin@mandos.com` / `admin123`
3. Haz clic en tu perfil (esquina superior derecha)
4. Selecciona "Cerrar Sesión"

#### Método 2: Logout Forzado
1. Ve a `http://localhost:3001`
2. Inicia sesión con `admin@mandos.com` / `admin123`
3. Haz clic en tu perfil
4. Selecciona "Cerrar Sesión (Forzado)"

#### Método 3: Logout Directo
1. Ve directamente a `http://localhost:3001/logout`
2. La página ejecutará el logout automáticamente

### Verificaciones Post-Logout

#### 1. Verificar Estado de Sesión
- No deberías poder acceder a `/admin`
- No deberías poder acceder a `/search`
- Deberías ser redirigido a la página de login

#### 2. Verificar Cookies
```javascript
// En la consola del navegador
console.log(document.cookie);
// No debería haber cookies de NextAuth
```

#### 3. Verificar localStorage
```javascript
// En la consola del navegador
console.log(localStorage);
// Debería estar limpio o con datos mínimos
```

#### 4. Verificar sessionStorage
```javascript
// En la consola del navegador
console.log(sessionStorage);
// Debería estar limpio
```

### Scripts de Diagnóstico

#### Verificar Estado Actual
```bash
node scripts/test-logout.js
```

#### Limpiar Sesiones Manualmente
```bash
node scripts/force-logout.js
```

#### Verificar Usuarios
```bash
node scripts/check-session.js
```

### Troubleshooting Avanzado

#### Si el Logout Sigue Sin Funcionar

1. **Limpiar Cache del Navegador**:
   - Chrome: Ctrl+Shift+Delete
   - Firefox: Ctrl+Shift+Delete
   - Safari: Cmd+Option+E

2. **Modo Incógnito**:
   - Abre una ventana incógnita
   - Prueba el logout ahí

3. **Verificar NextAuth Secret**:
   - Asegúrate de que `NEXTAUTH_SECRET` esté configurado
   - Verifica en `.env.local`

4. **Reiniciar Servidor**:
   ```bash
   npm run dev
   ```

### Archivos Relacionados
- `components/layout/header.tsx` - Función de logout principal
- `app/logout/page.tsx` - Página de logout forzado
- `lib/auth.ts` - Configuración de NextAuth
- `scripts/test-logout.js` - Script de diagnóstico
- `scripts/force-logout.js` - Limpieza manual de sesiones

### Logs de Debug
El logout mejorado incluye logs para debug:
- `🔐 Iniciando logout...`
- `✅ Logout completado`
- `❌ Error durante logout: [error]`

### Credenciales de Prueba
- **Email**: admin@mandos.com
- **Contraseña**: admin123
- **Rol**: ADMINISTRADOR 