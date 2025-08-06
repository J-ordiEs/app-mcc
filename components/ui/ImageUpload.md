# 📸 ImageUpload Component

## 📋 Descripción
Componente reutilizable para la subida de imágenes con integración a Cloudinary. Proporciona una interfaz drag-and-drop intuitiva y preview de imágenes.

## 🎯 Funcionalidades

### ✅ Características Principales
- **Drag & Drop**: Arrastra y suelta archivos para subir
- **Preview en tiempo real**: Visualización inmediata de la imagen
- **Validación de archivos**: Tipo y tamaño de archivo
- **Estados de carga**: Indicadores visuales durante el upload
- **Gestión de errores**: Notificaciones toast para feedback
- **Responsive**: Compatible con todos los tamaños de pantalla
- **Accesibilidad**: Soporte completo para lectores de pantalla

### ✅ Validaciones Implementadas
- **Tipos de archivo**: Solo imágenes (image/*)
- **Tamaño máximo**: Configurable (default: 5MB)
- **Formatos soportados**: PNG, JPG, JPEG, WEBP, GIF
- **Dimensiones**: Optimización automática en Cloudinary

## 🔧 Props Interface

```typescript
interface ImageUploadProps {
  value?: string;                    // URL de imagen actual
  onChange: (value: string) => void; // Callback cuando cambia la imagen
  disabled?: boolean;                // Deshabilitar componente
  label?: string;                    // Etiqueta personalizada
  description?: string;              // Descripción del campo
  accept?: string;                   // Tipos de archivo aceptados
  maxSize?: number;                  // Tamaño máximo en MB
  folder?: string;                   // Carpeta en Cloudinary
}
```

## 🚀 Uso en Formularios

### Ejemplo Básico
```tsx
import { ImageUpload } from "@/components/ui/image-upload";

function MandoForm() {
  const [imagenUrl, setImagenUrl] = useState("");

  return (
    <ImageUpload
      value={imagenUrl}
      onChange={setImagenUrl}
      label="Imagen del Mando"
      folder="mandos"
    />
  );
}
```

### Ejemplo Avanzado
```tsx
<ImageUpload
  value={formData.imagenUrl}
  onChange={(url) => handleInputChange("imagenUrl", url)}
  disabled={loading}
  label="Imagen del Mando"
  description="Sube una imagen clara del mando. Recomendado: 800x600px"
  folder="mandos"
  maxSize={10}
  accept="image/jpeg,image/png,image/webp"
/>
```

## 🔗 Integración con APIs

### API Upload: `/api/upload`
- **Método**: POST
- **Body**: FormData con archivo
- **Autenticación**: Solo administradores
- **Respuesta**: URL de Cloudinary

### Cloudinary Configuration
Requiere variables de entorno:
```env
CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret
```

## 📱 Estados del Componente

### Sin Imagen
- Zona de drop con icono de imagen
- Texto explicativo
- Cursor pointer para click

### Con Imagen
- Preview de la imagen actual
- Botones de acción en hover:
  - **Cambiar**: Subir nueva imagen
  - **Eliminar**: Quitar imagen actual

### Cargando
- Spinner de carga
- Texto "Subiendo imagen..."
- Componente deshabilitado

### Error
- Notificación toast con mensaje específico
- Componente vuelve al estado anterior

## 🎨 Estilos y Temas

### Dark/Light Mode
- Soporte completo para tema oscuro y claro
- Colores adaptativos según el tema
- Bordes y fondos responsivos

### Responsive Design
- **Móvil**: Zona de drop adaptada a touch
- **Tablet**: Botones optimizados
- **Desktop**: Hover states completos

## 📊 Optimizaciones de Cloudinary

### Transformaciones Automáticas
- **Tamaño**: Límite de 800x600px
- **Calidad**: Automática según formato
- **Formato**: Auto (WebP cuando es posible)
- **Compresión**: Optimizada para web

### Folders por Tipo
- `mandos/`: Imágenes de mandos de coche
- `usuarios/`: Avatares de usuarios
- `glosario/`: Imágenes del glosario

## 🔒 Seguridad

### Validaciones Frontend
- Tipo de archivo antes del upload
- Tamaño máximo configurable
- Preview seguro de imágenes

### Validaciones Backend
- Autenticación de usuario
- Verificación de permisos
- Validación de archivo en servidor
- Límites de tamaño estrictos

## 📈 Métricas y Monitoreo

### Eventos Tracked
- Uploads exitosos/fallidos
- Tipos de archivo subidos
- Tamaños de archivo promedio
- Errores comunes

### Performance
- Lazy loading de previews
- Optimización de imágenes
- Cache de Cloudinary
- CDN global

## 🛠️ Archivos Relacionados

- **Componente**: `components/ui/image-upload.tsx`
- **API Upload**: `app/api/upload/route.ts`
- **Configuración**: `lib/cloudinary.ts`
- **Tipos**: Definidos en el componente
- **Estilos**: Tailwind CSS integrado

## 🔄 Próximas Mejoras

1. **Múltiples imágenes**: Galería de imágenes por mando
2. **Edición básica**: Crop y rotación
3. **Compresión avanzada**: Optimización cliente
4. **Formatos adicionales**: SVG para iconos
5. **Upload en lote**: Múltiples archivos simultáneos

---

*Implementado durante la Fase 4 del plan - Sistema de upload de imágenes con Cloudinary.*