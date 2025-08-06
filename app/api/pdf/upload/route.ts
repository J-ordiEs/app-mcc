import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { uploadImage } from "@/lib/cloudinary"; // Reutilizamos la función de Cloudinary
import { validatePDFFile, generatePDFFilename, extractPDFMetadata } from "@/lib/pdf-utils";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Verificar autenticación y permisos de administrador
    if (!session || session.user.role !== "ADMINISTRADOR") {
      return NextResponse.json(
        {
          success: false,
          error: "No autorizado",
          message: "Solo los administradores pueden subir PDFs"
        },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const mandoId = formData.get('mandoId') as string | null;
    const title = formData.get('title') as string || file?.name || 'Documento PDF';
    const description = formData.get('description') as string || '';

    if (!file) {
      return NextResponse.json(
        {
          success: false,
          error: "Archivo requerido",
          message: "No se proporcionó ningún archivo PDF"
        },
        { status: 400 }
      );
    }

    // Validar archivo PDF
    const validation = validatePDFFile(file);
    if (!validation.isValid) {
      return NextResponse.json(
        {
          success: false,
          error: "Archivo inválido",
          message: validation.error
        },
        { status: 400 }
      );
    }

    // Verificar que el mando existe si se proporciona
    if (mandoId) {
      const mando = await db.mando.findUnique({
        where: { id: mandoId }
      });

      if (!mando) {
        return NextResponse.json(
          {
            success: false,
            error: "Mando no encontrado",
            message: "El mando especificado no existe"
          },
          { status: 404 }
        );
      }
    }

    // Extraer metadatos
    const metadata = extractPDFMetadata(file);
    
    // Convertir archivo a buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generar nombre único
    const filename = generatePDFFilename(metadata.originalName);

    console.log('📄 Uploading PDF:', {
      filename,
      size: metadata.size,
      originalName: metadata.originalName
    });

    // Subir a Cloudinary (usando la función existente pero para PDFs)
    const uploadResult = await uploadImage(buffer, {
      folder: 'pdfs',
      filename: filename.replace('.pdf', ''), // Cloudinary agrega la extensión
      transformation: [] // Sin transformaciones para PDFs
    });

    // Guardar en base de datos
    const pdfDocument = await db.pDFDocument.create({
      data: {
        filename: filename,
        originalName: metadata.originalName,
        fileUrl: uploadResult.secure_url,
        fileSize: metadata.size,
        extractedText: null, // Se procesará después
        processed: false,
      }
    });

    // Si se especifica un mando, crear la relación
    if (mandoId) {
      await db.mandoPdfDocument.create({
        data: {
          mandoId: mandoId,
          pdfDocumentId: pdfDocument.id,
        }
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        id: pdfDocument.id,
        filename: pdfDocument.filename,
        originalName: pdfDocument.originalName,
        fileUrl: pdfDocument.fileUrl,
        fileSize: pdfDocument.fileSize,
        uploadDate: pdfDocument.uploadDate,
        processed: pdfDocument.processed,
        cloudinary: {
          public_id: uploadResult.public_id,
          url: uploadResult.url,
          secure_url: uploadResult.secure_url,
        }
      },
      message: "PDF subido exitosamente"
    });

  } catch (error) {
    console.error("PDF Upload API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        message: "No se pudo subir el PDF"
      },
      { status: 500 }
    );
  }
}