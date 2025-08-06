# reset-admin-password.js

Script para resetear la contraseña del usuario administrador.

## Funcionalidad

Este script permite:
- Buscar el usuario admin@mandos.com en la base de datos
- Si existe, resetear su contraseña a 'admin123'
- Si no existe, crear un nuevo usuario administrador
- Mostrar las credenciales en consola

## Uso

```bash
node scripts/reset-admin-password.js
```

## Credenciales por Defecto

- **Email**: admin@mandos.com
- **Contraseña**: admin123
- **Rol**: ADMINISTRADOR

## Archivos relacionados
- `lib/db.ts` - Cliente de Prisma
- `lib/auth.ts` - Configuración de autenticación
- `prisma/schema.prisma` - Esquema de base de datos

## Actualizaciones recientes
- **Línea 1**: Script creado para gestión de usuarios admin 