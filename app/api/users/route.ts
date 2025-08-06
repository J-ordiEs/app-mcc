import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// GET - Obtener todos los usuarios (para panel admin)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== "ADMINISTRADOR") {
      return NextResponse.json(
        {
          success: false,
          error: "No autorizado"
        },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const perPage = Math.min(50, Math.max(1, parseInt(searchParams.get("per_page") || "20")));
    const search = searchParams.get("q") || "";
    const role = searchParams.get("role") || "";

    // Construir filtros de búsqueda
    const whereClause: any = {};

    if (search) {
      whereClause.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
      ];
    }

    if (role && role !== "TODOS") {
      whereClause.role = role;
    }

    // Obtener usuarios con paginación
    const [users, total] = await Promise.all([
      db.user.findMany({
        where: whereClause,
        skip: (page - 1) * perPage,
        take: perPage,
        orderBy: [
          { createdAt: "desc" }
        ],
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          lastLogin: true,
          createdAt: true,
          updatedAt: true,
        }
      }),
      db.user.count({ where: whereClause })
    ]);

    const result = {
      users: users.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        is_active: user.isActive,
        last_login: user.lastLogin,
        created_at: user.createdAt,
        updated_at: user.updatedAt,
      })),
      total,
      page,
      per_page: perPage,
      total_pages: Math.ceil(total / perPage)
    };

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error("Get users API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor"
      },
      { status: 500 }
    );
  }
}