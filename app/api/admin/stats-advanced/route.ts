import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== "ADMINISTRADOR") {
      return NextResponse.json(
        { success: false, error: "No autorizado" },
        { status: 403 }
      );
    }

    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Métricas principales
    const [
      totalMandos,
      totalUsuarios,
      totalGlosario,
      mandosRecientes,
      usuariosActivos,
      mandosPorMarcaData,
      actividadReciente,
      busquedasHoy,
      busquedasSemana,
      mandosUltimaSemana,
      usuariosNuevosMes,
      distribucionBotones,
      distribucionCompatibilidad,
      timelineActividad
    ] = await Promise.all([
      // Totales básicos
      db.mando.count(),
      db.user.count(),
      db.glosarioEntry.count(),
      
      // Actividad reciente
      db.mando.count({ where: { createdAt: { gte: thisMonth } } }),
      db.user.count({ where: { lastLogin: { gte: thisWeek } } }),
      
      // Distribución por marcas
      db.mando.groupBy({
        by: ['marca'],
        _count: { marca: true },
        orderBy: { _count: { marca: 'desc' } },
        take: 10
      }),
      
      // Actividad reciente
      db.activityLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true, email: true } } }
      }),
      
      // Métricas de búsqueda (simuladas por ahora)
      Promise.resolve(0), // busquedasHoy
      Promise.resolve(0), // busquedasSemana
      
      // Nuevos mandos esta semana
      db.mando.count({ where: { createdAt: { gte: thisWeek } } }),
      
      // Nuevos usuarios este mes
      db.user.count({ where: { createdAt: { gte: thisMonth } } }),
      
      // Distribución por número de botones
      db.mando.groupBy({
        by: ['botones'],
        _count: { botones: true },
        orderBy: { botones: 'asc' }
      }),
      
      // Distribución por compatibilidad
      db.mando.groupBy({
        by: ['compatibilidadKd900', 'compatibilidadKdX2'],
        _count: { id: true }
      }),
      
      // Timeline de actividad (últimos 7 días)
      db.activityLog.findMany({
        where: { createdAt: { gte: thisWeek } },
        orderBy: { createdAt: 'asc' },
        include: { user: { select: { name: true } } }
      })
    ]);

    // Procesar distribución por marcas
    const mandosPorMarca = mandosPorMarcaData.reduce((acc, item) => {
      acc[item.marca] = item._count.marca;
      return acc;
    }, {} as Record<string, number>);

    // Procesar distribución por botones
    const distribucionBotonesData = distribucionBotones.reduce((acc, item) => {
      acc[`${item.botones} botones`] = item._count.botones;
      return acc;
    }, {} as Record<string, number>);

    // Procesar compatibilidad
    const compatibilidadData = {
      'KD900': distribucionCompatibilidad.filter(d => d.compatibilidadKd900).reduce((sum, d) => sum + d._count.id, 0),
      'KD-X2': distribucionCompatibilidad.filter(d => d.compatibilidadKdX2).reduce((sum, d) => sum + d._count.id, 0),
      'Ambos': distribucionCompatibilidad.filter(d => d.compatibilidadKd900 && d.compatibilidadKdX2).reduce((sum, d) => sum + d._count.id, 0),
      'Ninguno': distribucionCompatibilidad.filter(d => !d.compatibilidadKd900 && !d.compatibilidadKdX2).reduce((sum, d) => sum + d._count.id, 0)
    };

    // Procesar timeline de actividad
    const timelineData = timelineActividad.reduce((acc, log) => {
      const date = log.createdAt.toISOString().split('T')[0];
      if (!acc[date]) acc[date] = 0;
      acc[date]++;
      return acc;
    }, {} as Record<string, number>);

    // Calcular tasas de crecimiento
    const mandosAnterior = await db.mando.count({
      where: { createdAt: { gte: lastMonth, lt: thisMonth } }
    });
    
    const usuariosAnterior = await db.user.count({
      where: { createdAt: { gte: lastMonth, lt: thisMonth } }
    });

    const tasaMandos = mandosAnterior > 0 ? ((mandosRecientes - mandosAnterior) / mandosAnterior * 100).toFixed(1) : "0";
    const tasaUsuarios = usuariosAnterior > 0 ? ((usuariosNuevosMes - usuariosAnterior) / usuariosAnterior * 100).toFixed(1) : "0";

    // Procesar actividad reciente
    const actividadProcesada = actividadReciente.map(log => ({
      id: log.id,
      fecha: log.createdAt.toISOString(),
      accion: getActionLabel(log.action),
      usuario: log.user.name || log.user.email,
      detalle: formatLogDetails(log),
      tipo: log.action,
      icono: getActionIcon(log.action)
    }));

    const stats = {
      // Métricas principales
      totales: {
        mandos: totalMandos,
        usuarios: totalUsuarios,
        glosario: totalGlosario,
        busquedasHoy,
        busquedasSemana
      },
      
      // Actividad reciente
      actividad: {
        mandosRecientes,
        usuariosActivos,
        mandosUltimaSemana,
        usuariosNuevosMes
      },
      
      // Distribuciones
      distribuciones: {
        porMarca: mandosPorMarca,
        porBotones: distribucionBotonesData,
        porCompatibilidad: compatibilidadData
      },
      
      // Timeline
      timeline: timelineData,
      
      // Crecimiento
      crecimiento: {
        mandos: {
          esteM: mandosRecientes,
          anterior: mandosAnterior,
          tasa: tasaMandos
        },
        usuarios: {
          esteM: usuariosNuevosMes,
          anterior: usuariosAnterior,
          tasa: tasaUsuarios
        }
      },
      
      // Actividad reciente
      actividadReciente: actividadProcesada,
      
      // Metadata
      ultimaActualizacion: now.toISOString(),
      periodo: {
        inicio: thisWeek.toISOString(),
        fin: now.toISOString()
      }
    };

    return NextResponse.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error("Error obteniendo estadísticas avanzadas:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        details: error instanceof Error ? error.message : "Error desconocido"
      },
      { status: 500 }
    );
  }
}

// Helper functions
function getActionLabel(action: string): string {
  const labels: Record<string, string> = {
    'LOGIN': 'Inicio de sesión',
    'LOGOUT': 'Cerrar sesión',
    'CREATE_MANDO': 'Mando creado',
    'UPDATE_MANDO': 'Mando actualizado',
    'DELETE_MANDO': 'Mando eliminado',
    'CREATE_GLOSARIO': 'Entrada de glosario creada',
    'UPDATE_GLOSARIO': 'Glosario actualizado',
    'DELETE_GLOSARIO': 'Entrada eliminada',
    'UPLOAD_PDF': 'PDF subido',
    'DELETE_PDF': 'PDF eliminado',
    'UPDATE_USER_ROLE': 'Rol de usuario actualizado',
    'TOGGLE_USER_STATUS': 'Estado de usuario cambiado',
    'SEARCH_MANDOS': 'Búsqueda realizada',
    'VIEW_MANDO_DETAIL': 'Detalle de mando visto'
  };
  
  return labels[action] || action;
}

function getActionIcon(action: string): string {
  const icons: Record<string, string> = {
    'LOGIN': 'User',
    'LOGOUT': 'LogOut',
    'CREATE_MANDO': 'Plus',
    'UPDATE_MANDO': 'Edit',
    'DELETE_MANDO': 'Trash',
    'CREATE_GLOSARIO': 'BookOpen',
    'UPDATE_GLOSARIO': 'Edit',
    'DELETE_GLOSARIO': 'Trash',
    'UPLOAD_PDF': 'FileText',
    'DELETE_PDF': 'Trash',
    'UPDATE_USER_ROLE': 'Shield',
    'TOGGLE_USER_STATUS': 'UserCheck',
    'SEARCH_MANDOS': 'Search',
    'VIEW_MANDO_DETAIL': 'Eye'
  };
  
  return icons[action] || 'Activity';
}

function formatLogDetails(log: any): string {
  try {
    if (log.details) {
      const details = JSON.parse(log.details);
      
      switch (log.action) {
        case 'CREATE_MANDO':
        case 'UPDATE_MANDO':
          return `${details.marca || ''} ${details.modelo || ''}`.trim();
        case 'UPDATE_USER_ROLE':
          return `${details.targetUser || ''} → ${details.newRole || ''}`;
        case 'UPLOAD_PDF':
          return details.filename || 'Archivo subido';
        default:
          return details.entityName || details.email || 'Acción realizada';
      }
    }
  } catch (e) {
    // Si no se puede parsear, usar valores por defecto
  }
  
  return 'Acción del sistema';
} 