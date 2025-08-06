import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: "ID de entrada de glosario requerido"
        },
        { status: 400 }
      );
    }

    // Obtener entrada por ID
    const entrada = await db.glosarioEntry.findUnique({
      where: { id }
    });

    if (!entrada) {
      return NextResponse.json(
        {
          success: false,
          error: "Entrada de glosario no encontrada"
        },
        { status: 404 }
      );
    }

    // Obtener mandos relacionados si existen
    let mandosRelacionados: any[] = [];
    if (entrada.mandosAfectados) {
      const mandoIds = entrada.mandosAfectados.split(",").map(id => id.trim());
      mandosRelacionados = await db.mando.findMany({
        where: {
          id: {
            in: mandoIds
          }
        },
        select: {
          id: true,
          marca: true,
          modelo: true,
          añoInicio: true,
          añoFin: true
        }
      });
    }

    // Parse JSON data safely
    let ejemplosParsed = [];
    let referenciasParsed = [];
    let mandosAfectadosParsed = [];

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

    try {
      mandosAfectadosParsed = entrada.mandosAfectados ? entrada.mandosAfectados.split(",").map(s => s.trim()).filter(s => s) : [];
    } catch (e) {
      console.warn('Error parsing mandosAfectados for entry:', entrada.id, e);
      mandosAfectadosParsed = [];
    }

    // Transformar resultado
    const result = {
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
      // Datos adicionales para vista de detalle
      mandos_relacionados: mandosRelacionados.map(mando => ({
        id: mando.id,
        marca: mando.marca,
        modelo: mando.modelo,
        año_inicio: mando.añoInicio,
        año_fin: mando.añoFin
      }))
    };

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error("Get glosario entry API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        message: "No se pudo obtener la entrada de glosario"
      },
      { status: 500 }
    );
  }
}

// PUT - Actualizar entrada de glosario
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    // Verificar autenticación y permisos
    if (!session || session.user.role !== "ADMINISTRADOR") {
      return NextResponse.json(
        {
          success: false,
          error: "No autorizado",
          message: "Solo los administradores pueden actualizar entradas de glosario"
        },
        { status: 403 }
      );
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: "ID de entrada de glosario requerido"
        },
        { status: 400 }
      );
    }

    // Verificar que la entrada existe
    const entradaExistente = await db.glosarioEntry.findUnique({
      where: { id }
    });

    if (!entradaExistente) {
      return NextResponse.json(
        {
          success: false,
          error: "Entrada de glosario no encontrada"
        },
        { status: 404 }
      );
    }

    const body = await request.json();
    
    const { 
      codigo, 
      descripcion, 
      detalles,
      categoria,
      ejemplos,
      referencias,
      mandosAfectados
    } = body;

    // Validar campos requeridos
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

    // Verificar que el código no exista ya (excepto para la entrada actual)
    if (codigo.trim() !== entradaExistente.codigo) {
      const codigoDuplicado = await db.glosarioEntry.findUnique({
        where: { codigo: codigo.trim() }
      });

      if (codigoDuplicado) {
        return NextResponse.json(
          {
            success: false,
            error: "Código duplicado",
            message: "Ya existe una entrada con este código"
          },
          { status: 400 }
        );
      }
    }

    // Actualizar la entrada de glosario
    const entradaActualizada = await db.glosarioEntry.update({
      where: { id },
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
    let ejemplosResult = [];
    let referenciasResult = [];
    let mandosAfectadosResult = [];

    try {
      ejemplosResult = entradaActualizada.ejemplos ? JSON.parse(entradaActualizada.ejemplos) : [];
    } catch (e) {
      ejemplosResult = [];
    }

    try {
      referenciasResult = entradaActualizada.referencias ? JSON.parse(entradaActualizada.referencias) : [];
    } catch (e) {
      referenciasResult = [];
    }

    try {
      mandosAfectadosResult = entradaActualizada.mandosAfectados ? entradaActualizada.mandosAfectados.split(",").map(s => s.trim()).filter(s => s) : [];
    } catch (e) {
      mandosAfectadosResult = [];
    }

    return NextResponse.json({
      success: true,
      data: {
        id: entradaActualizada.id,
        codigo: entradaActualizada.codigo,
        descripcion: entradaActualizada.descripcion,
        detalles: entradaActualizada.detalles,
        categoria: entradaActualizada.categoria,
        ejemplos: ejemplosResult,
        referencias: referenciasResult,
        mandosAfectados: mandosAfectadosResult,
        created_at: entradaActualizada.createdAt,
        updated_at: entradaActualizada.updatedAt,
      },
      message: "Entrada de glosario actualizada exitosamente"
    });

  } catch (error) {
    console.error("Update glosario entry API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        message: "No se pudo actualizar la entrada de glosario"
      },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar entrada de glosario
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    // Verificar autenticación y permisos
    if (!session || session.user.role !== "ADMINISTRADOR") {
      return NextResponse.json(
        {
          success: false,
          error: "No autorizado",
          message: "Solo los administradores pueden eliminar entradas de glosario"
        },
        { status: 403 }
      );
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: "ID de entrada de glosario requerido"
        },
        { status: 400 }
      );
    }

    // Verificar que la entrada existe
    const entradaExistente = await db.glosarioEntry.findUnique({
      where: { id }
    });

    if (!entradaExistente) {
      return NextResponse.json(
        {
          success: false,
          error: "Entrada de glosario no encontrada"
        },
        { status: 404 }
      );
    }

    // Eliminar la entrada de glosario
    await db.glosarioEntry.delete({
      where: { id }
    });

    return NextResponse.json({
      success: true,
      message: "Entrada de glosario eliminada exitosamente"
    });

  } catch (error) {
    console.error("Delete glosario entry API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        message: "No se pudo eliminar la entrada de glosario"
      },
      { status: 500 }
    );
  }
}