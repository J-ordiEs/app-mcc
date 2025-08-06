"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { safeFetch } from "@/lib/fetch-utils";
import { Plus, Search, Eye, Download, Trash2, FileText, Shield, Loader2, Filter, Upload, BookOpen } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { PDFUpload } from "@/components/ui/pdf-upload";
import { toast } from "sonner";
import Link from "next/link";

interface PDFDocument {
  id: string;
  filename: string;
  originalName: string;
  fileUrl: string;
  fileSize: number;
  extractedText?: string;
  processed: boolean;
  uploadDate: string;
  createdAt: string;
  updatedAt: string;
  mandos: Array<{
    id: string;
    marca: string;
    modelo: string;
    añoInicio: number;
    añoFin?: number;
    pageNumbers?: string;
  }>;
}

interface PDFsResponse {
  pdfs: PDFDocument[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

const PROCESSING_FILTERS = [
  "Todos",
  "Procesados",
  "Sin procesar"
];

export default function GestionPDFs() {
  const { data: session } = useSession();
  const [pdfs, setPdfs] = useState<PDFDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("Todos");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pdfToDelete, setPdfToDelete] = useState<PDFDocument | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showUpload, setShowUpload] = useState(false);

  const perPage = 20;

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 1000);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchPDFs = async (page: number = 1, search: string = "", filter: string = "Todos") => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        per_page: perPage.toString(),
      });

      if (search) {
        params.set("q", search);
      }

      if (filter === "Procesados") {
        params.set("processed", "true");
      } else if (filter === "Sin procesar") {
        params.set("processed", "false");
      }

      const data = await safeFetch(`/api/pdf?${params}`);

      if (data.success) {
        const result: PDFsResponse = data.data;
        setPdfs(result.pdfs);
        setTotalPages(result.total_pages);
        setTotal(result.total);
        setCurrentPage(result.page);
      } else {
        toast.error("Error al cargar PDFs");
      }
    } catch (error) {
      console.error("Error fetching PDFs:", error);
      toast.error("Error al cargar PDFs");
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePDF = async (pdf: PDFDocument) => {
    setPdfToDelete(pdf);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!pdfToDelete) return;

    try {
      setIsDeleting(true);
      const data = await safeFetch(`/api/pdf/${pdfToDelete.id}`, {
        method: "DELETE",
      });

      if (data.success) {
        toast.success("PDF eliminado exitosamente");
        fetchPDFs(currentPage, debouncedSearchTerm, selectedFilter);
      } else {
        toast.error(data.message || "Error al eliminar PDF");
      }
    } catch (error) {
      console.error("Error deleting PDF:", error);
      toast.error("Error al eliminar PDF");
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
      setPdfToDelete(null);
    }
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleFilterChange = (filter: string) => {
    setSelectedFilter(filter);
    setCurrentPage(1);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatMandos = (mandos: PDFDocument['mandos']) => {
    if (mandos.length === 0) return "Sin asociar";
    return mandos.map(m => `${m.marca} ${m.modelo} (${m.añoInicio}${m.añoFin ? `-${m.añoFin}` : ''})`).join(", ");
  };

  // Fetch PDFs when debounced search term or filters change
  useEffect(() => {
    fetchPDFs(currentPage, debouncedSearchTerm, selectedFilter);
  }, [debouncedSearchTerm, selectedFilter, currentPage]);

  // Initial load
  useEffect(() => {
    fetchPDFs();
  }, []);

  // Verificar permisos
  if (!session || session.user.role !== "ADMINISTRADOR") {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <Shield className="mx-auto h-12 w-12 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-bold">Acceso Denegado</h1>
          <p className="text-muted-foreground">No tienes permisos para gestionar PDFs.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <FileText className="h-8 w-8" />
            Gestión de PDFs
          </h1>
          <p className="text-muted-foreground">
            Administrar documentos PDF y procesamiento OCR
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowUpload(!showUpload)} variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            {showUpload ? "Ocultar Upload" : "Subir PDF"}
          </Button>
          <Button asChild>
            <Link href="/admin">
              <BookOpen className="h-4 w-4 mr-2" />
              Volver al Panel
            </Link>
          </Button>
        </div>
      </div>

      {/* Upload de PDF */}
      {showUpload && (
        <Card>
          <CardHeader>
            <CardTitle>Subir Nuevo PDF</CardTitle>
            <CardDescription>
              Sube documentos PDF para procesamiento automático con OCR
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PDFUpload
              onChange={(pdfData) => {
                if (pdfData) {
                  setShowUpload(false);
                  fetchPDFs(currentPage, debouncedSearchTerm, selectedFilter);
                }
              }}
              showOCR={true}
              showPreview={true}
            />
          </CardContent>
        </Card>
      )}

      {/* Estadísticas */}
      <Card>
        <CardHeader>
          <CardTitle>Resumen</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div>
              <div className="text-2xl font-bold">{total}</div>
              <p className="text-xs text-muted-foreground">Total de PDFs</p>
            </div>
            <div>
              <div className="text-2xl font-bold">{pdfs.filter(p => p.processed).length}</div>
              <p className="text-xs text-muted-foreground">Procesados</p>
            </div>
            <div>
              <div className="text-2xl font-bold">{pdfs.filter(p => !p.processed).length}</div>
              <p className="text-xs text-muted-foreground">Sin procesar</p>
            </div>
            <div>
              <div className="text-2xl font-bold">{pdfs.filter(p => p.mandos.length > 0).length}</div>
              <p className="text-xs text-muted-foreground">Asociados a mandos</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Búsqueda y filtros */}
      <Card>
        <CardHeader>
          <CardTitle>Búsqueda y Filtros</CardTitle>
          <CardDescription>
            Buscar PDFs por nombre o contenido
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 flex-col md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar PDFs..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="w-full md:w-64">
              <Select value={selectedFilter} onValueChange={handleFilterChange}>
                <SelectTrigger className="w-full">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filtrar por estado" />
                </SelectTrigger>
                <SelectContent>
                  {PROCESSING_FILTERS.map((filter) => (
                    <SelectItem key={filter} value={filter}>
                      {filter}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de PDFs */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de PDFs</CardTitle>
          <CardDescription>
            {total} documentos PDF en total
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Cargando PDFs...</span>
            </div>
          ) : pdfs.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No hay PDFs</h3>
              <p className="text-muted-foreground">
                {searchTerm || selectedFilter !== "Todos" 
                  ? "No se encontraron PDFs con ese criterio" 
                  : "No hay PDFs subidos"}
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Documento</TableHead>
                    <TableHead>Tamaño</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Mandos asociados</TableHead>
                    <TableHead>Fecha de subida</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pdfs.map((pdf) => (
                    <TableRow key={pdf.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <FileText className="h-8 w-8 text-blue-600 flex-shrink-0" />
                          <div>
                            <p className="font-medium">{pdf.originalName}</p>
                            <p className="text-sm text-muted-foreground">{pdf.filename}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">{formatFileSize(pdf.fileSize)}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={pdf.processed ? "default" : "secondary"}>
                          {pdf.processed ? "Procesado" : "Sin procesar"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">{formatMandos(pdf.mandos)}</span>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">
                          {new Date(pdf.uploadDate).toLocaleDateString()}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.open(pdf.fileUrl, '_blank')}
                            title="Ver PDF"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.open(pdf.fileUrl, '_blank')}
                            title="Descargar PDF"
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeletePDF(pdf)}
                            title="Eliminar PDF"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Paginación */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-4">
                  <p className="text-sm text-muted-foreground">
                    Página {currentPage} de {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fetchPDFs(currentPage - 1, debouncedSearchTerm, selectedFilter)}
                      disabled={currentPage <= 1 || loading}
                    >
                      Anterior
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fetchPDFs(currentPage + 1, debouncedSearchTerm, selectedFilter)}
                      disabled={currentPage >= totalPages || loading}
                    >
                      Siguiente
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Dialog de confirmación para eliminar */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar PDF</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de que quieres eliminar el PDF{" "}
              <span className="font-semibold">{pdfToDelete?.originalName}</span>?
              Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Eliminando...
                </>
              ) : (
                "Eliminar"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}