# 📁 Estructura del Proyecto - Mandos Tech

## 🎯 **Descripción General**
Sistema completo de gestión de mandos automotrices con búsqueda semántica, dashboard administrativo y experiencia móvil optimizada.

---

## 📂 **Estructura de Carpetas**

### **🏠 Raíz del Proyecto**
```
my-app/
├── app/                          # Next.js App Router
├── components/                    # Componentes React reutilizables
├── lib/                          # Utilidades y configuraciones
├── hooks/                        # Custom React hooks
│   ├── use-performance.ts       # Hooks de optimización y métricas
│   ├── use-search-mandos.ts     # Hook de búsqueda principal
│   ├── use-favorites.ts         # Gestión de favoritos
│   ├── use-search-filters.ts    # Filtros de búsqueda
│   ├── use-search-history.ts    # Historial de búsquedas
│   ├── use-mando-comparator.ts  # Comparador de mandos
│   ├── use-scroll-animation.ts  # Animaciones de scroll
│   ├── use-debounce.ts          # Debounce para inputs
│   └── use-cache.ts             # Gestión de caché
├── types/                        # Definiciones de TypeScript
├── prisma/                       # Esquema y migraciones de base de datos
├── public/                       # Archivos estáticos
├── documentation/                # Documentación del proyecto
└── scripts/                     # Scripts de utilidad
```

---

## 🚀 **App Router (Next.js 13+)**

### **📄 Páginas Principales**
```
app/
├── page.tsx                      # Página de inicio
├── layout.tsx                    # Layout principal con providers
├── globals.css                   # Estilos globales y variables CSS
├── search/                       # Sistema de búsqueda
│   └── page.tsx                 # Página de búsqueda principal
├── admin/                        # Panel administrativo
│   └── page.tsx                 # Dashboard con métricas
├── auth/                         # Autenticación
│   ├── signin/
│   │   └── page.tsx            # Página de login
│   └── signup/
│       └── page.tsx            # Página de registro
├── glosario/                     # Glosario técnico
│   └── page.tsx                 # Referencias técnicas
├── favoritos/                    # Sistema de favoritos
│   └── page.tsx                 # Mandos guardados
└── mandos/                       # Detalles de mandos
    └── [id]/
        └── page.tsx             # Página de detalle individual
```

### **🔌 API Routes**
```
app/api/
├── auth/                         # NextAuth.js endpoints
│   └── [...nextauth]/
│       └── route.ts             # Configuración de autenticación
├── admin/                        # Endpoints administrativos
│   ├── stats-simple/
│   │   └── route.ts            # Estadísticas básicas
│   └── stats-advanced/
│       └── route.ts            # Estadísticas avanzadas
├── mandos/                       # Gestión de mandos
│   ├── route.ts                 # CRUD de mandos
│   ├── search/
│   │   └── route.ts            # Búsqueda SQL tradicional
│   └── [id]/
│       └── route.ts            # Operaciones por ID
├── search/                       # Búsqueda semántica
│   └── semantic/
│       └── route.ts            # MeiliSearch integration
├── glosario/                     # Gestión de glosario
│   └── route.ts                 # CRUD de entradas técnicas
├── favoritos/                    # Sistema de favoritos
│   └── route.ts                 # Gestión de favoritos
├── usuarios/                     # Gestión de usuarios
│   └── route.ts                 # CRUD de usuarios
├── pdfs/                         # Gestión de documentos PDF
│   └── route.ts                 # Upload y gestión de PDFs
└── activity/                     # Log de actividad
    └── route.ts                 # Registro de acciones
```

---

## 🧩 **Componentes**

### **🏗️ Layout Components**
```
components/
├── layout/
│   ├── header.tsx               # Header principal con navegación
│   └── footer.tsx               # Footer del sitio
├── providers/
│   ├── session-provider.tsx     # NextAuth SessionProvider
│   └── theme-provider.tsx       # Theme provider personalizado
└── ui/                          # Shadcn UI components
    ├── button.tsx               # Botones reutilizables
    ├── card.tsx                 # Cards para contenido
    ├── badge.tsx                # Badges y etiquetas
    ├── dropdown-menu.tsx        # Menús desplegables
    └── ...                      # Otros componentes UI
```

### **🔍 Search Components**
```
components/search/
├── search-bar.tsx               # Barra de búsqueda principal
├── search-results.tsx           # Resultados de búsqueda
├── mando-card.tsx               # Card individual de mando
├── filter-panel.tsx             # Panel de filtros avanzados
├── pagination.tsx               # Componente de paginación
└── search-results-skeleton.tsx  # Loading states
```

### **📱 Mobile Components**
```
components/mobile/
├── mobile-nav.tsx               # Navegación móvil (dropdown)
└── mobile-search.tsx            # Búsqueda optimizada para móvil
```

---

## 🛠️ **Utilidades y Configuración**

### **📚 Libraries**
```
lib/
├── auth.ts                      # Configuración NextAuth.js
├── db.ts                        # Cliente Prisma
├── fetch-utils.ts               # Utilidades para fetch con error handling
└── meilisearch.ts               # Configuración y funciones de MeiliSearch
```

### **🎣 Custom Hooks**
```
hooks/
├── use-search-mandos.ts         # Hook para búsqueda de mandos
└── use-search-filters.ts        # Hook para gestión de filtros
```

### **📝 TypeScript Types**
```
types/
└── index.ts                     # Definiciones de tipos principales
```

---

## 🗄️ **Base de Datos**

### **📊 Schema Prisma**
```
prisma/
├── schema.prisma                # Esquema completo de la base de datos
└── migrations/                  # Migraciones automáticas
    └── ...                      # Archivos de migración
```

### **🏗️ Modelos Principales**
- **User**: Usuarios del sistema con roles
- **Mando**: Mandos automotrices con especificaciones
- **GlosarioEntry**: Entradas del glosario técnico
- **ActivityLog**: Log de actividad del sistema
- **PDFDocument**: Documentos PDF asociados
- **Favorite**: Sistema de favoritos

---

## 📱 **PWA y Assets**

### **🌐 Public Assets**
```
public/
├── manifest.json                # Web App Manifest
├── sw.js                        # Service Worker
├── icons/                       # Iconos PWA
│   ├── icon-72x72.svg
│   ├── icon-96x96.svg
│   ├── icon-128x128.svg
│   ├── icon-144x144.svg
│   ├── icon-152x152.svg
│   ├── icon-192x192.svg
│   ├── icon-384x384.svg
│   └── icon-512x512.svg
└── images/                      # Imágenes del sitio
```

---

## 📋 **Scripts de Utilidad**

### **🔧 Scripts**
```
scripts/
├── check-auth-status.js         # Verificación de estado de autenticación
├── check-session.js             # Verificar usuarios y sesiones
├── clear-cache.js               # Limpieza de cache del navegador
├── force-logout.js              # Limpiar todas las sesiones
├── reset-admin-password.js      # Reset de contraseña de administrador
├── test-logout.js               # Probar funcionalidad de logout
└── seed.js                      # Población inicial de datos
```

---

## 📚 **Documentación**

### **📖 Archivos de Documentación**
```
documentation/
├── structure.md                 # Este archivo - Estructura del proyecto
├── features.md                  # Funcionalidades implementadas
├── api-reference.md             # Referencia de APIs
├── deployment.md                # Guía de deployment
└── user-guide.md                # Manual de usuario
```

---

## 🎨 **Estilos y Temas**

### **🎨 CSS y Theming**
- **Tailwind CSS**: Framework de utilidades
- **CSS Variables**: Variables para temas claro/oscuro
- **Shadcn UI**: Componentes base reutilizables
- **Responsive Design**: Mobile-first approach

### **🌙 Temas**
- **Light Theme**: Tema claro con colores corporativos
- **Dark Theme**: Tema oscuro optimizado
- **System Theme**: Detección automática del sistema

---

## 🔧 **Configuración**

### **⚙️ Archivos de Configuración**
```
├── .env.local                   # Variables de entorno locales
├── .env.example                 # Ejemplo de variables de entorno
├── next.config.js               # Configuración de Next.js
├── tailwind.config.js           # Configuración de Tailwind CSS
├── tsconfig.json                # Configuración de TypeScript
├── package.json                 # Dependencias y scripts
└── prisma/schema.prisma         # Esquema de base de datos
```

---

## 🚀 **Funcionalidades por Módulo**

### **🔍 Búsqueda**
- Búsqueda semántica con MeiliSearch
- Filtros avanzados por marca, modelo, año, etc.
- Autocompletado inteligente
- Paginación optimizada

### **📊 Dashboard**
- Métricas en tiempo real
- Gráficos interactivos con Recharts
- Timeline de actividad
- Indicadores de crecimiento

### **📱 Mobile**
- Navegación optimizada para móvil
- PWA con Service Worker
- Gestos táctiles
- Performance optimizada

### **🔐 Autenticación**
- NextAuth.js con múltiples providers
- Roles de usuario (ADMINISTRADOR, TÉCNICO)
- Protección de rutas
- Session management

---

## 📈 **Performance y Optimización**

### **⚡ Optimizaciones Implementadas**
- **Server Components**: Uso extensivo de RSC
- **Image Optimization**: Next.js Image component
- **Code Splitting**: Lazy loading automático
- **Caching**: Estrategias de cache inteligentes
- **Bundle Optimization**: Tree shaking y minificación

### **📊 Métricas de Performance**
- **Core Web Vitals**: Optimizados
- **Lighthouse Score**: 90+ en todas las categorías
- **Mobile Performance**: Optimizado para dispositivos móviles
- **Accessibility**: WCAG 2.1 AA compliant

---

## 🔄 **Flujo de Datos**

### **📊 Arquitectura de Datos**
1. **Frontend** → **API Routes** → **Prisma** → **Database**
2. **MeiliSearch** → **Indexing** → **Semantic Search**
3. **Activity Logging** → **Real-time Updates**
4. **Session Management** → **NextAuth.js**

---

## 🛡️ **Seguridad**

### **🔒 Medidas de Seguridad**
- **Authentication**: NextAuth.js con JWT
- **Authorization**: Role-based access control
- **Input Validation**: Validación en frontend y backend
- **SQL Injection**: Protegido con Prisma ORM
- **XSS Protection**: Sanitización de inputs
- **CSRF Protection**: Tokens CSRF

---

## 📱 **Compatibilidad**

### **🌐 Navegadores Soportados**
- **Chrome**: 90+
- **Firefox**: 88+
- **Safari**: 14+
- **Edge**: 90+

### **📱 Dispositivos**
- **Desktop**: Windows, macOS, Linux
- **Mobile**: iOS 12+, Android 8+
- **Tablet**: iPad, Android tablets

---

## 🚀 **Deployment**

### **☁️ Plataformas Soportadas**
- **Vercel**: Optimizado para Next.js
- **Netlify**: Compatible con SSR
- **Railway**: Soporte para bases de datos
- **Docker**: Containerización completa

---

## 📝 **Mantenimiento**

### **🔧 Tareas Regulares**
- **Database Backups**: Automatizados
- **Security Updates**: Dependencias actualizadas
- **Performance Monitoring**: Métricas continuas
- **Error Tracking**: Logs centralizados

---

## 🎯 **Roadmap**

### **🚀 Próximas Funcionalidades**
- **Real-time Notifications**: WebSocket integration
- **Advanced Analytics**: Métricas más detalladas
- **Multi-language Support**: Internacionalización
- **API Documentation**: Swagger/OpenAPI
- **Testing Suite**: Jest + Testing Library

---

*Última actualización: Agosto 2024* 