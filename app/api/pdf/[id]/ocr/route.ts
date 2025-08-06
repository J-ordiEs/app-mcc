import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

// POST - Procesar OCR del PDF (recibe texto extraído del frontend)
export async function POST(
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
          message: "Solo los administradores pueden procesar OCR"
        },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { extractedText, pageResults } = body;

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

    // Validar que se proporcione texto extraído
    if (typeof extractedText !== 'string') {
      return NextResponse.json(
        {
          success: false,
          error: "Texto extraído requerido",
          message: "Debe proporcionar el texto extraído del OCR"
        },
        { status: 400 }
      );
    }

    console.log(`🔍 Procesando OCR para PDF ${id}:`, {
      textLength: extractedText.length,
      hasPageResults: !!pageResults
    });

    // Actualizar el PDF con el texto extraído
    const updatedPdf = await db.pDFDocument.update({
      where: { id },
      data: {
        extractedText: extractedText.trim(),
        processed: true,
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        id: updatedPdf.id,
        extractedText: updatedPdf.extractedText,
        processed: updatedPdf.processed,
        textLength: updatedPdf.extractedText?.length || 0,
        wordCount: updatedPdf.extractedText?.split(/\s+/).length || 0,
      },
      message: "OCR procesado exitosamente"
    });

  } catch (error) {
    console.error("OCR Processing API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        message: "No se pudo procesar el OCR"
      },
      { status: 500 }
    );
  }
}

// GET - Obtener estado del procesamiento OCR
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
      select: {
        id: true,
        filename: true,
        originalName: true,
        processed: true,
        extractedText: true,
        updatedAt: true,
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
        processed: pdf.processed,
        hasExtractedText: !!pdf.extractedText,
        textLength: pdf.extractedText?.length || 0,
        wordCount: pdf.extractedText?.split(/\s+/).length || 0,
        lastProcessed: pdf.updatedAt,
      }
    });

  } catch (error) {
    console.error("Get OCR Status API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor"
      },
      { status: 500 }
    );
  }
}