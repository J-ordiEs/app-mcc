# GlosarioEntry Component

## Descripción
Componente reutilizable para mostrar entradas del glosario técnico con información expandible y enlaces a mandos relacionados.

## Características
- **Interfaz expandible**: Muestra descripción breve por defecto, detalles completos al expandir
- **Categorización visual**: Badges con colores específicos por categoría
- **Enlaces bidireccionales**: Conecta entradas del glosario con mandos específicos
- **Tamaños flexibles**: Soporte para tamaños sm, md, lg
- **Referencias externas**: Links a documentación adicional
- **Ejemplos contextuales**: Lista de ejemplos de uso

## Props Interface
```typescript
interface GlosarioEntryData {
  id: string;
  codigo: string;
  descripcion: string;
  detalles: string;
  mandosAfectados: string[];
  categoria: string;
  ejemplos?: string[];
  referencias?: string[];
}

interface GlosarioEntryProps {
  entry: GlosarioEntryData;
  showMandosLinks?: boolean;
  expandedByDefault?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}
```

## Categorías soportadas
- Codigos de Programacion (azul)
- Chips y Transponders (verde)
- Herramientas (púrpura)
- Sistemas (naranja)
- Procedimientos (rojo)
- Referencias (gris)

## Archivos relacionados
- **Página contenedora**: `app/glosario/page.tsx`
- **Hook de datos**: Utilizará API para obtener datos del glosario
- **Estilos**: Utiliza Shadcn UI components y Tailwind CSS

## Ubicación en el proyecto
- Componente: `components/glosario/glosario-entry.tsx`
- Documentación: `components/glosario/glosario-entry.md`

## Última actualización
Creado durante la implementación de la Fase 3 del plan de implementación - Sistema de Glosario técnico interactivo.