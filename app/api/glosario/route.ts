import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// POST - Crear nueva entrada de glosario
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Verificar autenticación y permisos de administrador
    if (!session || session.user.role !== "ADMINISTRADOR") {
      return NextResponse.json(
        {
          success: false,
          error: "No autorizado",
          message: "Solo los administradores pueden crear entradas de glosario"
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    
    // Validar campos requeridos
    const { 
      codigo, 
      descripcion, 
      detalles,
      categoria,
      ejemplos,
      referencias,
      mandosAfectados
    } = body;

    if (!codigo || !descripcion) {
      return NextResponse.json(
        {
          success: false,
          error: "Campos requeridos",
          message: "Código y descripción son requeridos"
        },
        { status: 400 }
      );
    }

    // Verificar que el código no exista ya
    const entradaExistente = await db.glosarioEntry.findUnique({
      where: { codigo: codigo.trim() }
    });

    if (entradaExistente) {
      return NextResponse.json(
        {
          success: false,
          error: "Código duplicado",
          message: "Ya existe una entrada con este código"
        },
        { status: 400 }
      );
    }

    // Crear la entrada de glosario
    const nuevaEntrada = await db.glosarioEntry.create({
      data: {
        codigo: codigo.trim(),
        descripcion: descripcion.trim(),
        detalles: detalles?.trim() || null,
        categoria: categoria || "Referencias",
        ejemplos: ejemplos ? JSON.stringify(ejemplos) : null,
        referencias: referencias ? JSON.stringify(referencias) : null,
        mandosAfectados: mandosAfectados?.join(",") || null,
      }
    });

    // Parse data safely for response
    let ejemplosResponse = [];
    let referenciasResponse = [];
    let mandosAfectadosResponse = [];

    try {
      ejemplosResponse = nuevaEntrada.ejemplos ? JSON.parse(nuevaEntrada.ejemplos) : [];
    } catch (e) {
      ejemplosResponse = [];
    }

    try {
      referenciasResponse = nuevaEntrada.referencias ? JSON.parse(nuevaEntrada.referencias) : [];
    } catch (e) {
      referenciasResponse = [];
    }

    try {
      mandosAfectadosResponse = nuevaEntrada.mandosAfectados ? nuevaEntrada.mandosAfectados.split(",").map(s => s.trim()).filter(s => s) : [];
    } catch (e) {
      mandosAfectadosResponse = [];
    }

    return NextResponse.json({
      success: true,
      data: {
        id: nuevaEntrada.id,
        codigo: nuevaEntrada.codigo,
        descripcion: nuevaEntrada.descripcion,
        detalles: nuevaEntrada.detalles,
        categoria: nuevaEntrada.categoria,
        ejemplos: ejemplosResponse,
        referencias: referenciasResponse,
        mandosAfectados: mandosAfectadosResponse,
        created_at: nuevaEntrada.createdAt,
        updated_at: nuevaEntrada.updatedAt,
      },
      message: "Entrada de glosario creada exitosamente"
    });

  } catch (error) {
    console.error("Create glosario entry API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        message: "No se pudo crear la entrada de glosario"
      },
      { status: 500 }
    );
  }
}

// GET - Obtener todas las entradas de glosario
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const perPage = Math.min(50, Math.max(1, parseInt(searchParams.get("per_page") || "20")));
    const search = searchParams.get("q") || "";
    const categoria = searchParams.get("categoria") || "";
    const isPublic = searchParams.get("public") === "true";

    console.log("GET /api/glosario params:", { page, perPage, search, categoria, isPublic });

    // Para acceso público no requiere autenticación
    // Para panel admin sí requiere autenticación
    if (!isPublic) {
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
    }

    // Construir filtros de búsqueda
    const whereClause: any = {};

    if (search) {
      whereClause.OR = [
        { codigo: { contains: search } },
        { descripcion: { contains: search } },
        { detalles: { contains: search } },
      ];
    }

    if (categoria && categoria !== "Todos") {
      whereClause.categoria = categoria;
    }

    // Obtener entradas con paginación
    const [entradas, total] = await Promise.all([
      db.glosarioEntry.findMany({
        where: whereClause,
        skip: (page - 1) * perPage,
        take: perPage,
        orderBy: [
          { categoria: "asc" },
          { codigo: "asc" }
        ]
      }),
      db.glosarioEntry.count({ where: whereClause })
    ]);

    const result = {
      entradas: entradas.map(entrada => {
        let ejemplosParsed = [];
        let referenciasParsed = [];
        let mandosAfectadosParsed = [];

        // Parse JSON safely
        try {
          ejemplosParsed = entrada.ejemplos ? JSON.parse(entrada.ejemplos) : [];
        } catch (e) {
          console.warn('Error parsing ejemplos for entry:', entrada.id, e);
          ejemplosParsed = [];
        }

        try {
          referenciasParsed = entrada.referencias ? JSON.parse(entrada.referencias) : [];
        } catch (e) {
          console.warn('Error parsing referencias for entry:', entrada.id, e);
          referenciasParsed = [];
        }

        // Parse mandosAfectados safely
        try {
          mandosAfectadosParsed = entrada.mandosAfectados ? entrada.mandosAfectados.split(",").map(s => s.trim()).filter(s => s) : [];
        } catch (e) {
          console.warn('Error parsing mandosAfectados for entry:', entrada.id, e);
          mandosAfectadosParsed = [];
        }

        return {
          id: entrada.id,
          codigo: entrada.codigo,
          descripcion: entrada.descripcion,
          detalles: entrada.detalles,
          categoria: entrada.categoria,
          ejemplos: ejemplosParsed,
          referencias: referenciasParsed,
          mandosAfectados: mandosAfectadosParsed,
          created_at: entrada.createdAt,
          updated_at: entrada.updatedAt,
        };
      }),
      total,
      page,
      per_page: perPage,
      total_pages: Math.ceil(total / perPage)
    };

    console.log("Returning glosario data:", { 
      totalEntradas: result.entradas.length, 
      total: result.total, 
      page: result.page,
      searchUsed: !!search,
      categoriaUsed: !!categoria
    });

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error("Get glosario entries API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        message: "No se pudieron obtener las entradas de glosario"
      },
      { status: 500 }
    );
  }
}