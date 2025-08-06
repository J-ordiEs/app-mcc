import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// POST - Crear nuevo mando
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Verificar autenticación y permisos de administrador
    if (!session || session.user.role !== "ADMINISTRADOR") {
      return NextResponse.json(
        {
          success: false,
          error: "No autorizado",
          message: "Solo los administradores pueden crear mandos"
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    
    // Validar campos requeridos
    const { 
      marca, 
      modelo, 
      añoInicio, 
      añoFin,
      botones,
      chipTransponder,
      compatibilidadKd900,
      compatibilidadKdX2,
      referenciaOriginal,
      imagenUrl,
      glosarioCodes
    } = body;

    if (!marca || !modelo || !añoInicio || !botones) {
      return NextResponse.json(
        {
          success: false,
          error: "Campos requeridos",
          message: "Marca, modelo, año de inicio y número de botones son requeridos"
        },
        { status: 400 }
      );
    }

    // Crear el mando
    const nuevoMando = await db.mando.create({
      data: {
        marca,
        modelo,
        añoInicio: parseInt(añoInicio),
        añoFin: añoFin ? parseInt(añoFin) : null,
        botones: parseInt(botones),
        chipTransponder: chipTransponder || null,
        compatibilidadKd900: Boolean(compatibilidadKd900),
        compatibilidadKdX2: Boolean(compatibilidadKdX2),
        referenciaOriginal: referenciaOriginal || null,
        imagenUrl: imagenUrl || null,
        glosarioCodes: glosarioCodes || null,
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        id: nuevoMando.id,
        marca: nuevoMando.marca,
        modelo: nuevoMando.modelo,
        año_inicio: nuevoMando.añoInicio,
        año_fin: nuevoMando.añoFin,
        imagen_url: nuevoMando.imagenUrl,
        botones: nuevoMando.botones,
        chip_transponder: nuevoMando.chipTransponder,
        compatibilidad_kd900: nuevoMando.compatibilidadKd900,
        compatibilidad_kd_x2: nuevoMando.compatibilidadKdX2,
        referencia_original: nuevoMando.referenciaOriginal,
        glosario_codes: nuevoMando.glosarioCodes,
        created_at: nuevoMando.createdAt,
        updated_at: nuevoMando.updatedAt,
      },
      message: "Mando creado exitosamente"
    });

  } catch (error) {
    console.error("Create mando API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        message: "No se pudo crear el mando"
      },
      { status: 500 }
    );
  }
}

// GET - Obtener todos los mandos (para panel admin)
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

    const [mandos, total] = await Promise.all([
      db.mando.findMany({
        skip: (page - 1) * perPage,
        take: perPage,
        orderBy: [
          { marca: "asc" },
          { modelo: "asc" },
          { añoInicio: "desc" }
        ]
      }),
      db.mando.count()
    ]);

    const result = {
      mandos: mandos.map(mando => ({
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
    console.error("Get mandos API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor"
      },
      { status: 500 }
    );
  }
}