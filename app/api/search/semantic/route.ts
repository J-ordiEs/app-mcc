import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { semanticSearch } from "@/lib/meilisearch";

export async function GET(request: NextRequest) {
  try {
    // 🔒 Verificar autenticación
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        {
          success: false,
          error: "No autorizado",
          message: "Debes iniciar sesión para usar la búsqueda semántica"
        },
        { status: 401 }
      );
    }
    const { searchParams } = new URL(request.url);
    
    const query = searchParams.get("q") || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "12")));
    const offset = (page - 1) * limit;
    
    // Construir filtros
    const filters: string[] = [];
    
    // Filtros básicos
    const marca = searchParams.get("marca");
    if (marca && marca !== "undefined") {
      filters.push(`marca = "${marca}"`);
    }
    
    const añoInicio = searchParams.get("añoInicio");
    const añoFin = searchParams.get("añoFin");
    if (añoInicio || añoFin) {
      if (añoInicio) {
        filters.push(`añoInicio >= ${añoInicio}`);
      }
      if (añoFin) {
        filters.push(`añoInicio <= ${añoFin}`);
      }
    }
    
    const botones = searchParams.get("botones");
    if (botones && botones !== "undefined") {
      filters.push(`botones = ${botones}`);
    }
    
    const chipTransponder = searchParams.get("chipTransponder");
    if (chipTransponder && chipTransponder !== "undefined") {
      filters.push(`chipTransponder = "${chipTransponder}"`);
    }
    
    const compatibilidadKd900 = searchParams.get("compatibilidadKd900");
    if (compatibilidadKd900 === "true") {
      filters.push("compatibilidadKd900 = true");
    } else if (compatibilidadKd900 === "false") {
      filters.push("compatibilidadKd900 = false");
    }
    
    const compatibilidadKdX2 = searchParams.get("compatibilidadKdX2");
    if (compatibilidadKdX2 === "true") {
      filters.push("compatibilidadKdX2 = true");
    } else if (compatibilidadKdX2 === "false") {
      filters.push("compatibilidadKdX2 = false");
    }
    
    // Realizar búsqueda semántica
    const results = await semanticSearch(query, {
      limit,
      offset,
      filters: filters.length > 0 ? filters : undefined,
      facets: ["marca", "botones", "chipTransponder"],
      attributesToHighlight: ["marca", "modelo", "referenciaOriginal", "descripcionGenerada"]
    });
    
    // Transformar resultados al formato esperado por el frontend
    const transformedResults = {
      mandos: results.hits.map((hit: any) => ({
        id: hit.id,
        marca: hit.marca,
        modelo: hit.modelo,
        año_inicio: hit.añoInicio,
        año_fin: hit.añoFin,
        imagen_url: hit.imagenUrl,
        botones: hit.botones,
        chip_transponder: hit.chipTransponder,
        compatibilidad_kd900: hit.compatibilidadKd900,
        compatibilidad_kd_x2: hit.compatibilidadKdX2,
        referencia_original: hit.referenciaOriginal,
        glosario_codes: hit.glosarioCodes,
        created_at: hit.createdAt,
        updated_at: hit.updatedAt,
        // Información adicional de MeiliSearch
        _highlight: hit._formatted,
        _score: hit._rankingScore
      })),
      total: results.totalHits,
      page: results.page,
      per_page: limit,
      total_pages: results.totalPages,
      facets: results.facetDistribution,
      processing_time_ms: results.processingTimeMs
    };
    
    return NextResponse.json({
      success: true,
      data: transformedResults,
      source: "meilisearch"
    });

  } catch (error) {
    console.error("Semantic Search API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error en búsqueda semántica",
        message: "No se pudo realizar la búsqueda semántica",
        source: "meilisearch"
      },
      { status: 500 }
    );
  }
}