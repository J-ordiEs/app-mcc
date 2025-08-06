import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAutocomplete } from "@/lib/meilisearch";

export async function GET(request: NextRequest) {
  try {
    // 🔒 Verificar autenticación
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        {
          success: false,
          error: "No autorizado",
          message: "Debes iniciar sesión para usar el autocompletado"
        },
        { status: 401 }
      );
    }
    const { searchParams } = new URL(request.url);
    
    const query = searchParams.get("q") || "";
    const limit = Math.min(20, Math.max(1, parseInt(searchParams.get("limit") || "10")));
    
    if (!query || query.length < 2) {
      return NextResponse.json({
        success: true,
        data: {
          suggestions: []
        }
      });
    }
    
    const suggestions = await getAutocomplete(query, limit);
    
    return NextResponse.json({
      success: true,
      data: {
        suggestions,
        query,
        count: suggestions.length
      }
    });

  } catch (error) {
    console.error("Autocomplete API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error en autocompletado",
        message: "No se pudieron obtener sugerencias"
      },
      { status: 500 }
    );
  }
}