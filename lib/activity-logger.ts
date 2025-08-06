import { db } from "./db";
import { ActivityAction } from "@prisma/client";

interface LogActivityParams {
  userId: string;
  action: ActivityAction;
  entity?: string;
  entityId?: string;
  details?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

export async function logActivity({
  userId,
  action,
  entity,
  entityId,
  details,
  ipAddress,
  userAgent
}: LogActivityParams) {
  try {
    await db.activityLog.create({
      data: {
        userId,
        action,
        entity,
        entityId,
        details: details ? JSON.stringify(details) : null,
        ipAddress,
        userAgent
      }
    });
  } catch (error) {
    console.error("Error logging activity:", error);
    // No queremos que falle la operación principal si el logging falla
  }
}

export async function getUserActivityHistory(
  userId: string,
  options: {
    page?: number;
    limit?: number;
    actions?: ActivityAction[];
  } = {}
) {
  const { page = 1, limit = 50, actions } = options;
  const skip = (page - 1) * limit;

  const where = {
    userId,
    ...(actions && actions.length > 0 ? { action: { in: actions } } : {})
  };

  const [activities, total] = await Promise.all([
    db.activityLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    }),
    db.activityLog.count({ where })
  ]);

  return {
    activities,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit)
  };
}

export async function getSystemActivityHistory(options: {
  page?: number;
  limit?: number;
  actions?: ActivityAction[];
  userId?: string;
} = {}) {
  const { page = 1, limit = 50, actions, userId } = options;
  const skip = (page - 1) * limit;

  const where = {
    ...(userId ? { userId } : {}),
    ...(actions && actions.length > 0 ? { action: { in: actions } } : {})
  };

  const [activities, total] = await Promise.all([
    db.activityLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    }),
    db.activityLog.count({ where })
  ]);

  return {
    activities,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit)
  };
}

// Helper para extraer IP de la request
export function getClientIP(req: Request): string | undefined {
  // Obtener IP de headers comunes
  const forwarded = req.headers.get("x-forwarded-for");
  const realIP = req.headers.get("x-real-ip");
  const cfConnectingIP = req.headers.get("cf-connecting-ip");
  
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  
  if (realIP) {
    return realIP;
  }
  
  if (cfConnectingIP) {
    return cfConnectingIP;
  }
  
  return undefined;
}

// Helper para formatear el user agent
export function getUserAgent(req: Request): string | undefined {
  return req.headers.get("user-agent") || undefined;
}

// Mapeo de acciones a mensajes legibles
export const ACTION_MESSAGES: Record<ActivityAction, string> = {
  LOGIN: "Inicio de sesión",
  LOGOUT: "Cierre de sesión",
  CREATE_MANDO: "Creó un mando",
  UPDATE_MANDO: "Actualizó un mando",
  DELETE_MANDO: "Eliminó un mando",
  CREATE_GLOSARIO: "Creó entrada de glosario",
  UPDATE_GLOSARIO: "Actualizó entrada de glosario",
  DELETE_GLOSARIO: "Eliminó entrada de glosario",
  UPLOAD_PDF: "Subió un PDF",
  DELETE_PDF: "Eliminó un PDF",
  UPDATE_USER_ROLE: "Cambió rol de usuario",
  TOGGLE_USER_STATUS: "Cambió estado de usuario",
  SEARCH_MANDOS: "Realizó búsqueda",
  VIEW_MANDO_DETAIL: "Vio detalles de mando"
};