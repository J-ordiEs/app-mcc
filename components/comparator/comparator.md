# Sistema de Comparador de Mandos

## Descripción General
Sistema completo para comparar hasta 3 mandos de forma simultánea, facilitando la toma de decisiones técnicas mediante análisis visual de especificaciones.

## Componentes del Sistema

### 1. Hook: `use-mando-comparator.ts`
**Propósito**: Gestiona el estado global del comparador con persistencia local.

**Funcionalidades**:
- Almacenamiento persistente en localStorage
- Gestión de hasta 3 mandos simultáneos
- Estados: agregar, quitar, limpiar comparador
- Control de visibilidad del modal de comparación

### 2. Botón de Comparación: `compare-button.tsx`
**Propósito**: Botón interactivo para agregar/quitar mandos del comparador.

**Características**:
- Estados visuales: disponible, en comparador, lleno
- Tooltips informativos con estado actual
- Animaciones de feedback al usuario
- Integración con sistema de límites (3 mandos máximo)

### 3. Modal Comparador: `mando-comparator.tsx`
**Propósito**: Interfaz principal de comparación con vista detallada.

**Funcionalidades**:
- Modal responsive con grid adaptativo (1-3 columnas)
- Tarjetas detalladas por cada mando
- Tabla comparativa de especificaciones
- Acciones: quitar mandos individuales, limpiar todo

### 4. FAB (Floating Action Button): `comparator-fab.tsx`
**Propósito**: Acceso rápido al comparador desde cualquier página.

**Características**:
- Posición fija en esquina inferior derecha
- Badge con contador de mandos
- Solo visible cuando hay mandos en el comparador
- Animaciones suaves de entrada/salida

## Integración en el Sistema

### Ubicaciones de Botones
- **MandoCard**: Botón sin texto, solo icono
- **Página de detalle**: Botón con texto completo
- **FAB**: Siempre disponible globalmente

### Estados del Comparador
1. **Vacío**: FAB oculto, botones muestran "Comparar"
2. **Con mandos**: FAB visible, botones muestran estado
3. **Lleno (3 mandos)**: Botones deshabilitados excepto los que están en comparador

## Persistencia de Datos
- **Storage Key**: `mandos-comparator`
- **Datos**: Array de objetos Mando completos
- **Recuperación**: Automática al cargar la aplicación

## Análisis Comparativo

### Campos Comparados:
- Marca y modelo
- Rango de años (inicio-fin)
- Número de botones
- Tipo de chip transponder
- Compatibilidad con herramientas (KD900, KD-X2)
- Referencia original

### Vista de Tabla:
- Headers con nombres de mandos
- Filas por cada especificación
- Badges visuales para compatibilidades
- Valores faltantes mostrados como "-"

## Archivos del Sistema
- `hooks/use-mando-comparator.ts` - Lógica de estado
- `components/comparator/compare-button.tsx` - Botón de acción
- `components/comparator/mando-comparator.tsx` - Modal principal
- `components/comparator/comparator-fab.tsx` - Botón flotante
- `components/comparator/comparator.md` - Esta documentación

## Integración en Layout
El comparador está integrado globalmente en `app/layout.tsx`:
- Modal renderizado condicionalmente
- FAB siempre disponible
- Sin impacto en performance cuando está vacío

## Última Actualización
Implementado durante la Fase 3 del plan de implementación - Sistema completo de comparación con todas las funcionalidades requeridas.