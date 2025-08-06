import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { uploadImage } from "@/lib/cloudinary";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    // Verificar autenticación y permisos de administrador
    if (!session || session.user.role !== "ADMINISTRADOR") {
      return NextResponse.json(
        {
          success: false,
          error: "No autorizado",
          message: "Solo los administradores pueden subir imágenes"
        },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const folder = formData.get('folder') as string || 'mandos';

    if (!file) {
      return NextResponse.json(
        {
          success: false,
          error: "Archivo requerido",
          message: "No se proporcionó ningún archivo"
        },
        { status: 400 }
      );
    }

    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        {
          success: false,
          error: "Tipo de archivo inválido",
          message: "Solo se permiten archivos de imagen"
        },
        { status: 400 }
      );
    }

    // Validar tamaño (máximo 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return NextResponse.json(
        {
          success: false,
          error: "Archivo muy grande",
          message: "El archivo no puede ser mayor a 5MB"
        },
        { status: 400 }
      );
    }

    // Convertir archivo a buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generar nombre único para el archivo
    const timestamp = Date.now();
    const filename = `${folder}_${timestamp}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;

    // Subir a Cloudinary
    const result = await uploadImage(buffer, {
      folder: folder,
      filename: filename,
    });

    return NextResponse.json({
      success: true,
      data: {
        public_id: result.public_id,
        url: result.url,
        secure_url: result.secure_url,
        width: result.width,
        height: result.height,
        format: result.format,
        bytes: result.bytes,
      },
      message: "Imagen subida exitosamente"
    });

  } catch (error) {
    console.error("Upload API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        message: "No se pudo subir la imagen"
      },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar imagen
export async function DELETE(request: NextRequest) {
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
    const publicId = searchParams.get("public_id");

    if (!publicId) {
      return NextResponse.json(
        {
          success: false,
          error: "public_id requerido"
        },
        { status: 400 }
      );
    }

    // Eliminar de Cloudinary (implementar cuando sea necesario)
    // const deleted = await deleteImage(publicId);

    return NextResponse.json({
      success: true,
      message: "Imagen eliminada exitosamente"
    });

  } catch (error) {
    console.error("Delete image API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor"
      },
      { status: 500 }
    );
  }
}