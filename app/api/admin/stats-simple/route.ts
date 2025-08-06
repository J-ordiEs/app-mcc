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

    // Consultas básicas primero
    const totalMandos = await db.mando.count();
    const totalUsuarios = await db.user.count();
    const totalGlosario = await db.glosarioEntry.count();
    
    let totalPdfs = 0;
    try {
      // Verificar si la tabla PDFDocument existe
      const pdfs = await db.$queryRaw`SELECT COUNT(*) as count FROM pdf_documents LIMIT 1`;
      totalPdfs = Array.isArray(pdfs) && pdfs[0] ? Number(pdfs[0].count) : 0;
    } catch (error) {
      console.error("Error contando PDFs, usando 0:", error);
      totalPdfs = 0;
    }

    const mandosRecientes = await db.mando.count({
      where: {
        createdAt: { gte: thisMonth }
      }
    });

    // Usuarios activos (últimas 2 semanas)
    const usuariosActivos = await db.user.count({
      where: {
        lastLogin: { 
          gte: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000) 
        }
      }
    });

    // Distribución por marcas
    const mandosPorMarcaData = await db.mando.groupBy({
      by: ['marca'],
      _count: { marca: true },
      orderBy: { _count: { marca: 'desc' } }
    });

    const mandosPorMarca = mandosPorMarcaData.reduce((acc, item) => {
      acc[item.marca] = item._count.marca;
      return acc;
    }, {} as Record<string, number>);

    // Actividad reciente desde ActivityLog
    let actividadReciente = [];
    try {
      const logs = await db.activityLog.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { name: true, email: true }
          }
        }
      });
      
      actividadReciente = logs.map(log => ({
        id: log.id,
        fecha: log.createdAt.toISOString(),
        accion: getActionLabel(log.action),
        usuario: log.user.name || log.user.email,
        detalle: formatLogDetails(log),
        tipo: log.action
      }));
    } catch (error) {
      console.error("Error obteniendo actividad, usando fallback:", error);
      actividadReciente = [
        {
          id: "1",
          fecha: new Date().toISOString(),
          accion: "Sistema iniciado",
          usuario: "Sistema",
          detalle: "Dashboard cargado correctamente",
          tipo: "SYSTEM"
        }
      ];
    }

    const stats = {
      // Totales básicos
      totalMandos,
      totalUsuarios,
      totalGlosario,
      totalPdfs,
      
      // Actividad reciente
      mandosRecientes,
      usuariosActivos,
      busquedasSemana: 0, // Por ahora 0
      
      // Distribución
      mandosPorMarca,
      
      // Actividad timeline
      actividadReciente,
      
      // Métricas de crecimiento
      crecimiento: {
        mandos: {
          esteM: mandosRecientes,
          anterior: 0,
          tasa: "0"
        },
        usuarios: {
          esteM: 0,
          anterior: 0,
          tasa: "0"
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