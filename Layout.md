# Layout y Navegación - Documentación

## Descripción
Sistema de layout base con header, footer y navegación responsiva para la aplicación Mandos Tech.

## Archivos Relacionados

### Componentes Principales
- `components/layout/header.tsx` - Header principal con navegación
- `components/layout/footer.tsx` - Footer con enlaces y información
- `components/theme-provider.tsx` - Provider para gestión de temas
- `components/theme-toggle.tsx` - Botón para alternar tema claro/oscuro
- `app/layout.tsx` - Layout raíz de la aplicación

### Funcionalidades Implementadas

#### Header (`components/layout/header.tsx`)
- **Logo y branding** de la aplicación
- **Navegación principal** con enlaces a:
  - Búsqueda (`/search`)
  - Glosario (`/glosario`) 
  - Panel Admin con submenú desplegable
- **Menú de usuario** con opciones de perfil y configuración
- **Toggle de tema** (dark/light mode)
- **Diseño responsivo** que se adapta a móviles

#### Footer (`components/layout/footer.tsx`)
- **Links de navegación** organizados por categorías
- **Información de marca** y descripción
- **Enlaces legales** (privacidad, términos)
- **Links de soporte y ayuda**
- **Copyright y tecnologías utilizadas**

#### Sistema de Temas (`components/theme-provider.tsx`)
- **Provider de contexto** para React
- **Gestión de estado** del tema (light/dark/system)
- **Persistencia** en localStorage
- **Detección automática** de preferencias del sistema
- **Aplicación de clases CSS** dinámicas

### Configuración CSS (app/globals.css)
- **Variables CSS** para ambos temas
- **Tailwind CSS 4** configurado
- **Variables de color** personalizadas para sidebar, charts, etc.
- **Soporte completo** para modo oscuro con `.dark` class

### Layout Principal (`app/layout.tsx`)
- **Estructura base** HTML con idioma español
- **Metadatos SEO** optimizados para la aplicación
- **Fuentes Google** (Geist Sans/Mono) cargadas
- **Provider de tema** integrado
- **Estructura flex** para header/main/footer

## Uso

### Navegación
Los usuarios pueden navegar entre secciones usando:
- Header principal para acceso rápido
- Logo para volver al inicio
- Menús desplegables para opciones administrativas

### Temas
- **Automático**: Detecta preferencia del sistema
- **Manual**: Usuario puede alternar manualmente
- **Persistente**: Guarda preferencia del usuario

### Responsive Design
- **Mobile-first**: Diseño optimizado para móviles
- **Navegación colapsable** en pantallas pequeñas
- **Espaciado adaptativo** según tamaño de pantalla

## Dependencias UI
- `@/components/ui/button` - Botones Shadcn UI
- `@/components/ui/navigation-menu` - Menú de navegación
- `@/components/ui/dropdown-menu` - Menús desplegables
- `lucide-react` - Iconos (Search, User, Settings, etc.)

## Actualizaciones Futuras
- [ ] Navegación breadcrumb
- [ ] Menú lateral para admin
- [ ] Notificaciones en header
- [ ] Search global en header
- [ ] Avatar de usuario personalizado

---
*Documentación actualizada: Enero 2024 - Fase 1 del Plan de Implementación*