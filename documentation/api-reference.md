# 📡 API Reference - Mandos Tech

## 📋 **Descripción General**

Documentación completa de todas las APIs y endpoints del sistema Mandos Tech. Todas las APIs requieren autenticación excepto las de autenticación.

---

## 🔐 **Autenticación**

### **📡 NextAuth.js Endpoints**

#### **GET/POST `/api/auth/[...nextauth]`**
Configuración principal de NextAuth.js.

**Configuración:**
```typescript
// lib/auth.ts
export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      // Configuración de credenciales
    })
  ],
  callbacks: {
    jwt: async ({ token, user }) => {
      // JWT callback
    },
    session: async ({ session, token }) => {
      // Session callback
    }
  }
}
```

**Respuesta de Sesión:**
```json
{
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "User Name",
    "role": "ADMINISTRADOR"
  },
  "expires": "2024-12-31T23:59:59.999Z"
}
```

---

## 📊 **Dashboard y Estadísticas**

### **📈 Estadísticas Avanzadas**

#### **GET `/api/admin/stats-advanced`**
Obtiene estadísticas avanzadas para el dashboard administrativo.

**Headers requeridos:**
```
Authorization: Bearer <session_token>
```

**Respuesta exitosa:**
```json
{
  "success": true,
  "data": {
    "totales": {
      "mandos": 150,
      "usuarios": 25,
      "glosario": 45,
      "busquedasHoy": 12,
      "busquedasSemana": 89
    },
    "actividad": {
      "mandosRecientes": 15,
      "usuariosActivos": 18,
      "mandosUltimaSemana": 8,
      "usuariosNuevosMes": 5
    },
    "distribuciones": {
      "porMarca": {
        "Citroën": 45,
        "Peugeot": 38,
        "Renault": 32
      },
      "porBotones": {
        "2 botones": 85,
        "3 botones": 45,
        "4 botones": 20
      },
      "porCompatibilidad": {
        "KD900": 65,
        "KD-X2": 45,
        "Ambos": 25,
        "Ninguno": 15
      }
    },
    "timeline": {
      "2024-08-01": 12,
      "2024-08-02": 8,
      "2024-08-03": 15
    },
    "crecimiento": {
      "mandos": {
        "esteM": 15,
        "anterior": 12,
        "tasa": "25.0"
      },
      "usuarios": {
        "esteM": 5,
        "anterior": 3,
        "tasa": "66.7"
      }
    },
    "actividadReciente": [
      {
        "id": "log_id",
        "fecha": "2024-08-03T10:30:00Z",
        "accion": "Mando creado",
        "usuario": "admin@example.com",
        "detalle": "Citroën C3",
        "tipo": "CREATE_MANDO",
        "icono": "Plus"
      }
    ],
    "ultimaActualizacion": "2024-08-03T10:30:00Z",
    "periodo": {
      "inicio": "2024-07-27T10:30:00Z",
      "fin": "2024-08-03T10:30:00Z"
    }
  }
}
```

**Códigos de error:**
- `401`: No autorizado
- `403`: Acceso denegado (no es administrador)
- `500`: Error interno del servidor

---

## 🔍 **Sistema de Búsqueda**

### **🔍 Búsqueda SQL Tradicional**

#### **GET `/api/mandos/search`**
Búsqueda tradicional con filtros SQL.

**Parámetros de consulta:**
```typescript
interface SearchParams {
  q?: string;                    // Query de búsqueda
  page?: number;                 // Página (default: 1)
  per_page?: number;             // Resultados por página (default: 12)
  marca?: string;                // Filtro por marca
  modelo?: string;               // Filtro por modelo
  añoInicio?: number;            // Año mínimo
  añoFin?: number;               // Año máximo
  botones?: number;              // Número de botones
  chipTransponder?: string;      // Tipo de chip
  compatibilidadKd900?: boolean; // Compatible KD900
  compatibilidadKdX2?: boolean;  // Compatible KD-X2
}
```

**Ejemplo de request:**
```
GET /api/mandos/search?q=citroen&page=1&per_page=12&marca=Citroën&botones=2
```

**Respuesta exitosa:**
```json
{
  "success": true,
  "data": {
    "mandos": [
      {
        "id": "mando_id",
        "marca": "Citroën",
        "modelo": "C3",
        "año_inicio": 2005,
        "año_fin": 2012,
        "botones": 2,
        "chip_transponder": "ID46",
        "compatibilidad_kd900": true,
        "compatibilidad_kd_x2": false,
        "referencia_original": "CE0523",
        "glosario_codes": "(11)",
        "imagen_url": "https://example.com/image.jpg",
        "created_at": "2024-08-03T10:30:00Z",
        "updated_at": "2024-08-03T10:30:00Z"
      }
    ],
    "total": 45,
    "page": 1,
    "per_page": 12,
    "total_pages": 4
  }
}
```

### **🧠 Búsqueda Semántica**

#### **GET `/api/search/semantic`**
Búsqueda semántica con MeiliSearch.

**Parámetros de consulta:**
```typescript
interface SemanticSearchParams {
  q?: string;                    // Query de búsqueda
  page?: number;                 // Página
  limit?: number;                // Límite de resultados
  marca?: string;                // Filtro por marca
  añoInicio?: number;            // Año mínimo
  añoFin?: number;               // Año máximo
  botones?: number;              // Número de botones
  chipTransponder?: string;      // Tipo de chip
  compatibilidadKd900?: boolean; // Compatible KD900
  compatibilidadKdX2?: boolean;  // Compatible KD-X2
}
```

**Ejemplo de request:**
```
GET /api/search/semantic?q=citroen c3&page=1&limit=12&marca=Citroën
```

**Respuesta exitosa:**
```json
{
  "success": true,
  "data": {
    "mandos": [
      {
        "id": "mando_id",
        "marca": "Citroën",
        "modelo": "C3",
        "año_inicio": 2005,
        "año_fin": 2012,
        "botones": 2,
        "chip_transponder": "ID46",
        "compatibilidad_kd900": true,
        "compatibilidad_kd_x2": false,
        "referencia_original": "CE0523",
        "glosario_codes": "(11)",
        "imagen_url": "https://example.com/image.jpg",
        "created_at": "2024-08-03T10:30:00Z",
        "updated_at": "2024-08-03T10:30:00Z",
        "_highlight": {
          "marca": "<em>Citroën</em>",
          "modelo": "<em>C3</em>"
        },
        "_score": 0.95
      }
    ],
    "total": 45,
    "page": 1,
    "per_page": 12,
    "total_pages": 4,
    "facets": {
      "marca": {
        "Citroën": 25,
        "Peugeot": 20
      }
    },
    "processing_time_ms": 15
  },
  "source": "meilisearch"
}
```

---

## 🗄️ **Gestión de Mandos**

### **📋 CRUD de Mandos**

#### **GET `/api/mandos`**
Obtiene lista de mandos con paginación.

**Parámetros de consulta:**
```typescript
interface MandosParams {
  page?: number;                 // Página (default: 1)
  per_page?: number;             // Resultados por página (default: 20)
  marca?: string;                // Filtro por marca
  modelo?: string;               // Filtro por modelo
  orderBy?: string;              // Campo de ordenamiento
  order?: 'asc' | 'desc';        // Dirección de ordenamiento
}
```

**Respuesta exitosa:**
```json
{
  "success": true,
  "data": {
    "mandos": [
      {
        "id": "mando_id",
        "marca": "Citroën",
        "modelo": "C3",
        "añoInicio": 2005,
        "añoFin": 2012,
        "botones": 2,
        "chipTransponder": "ID46",
        "compatibilidadKd900": true,
        "compatibilidadKdX2": false,
        "referenciaOriginal": "CE0523",
        "glosarioCodes": "(11)",
        "imagenUrl": "https://example.com/image.jpg",
        "createdAt": "2024-08-03T10:30:00Z",
        "updatedAt": "2024-08-03T10:30:00Z"
      }
    ],
    "total": 150,
    "page": 1,
    "per_page": 20,
    "total_pages": 8
  }
}
```

#### **POST `/api/mandos`**
Crea un nuevo mando.

**Headers requeridos:**
```
Content-Type: application/json
Authorization: Bearer <session_token>
```

**Body:**
```json
{
  "marca": "Citroën",
  "modelo": "C3",
  "añoInicio": 2005,
  "añoFin": 2012,
  "botones": 2,
  "chipTransponder": "ID46",
  "compatibilidadKd900": true,
  "compatibilidadKdX2": false,
  "referenciaOriginal": "CE0523",
  "glosarioCodes": "(11)",
  "imagenUrl": "https://example.com/image.jpg"
}
```

**Respuesta exitosa:**
```json
{
  "success": true,
  "data": {
    "id": "new_mando_id",
    "marca": "Citroën",
    "modelo": "C3",
    "añoInicio": 2005,
    "añoFin": 2012,
    "botones": 2,
    "chipTransponder": "ID46",
    "compatibilidadKd900": true,
    "compatibilidadKdX2": false,
    "referenciaOriginal": "CE0523",
    "glosarioCodes": "(11)",
    "imagenUrl": "https://example.com/image.jpg",
    "createdAt": "2024-08-03T10:30:00Z",
    "updatedAt": "2024-08-03T10:30:00Z"
  }
}
```

#### **GET `/api/mandos/[id]`**
Obtiene un mando específico por ID.

**Respuesta exitosa:**
```json
{
  "success": true,
  "data": {
    "id": "mando_id",
    "marca": "Citroën",
    "modelo": "C3",
    "añoInicio": 2005,
    "añoFin": 2012,
    "botones": 2,
    "chipTransponder": "ID46",
    "compatibilidadKd900": true,
    "compatibilidadKdX2": false,
    "referenciaOriginal": "CE0523",
    "glosarioCodes": "(11)",
    "imagenUrl": "https://example.com/image.jpg",
    "createdAt": "2024-08-03T10:30:00Z",
    "updatedAt": "2024-08-03T10:30:00Z"
  }
}
```

#### **PUT `/api/mandos/[id]`**
Actualiza un mando existente.

**Headers requeridos:**
```
Content-Type: application/json
Authorization: Bearer <session_token>
```

**Body:** (mismos campos que POST)

**Respuesta exitosa:**
```json
{
  "success": true,
  "data": {
    "id": "mando_id",
    "marca": "Citroën",
    "modelo": "C3",
    "añoInicio": 2005,
    "añoFin": 2012,
    "botones": 2,
    "chipTransponder": "ID46",
    "compatibilidadKd900": true,
    "compatibilidadKdX2": false,
    "referenciaOriginal": "CE0523",
    "glosarioCodes": "(11)",
    "imagenUrl": "https://example.com/image.jpg",
    "createdAt": "2024-08-03T10:30:00Z",
    "updatedAt": "2024-08-03T10:35:00Z"
  }
}
```

#### **DELETE `/api/mandos/[id]`**
Elimina un mando.

**Headers requeridos:**
```
Authorization: Bearer <session_token>
```

**Respuesta exitosa:**
```json
{
  "success": true,
  "message": "Mando eliminado correctamente"
}
```

---

## 👥 **Gestión de Usuarios**

### **📋 CRUD de Usuarios**

#### **GET `/api/usuarios`**
Obtiene lista de usuarios (solo administradores).

**Parámetros de consulta:**
```typescript
interface UsuariosParams {
  page?: number;                 // Página (default: 1)
  per_page?: number;             // Resultados por página (default: 20)
  role?: string;                 // Filtro por rol
  isActive?: boolean;            // Filtro por estado activo
}
```

**Respuesta exitosa:**
```json
{
  "success": true,
  "data": {
    "usuarios": [
      {
        "id": "user_id",
        "email": "admin@example.com",
        "name": "Admin User",
        "role": "ADMINISTRADOR",
        "isActive": true,
        "lastLogin": "2024-08-03T10:30:00Z",
        "createdAt": "2024-08-01T10:30:00Z",
        "updatedAt": "2024-08-03T10:30:00Z"
      }
    ],
    "total": 25,
    "page": 1,
    "per_page": 20,
    "total_pages": 2
  }
}
```

#### **POST `/api/usuarios`**
Crea un nuevo usuario.

**Headers requeridos:**
```
Content-Type: application/json
Authorization: Bearer <session_token>
```

**Body:**
```json
{
  "email": "newuser@example.com",
  "name": "New User",
  "password": "securepassword",
  "role": "TÉCNICO"
}
```

**Respuesta exitosa:**
```json
{
  "success": true,
  "data": {
    "id": "new_user_id",
    "email": "newuser@example.com",
    "name": "New User",
    "role": "TÉCNICO",
    "isActive": true,
    "createdAt": "2024-08-03T10:30:00Z",
    "updatedAt": "2024-08-03T10:30:00Z"
  }
}
```

#### **PUT `/api/usuarios/[id]`**
Actualiza un usuario existente.

**Headers requeridos:**
```
Content-Type: application/json
Authorization: Bearer <session_token>
```

**Body:**
```json
{
  "name": "Updated Name",
  "role": "ADMINISTRADOR",
  "isActive": true
}
```

#### **DELETE `/api/usuarios/[id]`**
Desactiva un usuario (soft delete).

**Headers requeridos:**
```
Authorization: Bearer <session_token>
```

---

## 📚 **Gestión de Glosario**

### **📋 CRUD de Entradas de Glosario**

#### **GET `/api/glosario`**
Obtiene lista de entradas del glosario.

**Parámetros de consulta:**
```typescript
interface GlosarioParams {
  page?: number;                 // Página (default: 1)
  per_page?: number;             // Resultados por página (default: 20)
  categoria?: string;            // Filtro por categoría
  search?: string;               // Búsqueda en título y contenido
}
```

**Respuesta exitosa:**
```json
{
  "success": true,
  "data": {
    "entradas": [
      {
        "id": "entry_id",
        "titulo": "ID46",
        "descripcion": "Chip transponder ID46...",
        "categoria": "Chips",
        "codigo": "ID46",
        "createdAt": "2024-08-03T10:30:00Z",
        "updatedAt": "2024-08-03T10:30:00Z"
      }
    ],
    "total": 45,
    "page": 1,
    "per_page": 20,
    "total_pages": 3
  }
}
```

#### **POST `/api/glosario`**
Crea una nueva entrada del glosario.

**Headers requeridos:**
```
Content-Type: application/json
Authorization: Bearer <session_token>
```

**Body:**
```json
{
  "titulo": "ID46",
  "descripcion": "Chip transponder ID46 utilizado en...",
  "categoria": "Chips",
  "codigo": "ID46"
}
```

#### **PUT `/api/glosario/[id]`**
Actualiza una entrada del glosario.

#### **DELETE `/api/glosario/[id]`**
Elimina una entrada del glosario.

---

## ❤️ **Sistema de Favoritos**

### **📋 Gestión de Favoritos**

#### **GET `/api/favoritos`**
Obtiene favoritos del usuario autenticado.

**Respuesta exitosa:**
```json
{
  "success": true,
  "data": {
    "favoritos": [
      {
        "id": "favorite_id",
        "mandoId": "mando_id",
        "userId": "user_id",
        "createdAt": "2024-08-03T10:30:00Z",
        "mando": {
          "id": "mando_id",
          "marca": "Citroën",
          "modelo": "C3",
          "añoInicio": 2005,
          "añoFin": 2012,
          "botones": 2,
          "chipTransponder": "ID46",
          "compatibilidadKd900": true,
          "compatibilidadKdX2": false,
          "referenciaOriginal": "CE0523",
          "glosarioCodes": "(11)",
          "imagenUrl": "https://example.com/image.jpg"
        }
      }
    ],
    "total": 5
  }
}
```

#### **POST `/api/favoritos`**
Agrega un mando a favoritos.

**Headers requeridos:**
```
Content-Type: application/json
Authorization: Bearer <session_token>
```

**Body:**
```json
{
  "mandoId": "mando_id"
}
```

#### **DELETE `/api/favoritos/[id]`**
Elimina un favorito.

**Headers requeridos:**
```
Authorization: Bearer <session_token>
```

---

## 📄 **Gestión de PDFs**

### **📋 CRUD de Documentos PDF**

#### **GET `/api/pdfs`**
Obtiene lista de documentos PDF.

**Parámetros de consulta:**
```typescript
interface PDFsParams {
  page?: number;                 // Página (default: 1)
  per_page?: number;             // Resultados por página (default: 20)
  processed?: boolean;           // Filtro por estado de procesamiento
  search?: string;               // Búsqueda en nombre y contenido
}
```

**Respuesta exitosa:**
```json
{
  "success": true,
  "data": {
    "pdfs": [
      {
        "id": "pdf_id",
        "filename": "manual_citroen_c3.pdf",
        "originalName": "Manual Citroën C3.pdf",
        "fileSize": 2048576,
        "uploadDate": "2024-08-03T10:30:00Z",
        "processed": true,
        "extractedText": "Contenido extraído del PDF...",
        "mandos": [
          {
            "mandoId": "mando_id",
            "mando": {
              "marca": "Citroën",
              "modelo": "C3"
            }
          }
        ]
      }
    ],
    "total": 12,
    "page": 1,
    "per_page": 20,
    "total_pages": 1
  }
}
```

#### **POST `/api/pdfs`**
Sube un nuevo documento PDF.

**Headers requeridos:**
```
Content-Type: multipart/form-data
Authorization: Bearer <session_token>
```

**Body:**
```
FormData con archivo PDF
```

#### **DELETE `/api/pdfs/[id]`**
Elimina un documento PDF.

**Headers requeridos:**
```
Authorization: Bearer <session_token>
```

---

## 📊 **Log de Actividad**

### **📋 Gestión de Logs**

#### **GET `/api/activity`**
Obtiene log de actividad del sistema.

**Parámetros de consulta:**
```typescript
interface ActivityParams {
  page?: number;                 // Página (default: 1)
  per_page?: number;             // Resultados por página (default: 50)
  action?: string;               // Filtro por tipo de acción
  userId?: string;               // Filtro por usuario
  startDate?: string;            // Fecha de inicio (ISO)
  endDate?: string;              // Fecha de fin (ISO)
}
```

**Respuesta exitosa:**
```json
{
  "success": true,
  "data": {
    "logs": [
      {
        "id": "log_id",
        "action": "CREATE_MANDO",
        "userId": "user_id",
        "details": {
          "marca": "Citroën",
          "modelo": "C3"
        },
        "createdAt": "2024-08-03T10:30:00Z",
        "user": {
          "name": "Admin User",
          "email": "admin@example.com"
        }
      }
    ],
    "total": 150,
    "page": 1,
    "per_page": 50,
    "total_pages": 3
  }
}
```

---

## 🛡️ **Códigos de Error**

### **📋 Códigos de Estado HTTP**

| Código | Descripción | Ejemplo |
|--------|-------------|---------|
| `200` | OK | Respuesta exitosa |
| `201` | Created | Recurso creado |
| `400` | Bad Request | Parámetros inválidos |
| `401` | Unauthorized | No autenticado |
| `403` | Forbidden | No autorizado |
| `404` | Not Found | Recurso no encontrado |
| `409` | Conflict | Recurso duplicado |
| `422` | Unprocessable Entity | Validación fallida |
| `500` | Internal Server Error | Error del servidor |

### **📋 Formato de Error**
```json
{
  "success": false,
  "error": "Descripción del error",
  "message": "Mensaje para el usuario",
  "details": "Detalles técnicos (opcional)",
  "code": "ERROR_CODE"
}
```

### **📋 Ejemplos de Error**

#### **401 Unauthorized**
```json
{
  "success": false,
  "error": "No autorizado",
  "message": "Debes iniciar sesión para acceder a este recurso"
}
```

#### **403 Forbidden**
```json
{
  "success": false,
  "error": "Acceso denegado",
  "message": "No tienes permisos para realizar esta acción"
}
```

#### **422 Validation Error**
```json
{
  "success": false,
  "error": "Error de validación",
  "message": "Los datos proporcionados no son válidos",
  "details": {
    "marca": ["La marca es requerida"],
    "modelo": ["El modelo debe tener al menos 2 caracteres"]
  }
}
```

---

## 🔧 **Utilidades de API**

### **📡 Fetch Utils**
```typescript
// lib/fetch-utils.ts
export async function safeFetch<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  // Implementación con error handling
}

export async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  // Implementación con autenticación automática
}
```

### **🎣 Custom Hooks**
```typescript
// hooks/use-search-mandos.ts
export function useSearchMandos() {
  // Hook para búsqueda de mandos
}

// hooks/use-search-filters.ts
export function useSearchFilters() {
  // Hook para gestión de filtros
}
```

---

## 📚 **Ejemplos de Uso**

### **🔍 Búsqueda de Mandos**
```typescript
// Búsqueda básica
const response = await fetch('/api/mandos/search?q=citroen&page=1');

// Búsqueda con filtros
const response = await fetch('/api/mandos/search?marca=Citroën&botones=2&añoInicio=2005');

// Búsqueda semántica
const response = await fetch('/api/search/semantic?q=citroen c3&limit=12');
```

### **📊 Dashboard Stats**
```typescript
// Obtener estadísticas avanzadas
const response = await fetch('/api/admin/stats-advanced', {
  headers: {
    'Authorization': `Bearer ${sessionToken}`
  }
});
```

### **🗄️ CRUD de Mandos**
```typescript
// Crear mando
const response = await fetch('/api/mandos', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${sessionToken}`
  },
  body: JSON.stringify({
    marca: 'Citroën',
    modelo: 'C3',
    añoInicio: 2005,
    añoFin: 2012,
    botones: 2,
    chipTransponder: 'ID46',
    compatibilidadKd900: true,
    compatibilidadKdX2: false
  })
});
```

---

## 🚀 **Rate Limiting**

### **📊 Límites de API**
- **Búsquedas**: 100 requests/minuto por usuario
- **CRUD Operations**: 50 requests/minuto por usuario
- **Dashboard**: 30 requests/minuto por usuario
- **Authentication**: 10 requests/minuto por IP

### **📋 Headers de Rate Limiting**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

---

## 🔐 **Seguridad**

### **🛡️ Medidas de Seguridad**
- **JWT Tokens**: Autenticación con tokens
- **CSRF Protection**: Tokens CSRF automáticos
- **Input Validation**: Validación en frontend y backend
- **SQL Injection**: Protegido con Prisma ORM
- **XSS Protection**: Sanitización de inputs
- **Rate Limiting**: Protección contra spam

### **📋 Headers de Seguridad**
```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

---

*Última actualización: Agosto 2024* 