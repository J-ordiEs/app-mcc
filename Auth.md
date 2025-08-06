# Sistema de Autenticación - Mandos Tech

## Descripción General
Sistema completo de autenticación implementado con NextAuth.js, incluyendo roles de usuario, protección de rutas y gestión de sesiones.

## Características Principales

### 🔐 **Autenticación Multi-Proveedor**
- **Credenciales**: Email y contraseña con hash bcrypt
- **Google OAuth**: Inicio de sesión con cuenta de Google
- **Registro local**: Creación de cuentas con validación

### 👥 **Sistema de Roles**
- **TECNICO**: Acceso a funciones básicas del sistema
- **ADMINISTRADOR**: Acceso completo al panel de administración

### 🛡️ **Seguridad**
- Middleware de protección de rutas
- Validación de roles en el servidor
- Sesiones JWT seguras
- Hash de contraseñas con bcrypt (12 rounds)

## Arquitectura del Sistema

### Base de Datos (Prisma)
```typescript
// Modelos principales
model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime?
  image         String?
  password      String?   // Para credenciales
  role          Role      @default(TECNICO)
  isActive      Boolean   @default(true)
  lastLogin     DateTime?
  // ... relaciones NextAuth.js
}

enum Role {
  TECNICO
  ADMINISTRADOR
}
```

### Configuración NextAuth.js
- **Adaptador**: Prisma para persistencia en base de datos
- **Proveedores**: Credentials, Google OAuth
- **Estrategia**: JWT para sesiones
- **Callbacks**: Personalización de sesión y tokens

## Rutas y Páginas

### Páginas de Autenticación
- `/auth/signin` - Inicio de sesión
- `/auth/signup` - Registro de usuarios
- `/auth/error` - Manejo de errores de autenticación

### Rutas Protegidas
- `/admin/*` - Solo administradores
- `/favoritos` - Usuarios autenticados
- `/profile` - Usuarios autenticados

### API Routes
- `/api/auth/[...nextauth]` - Handler de NextAuth.js
- `/api/auth/register` - Registro de usuarios

## Middleware de Protección

```typescript
// middleware.ts
export default withAuth(
  function middleware(req) {
    // Lógica de protección por roles
    if (pathname.startsWith('/admin')) {
      if (token.role !== 'ADMINISTRADOR') {
        return NextResponse.redirect('/auth/error?error=AccessDenied');
      }
    }
  }
);
```

## Componentes de UI

### Header de Navegación
- **Sin autenticar**: Botón "Iniciar Sesión"
- **Autenticado**: Menú dropdown con:
  - Información del usuario (nombre, email, rol)
  - Mis Favoritos
  - Configuración
  - Panel Admin (solo administradores)
  - Cerrar Sesión

### Formularios de Autenticación
- **Validación en tiempo real**
- **Estados de carga**
- **Manejo de errores**
- **Diseño responsive**

## Flujos de Usuario

### 1. Registro de Usuario
1. Usuario completa formulario de registro
2. Validación en cliente y servidor
3. Hash de contraseña con bcrypt
4. Creación de usuario con rol TECNICO
5. Inicio de sesión automático

### 2. Inicio de Sesión
1. Usuario ingresa credenciales
2. Verificación contra base de datos
3. Actualización de lastLogin
4. Creación de sesión JWT
5. Redirección según rol (admin → /admin, otros → callback)

### 3. OAuth con Google
1. Redirección a Google
2. Callback con datos del usuario
3. Creación/actualización de usuario
4. Verificación de email automática
5. Inicio de sesión

## Variables de Entorno

```bash
# .env.local
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=tu-clave-secreta-muy-segura
GOOGLE_CLIENT_ID=tu-google-client-id
GOOGLE_CLIENT_SECRET=tu-google-client-secret
DATABASE_URL="file:./dev.db"
```

## Hooks y Utilidades

### useSession Hook
```typescript
import { useSession } from "next-auth/react";

const { data: session, status } = useSession();
// session.user.role para verificar permisos
```

### Cerrar Sesión
```typescript
import { signOut } from "next-auth/react";

const handleSignOut = () => {
  signOut({ callbackUrl: "/" });
};
```

## Estados de la Sesión

- **loading**: Cargando información de sesión
- **authenticated**: Usuario autenticado
- **unauthenticated**: Usuario no autenticado

## Manejo de Errores

### Errores Comunes
- `CredentialsSignin`: Credenciales incorrectas
- `AccessDenied`: Acceso denegado por permisos
- `OAuthAccountNotLinked`: Cuenta OAuth no vinculada
- `Configuration`: Error de configuración

### Página de Error Personalizada
- Mensajes descriptivos según tipo de error
- Opciones de recuperación
- Enlaces para reintentar o volver al inicio

## Seguridad y Mejores Prácticas

### Implementadas
- ✅ Hash de contraseñas con bcrypt
- ✅ Validación de entrada en cliente y servidor
- ✅ Protección CSRF automática (NextAuth.js)
- ✅ Sesiones seguras con JWT
- ✅ Verificación de email con OAuth
- ✅ Middleware de protección de rutas

### Recomendaciones para Producción
- [ ] Rate limiting en endpoints de autenticación
- [ ] Verificación de email para registro local
- [ ] Políticas de contraseñas más estrictas
- [ ] Logging de seguridad
- [ ] 2FA (autenticación de dos factores)

## Archivos del Sistema

### Configuración
- `lib/auth.ts` - Configuración de NextAuth.js
- `middleware.ts` - Protección de rutas
- `types/next-auth.d.ts` - Tipos extendidos

### Páginas
- `app/auth/signin/page.tsx` - Inicio de sesión
- `app/auth/signup/page.tsx` - Registro
- `app/auth/error/page.tsx` - Errores

### API
- `app/api/auth/[...nextauth]/route.ts` - Handler NextAuth.js
- `app/api/auth/register/route.ts` - Registro de usuarios

### Componentes
- `components/providers/session-provider.tsx` - Proveedor de sesión
- `components/layout/header.tsx` - Header con autenticación

### Base de Datos
- `prisma/schema.prisma` - Modelos de usuario y autenticación

## Testing y Desarrollo

### Usuarios de Prueba
```sql
-- Usuario administrador de prueba
INSERT INTO users (id, name, email, password, role, isActive) VALUES 
('admin-test', 'Admin Test', 'admin@test.com', '$2a$12$hashedpassword', 'ADMINISTRADOR', true);
```

### Desarrollo Local
1. Copiar `.env.example` a `.env.local`
2. Configurar `NEXTAUTH_SECRET` (usar `openssl rand -base64 32`)
3. Configurar Google OAuth (opcional)
4. Ejecutar migraciones: `npx prisma migrate dev`

## Próximas Mejoras (Roadmap)

### Corto Plazo
- [ ] Verificación de email para registro local
- [ ] Reset de contraseña
- [ ] Configuración de perfil de usuario

### Mediano Plazo
- [ ] Audit log de acciones de usuario
- [ ] Gestión avanzada de roles y permisos
- [ ] SSO empresarial (SAML/OIDC)

### Largo Plazo
- [ ] Autenticación de dos factores (2FA)
- [ ] Integración con Active Directory
- [ ] Analytics de seguridad

---

## Soporte y Mantenimiento

Para problemas relacionados con autenticación:
1. Verificar configuración de variables de entorno
2. Revisar logs de NextAuth.js en desarrollo
3. Verificar estados de base de datos
4. Consultar documentación oficial de NextAuth.js

**Última actualización**: Fase 4 del plan de implementación