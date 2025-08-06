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

    // Obtener fechas para cálculos
    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Ejecutar queries en paralelo para mejor performance
    const [
      totalMandos,
      totalUsuarios,
      totalGlosario,
      totalPdfs,
      mandosRecientes,
      usuariosActivos,
      mandosPorMarca,
      actividadReciente,
      busquedaStats,
      crecimientoMensual
    ] = await Promise.all([
      // Total de mandos
      db.mando.count(),
      
      // Total de usuarios
      db.user.count(),
      
      // Total entradas glosario
      db.glosarioEntry.count(),
      
      // Total PDFs
      db.pDFDocument.count(),
      
      // Mandos creados este mes
      db.mando.count({
        where: {
          createdAt: { gte: thisMonth }
        }
      }),
      
      // Usuarios activos (que hicieron login en las últimas 2 semanas)
      db.user.count({
        where: {
          lastLogin: { gte: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000) }
        }
      }),
      
      // Distribución por marcas
      db.mando.groupBy({
        by: ['marca'],
        _count: { marca: true },
        orderBy: { _count: { marca: 'desc' } }
      }),
      
      // Actividad reciente de los logs
      db.activityLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { name: true, email: true }
          }
        }
      }),
      
      // Estadísticas de búsquedas (aproximadas desde logs)
      db.activityLog.count({
        where: {
          action: 'SEARCH_MANDOS',
          createdAt: { gte: thisWeek }
        }
      }),
      
      // Crecimiento mensual
      Promise.all([
        db.mando.count({ where: { createdAt: { gte: thisMonth } } }),
        db.mando.count({ where: { createdAt: { gte: lastMonth, lt: thisMonth } } }),
        db.user.count({ where: { createdAt: { gte: thisMonth } } }),
        db.user.count({ where: { createdAt: { gte: lastMonth, lt: thisMonth } } })
      ])
    ]);

    // Procesar datos
    const mandosPorMarcaMap = mandosPorMarca.reduce((acc, item) => {
      acc[item.marca] = item._count.marca;
      return acc;
    }, {} as Record<string, number>);

    const actividadRecienteFormateada = actividadReciente.map(log => ({
      id: log.id,
      fecha: log.createdAt.toISOString(),
      accion: getActionLabel(log.action),
      usuario: log.user.name || log.user.email,
      detalle: formatLogDetails(log),
      tipo: log.action
    }));

    // Calcular tasas de crecimiento
    const [mandosEsteM, mandosMesAnterior, usuariosEsteM, usuariosMesAnterior] = crecimientoMensual;
    const tasaCrecimientoMandos = mandosMesAnterior > 0 
      ? ((mandosEsteM - mandosMesAnterior) / mandosMesAnterior * 100).toFixed(1)
      : '0';
    const tasaCrecimientoUsuarios = usuariosMesAnterior > 0
      ? ((usuariosEsteM - usuariosMesAnterior) / usuariosMesAnterior * 100).toFixed(1)
      : '0';

    const stats = {
      // Totales básicos
      totalMandos,
      totalUsuarios,
      totalGlosario,
      totalPdfs,
      
      // Actividad reciente
      mandosRecientes,
      usuariosActivos,
      busquedasSemana: busquedaStats,
      
      // Distribución
      mandosPorMarca: mandosPorMarcaMap,
      
      // Actividad timeline
      actividadReciente: actividadRecienteFormateada,
      
      // Métricas de crecimiento
      crecimiento: {
        mandos: {
          esteM: mandosEsteM,
          anterior: mandosMesAnterior,
          tasa: tasaCrecimientoMandos
        },
        usuarios: {
          esteM: usuariosEsteM,
          anterior: usuariosMesAnterior,
          tasa: tasaCrecimientoUsuarios
        }
      },
      
      // Metadata
      ultimaActualizacion: now.toISOString()
    };

    return NextResponse.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error("Error obteniendo estadísticas admin:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor"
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