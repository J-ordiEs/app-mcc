import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

// GET - Obtener todos los PDFs (para panel admin)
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
    const search = searchParams.get("q") || "";
    const processed = searchParams.get("processed");
    const mandoId = searchParams.get("mando_id");

    console.log("GET /api/pdf params:", { page, perPage, search, processed, mandoId });

    // Construir filtros de búsqueda
    const whereClause: any = {};

    if (search) {
      whereClause.OR = [
        { originalName: { contains: search, mode: "insensitive" } },
        { filename: { contains: search, mode: "insensitive" } },
        { extractedText: { contains: search, mode: "insensitive" } },
      ];
    }

    if (processed !== null && processed !== undefined) {
      whereClause.processed = processed === "true";
    }

    // Si se filtra por mando específico
    if (mandoId) {
      whereClause.mandos = {
        some: {
          mandoId: mandoId
        }
      };
    }

    // Obtener PDFs con paginación
    const [pdfs, total] = await Promise.all([
      db.pDFDocument.findMany({
        where: whereClause,
        skip: (page - 1) * perPage,
        take: perPage,
        orderBy: [
          { uploadDate: "desc" }
        ],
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
      }),
      db.pDFDocument.count({ where: whereClause })
    ]);

    const result = {
      pdfs: pdfs.map(pdf => ({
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
      })),
      total,
      page,
      per_page: perPage,
      total_pages: Math.ceil(total / perPage)
    };

    console.log("Returning PDF data:", {
      totalPdfs: result.pdfs.length,
      total: result.total,
      page: result.page,
      searchUsed: !!search,
      mandoFilterUsed: !!mandoId
    });

    return NextResponse.json({ success: true, data: result });

  } catch (error) {
    console.error("Get PDFs API Error:", error);
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 });
  }
}