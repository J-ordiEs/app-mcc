import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

// GET - Obtener PDF específico
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    const pdf = await db.pDFDocument.findUnique({
      where: { id },
      include: {
        mandos: {
          include: {
            mando: {
              select: {
                id: true,
                marca: true,
                modelo: true,
                añoInicio: true,
                añoFin: true,
              }
            }
          }
        }
      }
    });

    if (!pdf) {
      return NextResponse.json(
        {
          success: false,
          error: "PDF no encontrado"
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: pdf.id,
        filename: pdf.filename,
        originalName: pdf.originalName,
        fileUrl: pdf.fileUrl,
        fileSize: pdf.fileSize,
        extractedText: pdf.extractedText,
        processed: pdf.processed,
        uploadDate: pdf.uploadDate,
        createdAt: pdf.createdAt,
        updatedAt: pdf.updatedAt,
        mandos: pdf.mandos.map(relation => ({
          id: relation.mando.id,
          marca: relation.mando.marca,
          modelo: relation.mando.modelo,
          añoInicio: relation.mando.añoInicio,
          añoFin: relation.mando.añoFin,
          pageNumbers: relation.pageNumbers,
        }))
      }
    });

  } catch (error) {
    console.error("Get PDF API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor"
      },
      { status: 500 }
    );
  }
}

// PUT - Actualizar PDF (metadatos, texto extraído, relaciones con mandos)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== "ADMINISTRADOR") {
      return NextResponse.json(
        {
          success: false,
          error: "No autorizado",
          message: "Solo los administradores pueden actualizar PDFs"
        },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    // Verificar que el PDF existe
    const existingPdf = await db.pDFDocument.findUnique({
      where: { id }
    });

    if (!existingPdf) {
      return NextResponse.json(
        {
          success: false,
          error: "PDF no encontrado"
        },
        { status: 404 }
      );
    }

    const { extractedText, processed, mandoIds, pageNumbers } = body;

    // Actualizar datos del PDF
    const updateData: any = {};
    if (typeof extractedText === 'string') {
      updateData.extractedText = extractedText;
    }
    if (typeof processed === 'boolean') {
      updateData.processed = processed;
    }

    const updatedPdf = await db.pDFDocument.update({
      where: { id },
      data: updateData
    });

    // Actualizar relaciones con mandos si se proporcionan
    if (Array.isArray(mandoIds)) {
      // Eliminar relaciones existentes
      await db.mandoPdfDocument.deleteMany({
        where: { pdfDocumentId: id }
      });

      // Crear nuevas relaciones
      if (mandoIds.length > 0) {
        const relations = mandoIds.map((mandoId: string, index: number) => ({
          mandoId,
          pdfDocumentId: id,
          pageNumbers: Array.isArray(pageNumbers) ? pageNumbers[index] || null : null
        }));

        await db.mandoPdfDocument.createMany({
          data: relations
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        id: updatedPdf.id,
        filename: updatedPdf.filename,
        originalName: updatedPdf.originalName,
        fileUrl: updatedPdf.fileUrl,
        fileSize: updatedPdf.fileSize,
        extractedText: updatedPdf.extractedText,
        processed: updatedPdf.processed,
        uploadDate: updatedPdf.uploadDate,
        createdAt: updatedPdf.createdAt,
        updatedAt: updatedPdf.updatedAt,
      },
      message: "PDF actualizado exitosamente"
    });

  } catch (error) {
    console.error("Update PDF API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        message: "No se pudo actualizar el PDF"
      },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar PDF
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    // Verificar que el PDF existe
    const existingPdf = await db.pDFDocument.findUnique({
      where: { id }
    });

    if (!existingPdf) {
      return NextResponse.json(
        {
          success: false,
          error: "PDF no encontrado"
        },
        { status: 404 }
      );
    }

    // Eliminar relaciones con mandos primero (debido a foreign keys)
    await db.mandoPdfDocument.deleteMany({
      where: { pdfDocumentId: id }
    });

    // Eliminar el PDF
    await db.pDFDocument.delete({
      where: { id }
    });

    // TODO: También eliminar de Cloudinary usando deleteImage(publicId)
    // Esto se puede implementar extrayendo el public_id de la URL

    return NextResponse.json({
      success: true,
      message: "PDF eliminado exitosamente"
    });

  } catch (error) {
    console.error("Delete PDF API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor"
      },
      { status: 500 }
    );
  }
}