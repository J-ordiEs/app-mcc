import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getUserActivityHistory } from "@/lib/activity-logger";
import { ActivityAction } from "@prisma/client";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    // Verificar autenticación
    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, error: "No autorizado" },
        { status: 401 }
      );
    }

    // Solo administradores pueden ver actividad de otros usuarios
    // Los usuarios pueden ver su propia actividad
    if (session.user.role !== "ADMINISTRADOR" && session.user.id !== params.id) {
      return NextResponse.json(
        { success: false, error: "Permisos insuficientes" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(100, parseInt(searchParams.get("limit") || "20"));
    const actionsParam = searchParams.get("actions");
    
    let actions: ActivityAction[] | undefined;
    if (actionsParam) {
      actions = actionsParam.split(",") as ActivityAction[];
    }

    const result = await getUserActivityHistory(params.id, {
      page,
      limit,
      actions
    });

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error("Error fetching user activity:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        message: "No se pudo obtener el historial de actividad"
      },
      { status: 500 }
    );
  }
}