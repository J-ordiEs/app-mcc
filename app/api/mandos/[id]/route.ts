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
          error: "ID de mando requerido"
        },
        { status: 400 }
      );
    }

    // Get mando by ID
    const mando = await db.mando.findUnique({
      where: { id },
      include: {
        pdfDocuments: {
          include: {
            pdfDocument: true
          }
        }
      }
    });

    if (!mando) {
      return NextResponse.json(
        {
          success: false,
          error: "Mando no encontrado"
        },
        { status: 404 }
      );
    }

    // Get related glossary entries if mando has glossary codes
    let glosarioEntries: any[] = [];
    if (mando.glosarioCodes) {
      const codes = mando.glosarioCodes.split(",").map(code => code.trim());
      glosarioEntries = await db.glosarioEntry.findMany({
        where: {
          codigo: {
            in: codes
          }
        }
      });
    }

    // Transform result to match API types
    const result = {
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
      // Additional data for detail view
      pdf_documents: mando.pdfDocuments.map(relation => ({
        id: relation.pdfDocument.id,
        filename: relation.pdfDocument.filename,
        original_name: relation.pdfDocument.originalName,
        file_url: relation.pdfDocument.fileUrl,
        page_numbers: relation.pageNumbers ? relation.pageNumbers.split(",").map(Number) : []
      })),
      glosario_entries: glosarioEntries.map(entry => ({
        id: entry.id,
        codigo: entry.codigo,
        descripcion: entry.descripcion,
        detalles: entry.detalles
      }))
    };

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error("Get mando API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        message: "No se pudo obtener la información del mando"
      },
      { status: 500 }
    );
  }
}

// PUT - Actualizar mando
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
          message: "Solo los administradores pueden actualizar mandos"
        },
        { status: 403 }
      );
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: "ID de mando requerido"
        },
        { status: 400 }
      );
    }

    // Verificar que el mando existe
    const mandoExistente = await db.mando.findUnique({
      where: { id }
    });

    if (!mandoExistente) {
      return NextResponse.json(
        {
          success: false,
          error: "Mando no encontrado"
        },
        { status: 404 }
      );
    }

    const body = await request.json();
    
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

    // Validar campos requeridos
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

    // Actualizar el mando
    const mandoActualizado = await db.mando.update({
      where: { id },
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
        id: mandoActualizado.id,
        marca: mandoActualizado.marca,
        modelo: mandoActualizado.modelo,
        año_inicio: mandoActualizado.añoInicio,
        año_fin: mandoActualizado.añoFin,
        imagen_url: mandoActualizado.imagenUrl,
        botones: mandoActualizado.botones,
        chip_transponder: mandoActualizado.chipTransponder,
        compatibilidad_kd900: mandoActualizado.compatibilidadKd900,
        compatibilidad_kd_x2: mandoActualizado.compatibilidadKdX2,
        referencia_original: mandoActualizado.referenciaOriginal,
        glosario_codes: mandoActualizado.glosarioCodes,
        created_at: mandoActualizado.createdAt,
        updated_at: mandoActualizado.updatedAt,
      },
      message: "Mando actualizado exitosamente"
    });

  } catch (error) {
    console.error("Update mando API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        message: "No se pudo actualizar el mando"
      },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar mando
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
          message: "Solo los administradores pueden eliminar mandos"
        },
        { status: 403 }
      );
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: "ID de mando requerido"
        },
        { status: 400 }
      );
    }

    // Verificar que el mando existe
    const mandoExistente = await db.mando.findUnique({
      where: { id }
    });

    if (!mandoExistente) {
      return NextResponse.json(
        {
          success: false,
          error: "Mando no encontrado"
        },
        { status: 404 }
      );
    }

    // Eliminar el mando (las relaciones se eliminan automáticamente por onDelete: Cascade)
    await db.mando.delete({
      where: { id }
    });

    return NextResponse.json({
      success: true,
      message: "Mando eliminado exitosamente"
    });

  } catch (error) {
    console.error("Delete mando API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        message: "No se pudo eliminar el mando"
      },
      { status: 500 }
    );
  }
}