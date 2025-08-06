# Dashboard Administrativo - Documentación

## Descripción
Dashboard avanzado con métricas en tiempo real, gráficos interactivos y analytics completos para la administración del sistema Mandos Tech.

## Archivos Relacionados

### Componentes Principales
- `app/admin/page.tsx` - Dashboard principal con visualizaciones
- `app/api/admin/stats/route.ts` - API de estadísticas en tiempo real
- `components/admin/activity-history.tsx` - Historial de actividad

### Dependencias
- **Recharts**: Librería de gráficos (`npm install recharts`)
- **Lucide React**: Iconos para UI
- **Prisma**: ORM para consultas de estadísticas

## Funcionalidades Implementadas

### ✅ Métricas en Tiempo Real

#### Estadísticas Principales
- **Total Mandos**: Contador con tendencia mensual
- **Usuarios**: Total con usuarios activos
- **Glosario**: Entradas técnicas disponibles  
- **Búsquedas**: Actividad semanal de búsquedas

#### Indicadores de Crecimiento
- **Tasas de crecimiento** mensual con iconos de tendencia
- **Comparación** mes anterior vs actual
- **Porcentajes** calculados automáticamente

### ✅ Visualizaciones Avanzadas

#### Gráfico de Distribución por Marcas
```typescript
// Gráfico de pastel interactivo
<PieChart>
  <Pie
    data={pieChartData}
    label={({ name, percentage }) => `${name}: ${percentage}%`}
    outerRadius={80}
    dataKey="value"
  >
    {pieChartData.map((entry, index) => (
      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
    ))}
  </Pie>
  <Tooltip formatter={(value: number) => [value, 'Mandos']} />
</PieChart>
```

**Características**:
- **Colores diferenciados** por marca
- **Tooltips informativos** al hover
- **Porcentajes calculados** dinámicamente
- **Lista detallada** complementaria

#### Actividad Reciente en Tiempo Real
- **Últimas 10 acciones** del sistema
- **Datos reales** desde ActivityLog
- **Formateo inteligente** de detalles
- **Iconos contextuales** por tipo de acción

### ✅ API de Estadísticas (`/api/admin/stats`)

#### Endpoints Implementados
```typescript
GET /api/admin/stats
```

#### Datos Proporcionados
```typescript
interface DashboardStats {
  // Contadores básicos
  totalMandos: number;
  totalUsuarios: number;
  totalGlosario: number;
  totalPdfs: number;
  
  // Actividad reciente
  mandosRecientes: number;        // Este mes
  usuariosActivos: number;        // Últimas 2 semanas
  busquedasSemana: number;        // Esta semana
  
  // Distribución
  mandosPorMarca: Record<string, number>;
  
  // Timeline de actividad
  actividadReciente: ActivityItem[];
  
  // Métricas de crecimiento
  crecimiento: {
    mandos: GrowthMetric;
    usuarios: GrowthMetric;
  };
  
  ultimaActualizacion: string;
}
```

#### Consultas Optimizadas
- **Queries paralelas** con Promise.all
- **Índices aprovechados** en Prisma
- **Agrupaciones eficientes** para marcas
- **Filtros de fecha** optimizados

### ✅ Estados de Carga y Error

#### Loading State
```typescript
if (loading) {
  return (
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
      <h1 className="mt-4 text-2xl font-bold">Cargando Dashboard...</h1>
    </div>
  );
}
```

#### Error Handling
- **Manejo de errores** de API
- **Botón de reintento** manual
- **Fallbacks** para datos faltantes

### ✅ Actualización Automática

#### Auto-Refresh
```typescript
// Actualizar cada 30 segundos
const interval = setInterval(fetchStats, 30000);
```

**Características**:
- **Intervalo de 30 segundos** para datos frescos
- **Cleanup automático** al desmontar componente
- **Sin interrupción** de la experiencia de usuario

## Métricas Capturadas

### 📊 Contadores Principales
1. **Mandos**: Total en sistema + nuevos este mes
2. **Usuarios**: Total registrados + activos recientes
3. **Glosario**: Entradas técnicas disponibles
4. **Búsquedas**: Actividad semanal con MeiliSearch

### 📈 Analytics de Crecimiento
- **Tasas de crecimiento** mes a mes
- **Comparaciones** períodos anteriores
- **Tendencias** visuales con iconos

### 🎯 Distribución de Datos
- **Mandos por marca** con porcentajes
- **Visualización gráfica** en tiempo real
- **Ranking automático** de fabricantes

### ⚡ Actividad del Sistema
- **Logs recientes** formateados
- **Acciones de usuarios** trackeadas
- **Timeline** de eventos importantes

## Configuración Técnica

### Variables de Entorno
Ninguna adicional requerida - usa la configuración existente de:
- `DATABASE_URL` para consultas Prisma
- `NEXTAUTH_SECRET` para autenticación admin

### Dependencias Requeridas
```json
{
  "recharts": "^2.8.0",  // Gráficos interactivos
  "lucide-react": "^x.x.x",  // Iconos
  "@prisma/client": "^x.x.x"  // ORM
}
```

### Permissions Required
- **Rol ADMINISTRADOR** requerido
- **Sesión válida** con NextAuth
- **Acceso a APIs** admin protegidas

## Próximas Mejoras Planificadas

### 🔄 Analytics Avanzados
- [ ] **Gráficos de líneas** para tendencias temporales
- [ ] **Heatmaps** de actividad por día/hora
- [ ] **Comparaciones** año a año

### 📊 Métricas Adicionales
- [ ] **Performance** de búsquedas MeiliSearch
- [ ] **Popularidad** de mandos por visualizaciones
- [ ] **Engagement** de usuarios

### 📤 Exportación
- [ ] **Reportes PDF** automáticos
- [ ] **Exportación Excel** de datos
- [ ] **Programación** de reportes

### 🚨 Alertas
- [ ] **Notificaciones** de anomalías
- [ ] **Thresholds** configurables
- [ ] **Email reports** automáticos

---

## Uso del Dashboard

### Para Administradores
1. **Acceso**: `/admin` con rol ADMINISTRADOR
2. **Visualización**: Métricas actualizadas cada 30s
3. **Navegación**: Acciones rápidas a otras secciones

### Datos en Tiempo Real
- **Actualización automática** sin recargar página
- **Indicadores visuales** de tendencias
- **Tooltips informativos** en gráficos

### Resolución de Problemas
- **Estado de error**: Botón "Reintentar" disponible
- **Datos faltantes**: Fallbacks implementados
- **Performance**: Queries optimizadas para rapidez

**🎉 El Dashboard proporciona una visión completa y en tiempo real del estado del sistema Mandos Tech!**