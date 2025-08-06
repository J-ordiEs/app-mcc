import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSystemActivityHistory } from "@/lib/activity-logger";
import { ActivityAction } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Solo administradores pueden ver el historial del sistema
    if (!session || session.user.role !== "ADMINISTRADOR") {
      return NextResponse.json(
        { success: false, error: "Permisos insuficientes" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(100, parseInt(searchParams.get("limit") || "50"));
    const userId = searchParams.get("userId") || undefined;
    const actionsParam = searchParams.get("actions");
    
    let actions: ActivityAction[] | undefined;
    if (actionsParam) {
      actions = actionsParam.split(",") as ActivityAction[];
    }

    const result = await getSystemActivityHistory({
      page,
      limit,
      actions,
      userId
    });

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error("Error fetching system activity:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        message: "No se pudo obtener el historial de actividad del sistema"
      },
      { status: 500 }
    );
  }
}