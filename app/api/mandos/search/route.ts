import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { SearchResult } from "@/types";
import { SearchFilters } from "@/components/search/filter-panel";

export async function GET(request: NextRequest) {
  try {
    // 🔒 Verificar autenticación
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        {
          success: false,
          error: "No autorizado",
          message: "Debes iniciar sesión para usar la búsqueda"
        },
        { status: 401 }
      );
    }
    const { searchParams } = new URL(request.url);
    
    // Extract search parameters
    const query = searchParams.get("q") || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const perPage = Math.min(50, Math.max(1, parseInt(searchParams.get("per_page") || "10")));
    
    // Helper function to safely get parameter values
    const getFilterValue = (paramName: string): string | undefined => {
      const value = searchParams.get(paramName);
      return value && value !== "undefined" && value !== "null" && value.trim() !== "" ? value : undefined;
    };

    // Extract filters
    const filters: SearchFilters = {
      marca: getFilterValue("marca"),
      modelo: getFilterValue("modelo"),
      añoInicio: searchParams.get("añoInicio") && searchParams.get("añoInicio") !== "undefined" ? 
        parseInt(searchParams.get("añoInicio")!) : undefined,
      añoFin: searchParams.get("añoFin") && searchParams.get("añoFin") !== "undefined" ? 
        parseInt(searchParams.get("añoFin")!) : undefined,
      botones: searchParams.get("botones") && searchParams.get("botones") !== "undefined" ? 
        parseInt(searchParams.get("botones")!) : undefined,
      chipTransponder: getFilterValue("chipTransponder"),
      compatibilidadKd900: searchParams.get("compatibilidadKd900") === "true" ? true : 
                          searchParams.get("compatibilidadKd900") === "false" ? false : undefined,
      compatibilidadKdX2: searchParams.get("compatibilidadKdX2") === "true" ? true : 
                         searchParams.get("compatibilidadKdX2") === "false" ? false : undefined,
      referenciaOriginal: getFilterValue("referenciaOriginal"),
    };

    // Build WHERE clause for Prisma
    const whereClause: any = {};

    // Text search across multiple fields (SQLite is case-insensitive by default)
    if (query) {
      whereClause.OR = [
        { marca: { contains: query } },
        { modelo: { contains: query } },
        { referenciaOriginal: { contains: query } },
        { chipTransponder: { contains: query } },
      ];
    }

    // Apply filters
    if (filters.marca) {
      whereClause.marca = { contains: filters.marca };
    }
    
    if (filters.modelo) {
      whereClause.modelo = { contains: filters.modelo };
    }

    if (filters.añoInicio || filters.añoFin) {
      whereClause.AND = whereClause.AND || [];
      
      if (filters.añoInicio) {
        whereClause.AND.push({
          OR: [
            { añoFin: { gte: filters.añoInicio } },
            { añoFin: null, añoInicio: { lte: filters.añoInicio } }
          ]
        });
      }
      
      if (filters.añoFin) {
        whereClause.AND.push({
          añoInicio: { lte: filters.añoFin }
        });
      }
    }

    if (filters.botones) {
      whereClause.botones = filters.botones;
    }

    if (filters.chipTransponder) {
      whereClause.chipTransponder = { contains: filters.chipTransponder };
    }

    if (filters.compatibilidadKd900 !== undefined) {
      whereClause.compatibilidadKd900 = filters.compatibilidadKd900;
    }

    if (filters.compatibilidadKdX2 !== undefined) {
      whereClause.compatibilidadKdX2 = filters.compatibilidadKdX2;
    }

    if (filters.referenciaOriginal) {
      whereClause.referenciaOriginal = { contains: filters.referenciaOriginal };
    }

    // Execute search with pagination
    const [mandos, total] = await Promise.all([
      db.mando.findMany({
        where: whereClause,
        skip: (page - 1) * perPage,
        take: perPage,
        orderBy: [
          { marca: "asc" },
          { modelo: "asc" },
          { añoInicio: "desc" }
        ]
      }),
      db.mando.count({ where: whereClause })
    ]);

    // Transform results to match API types
    const transformedMandos = mandos.map(mando => ({
      id: mando.id,
      marca: mando.marca,
      modelo: mando.modelo,
      año_inicio: mando.añoInicio,
      año_fin: mando.añoFin,
      imagen_url: mando.imagenUrl,
      botones: mando.botones,
      chip_transponder: mando.chipTransponder,
      compatibilidad_kd900: mando.compatibilidadKd900,
      compatibilidad_kd_x2: mando.compatibilidadKdX2,
      referencia_original: mando.referenciaOriginal,
      glosario_codes: mando.glosarioCodes,
      created_at: mando.createdAt,
      updated_at: mando.updatedAt,
    }));

    const result: SearchResult = {
      mandos: transformedMandos,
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
    console.error("Search API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        message: "No se pudo realizar la búsqueda"
      },
      { status: 500 }
    );
  }
}