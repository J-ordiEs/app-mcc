"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { safeFetch } from "@/lib/fetch-utils";
import { Plus, Search, Edit, Trash2, BookOpen, Shield, Loader2, Filter } from "lucide-react";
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
import { toast } from "sonner";
import Link from "next/link";

interface GlosarioEntry {
  id: string;
  codigo: string;
  descripcion: string;
  detalles?: string;
  categoria: string;
  ejemplos: string[];
  referencias: string[];
  mandosAfectados: string[];
  created_at: string;
  updated_at: string;
}

interface GlosarioResponse {
  entradas: GlosarioEntry[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

const CATEGORIAS = [
  "Todos",
  "Codigos de Programacion", 
  "Chips y Transponders",
  "Herramientas",
  "Sistemas",
  "Procedimientos",
  "Referencias"
];

const getCategoryColor = (categoria: string) => {
  const colors: Record<string, string> = {
    "Codigos de Programacion": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    "Chips y Transponders": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    "Herramientas": "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
    "Sistemas": "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
    "Procedimientos": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    "Referencias": "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
  };
  return colors[categoria] || colors["Referencias"];
};

export default function GestionGlosario() {
  const { data: session } = useSession();
  const [entradas, setEntradas] = useState<GlosarioEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [selectedCategoria, setSelectedCategoria] = useState("Todos");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [entradaToDelete, setEntradaToDelete] = useState<GlosarioEntry | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const perPage = 20;

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 1000); // 1000ms de delay para permitir escribir

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchEntradas = async (page: number = 1, search: string = "", categoria: string = "Todos") => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        per_page: perPage.toString(),
      });

      if (search) {
        params.set("q", search);
      }

      if (categoria !== "Todos") {
        params.set("categoria", categoria);
      }

      const data = await safeFetch(`/api/glosario?${params}`);

      if (data.success) {
        const result: GlosarioResponse = data.data;
        setEntradas(result.entradas);
        setTotalPages(result.total_pages);
        setTotal(result.total);
        setCurrentPage(result.page);
      } else {
        toast.error("Error al cargar entradas de glosario");
      }
    } catch (error) {
      console.error("Error fetching glosario:", error);
      toast.error("Error al cargar entradas de glosario");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEntrada = async (entrada: GlosarioEntry) => {
    setEntradaToDelete(entrada);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!entradaToDelete) return;

    try {
      setIsDeleting(true);
      const data = await safeFetch(`/api/glosario/${entradaToDelete.id}`, {
        method: "DELETE",
      });

      if (data.success) {
        toast.success("Entrada de glosario eliminada exitosamente");
        fetchEntradas(currentPage, debouncedSearchTerm, selectedCategoria);
      } else {
        toast.error(data.message || "Error al eliminar entrada de glosario");
      }
    } catch (error) {
      console.error("Error deleting glosario entry:", error);
      toast.error("Error al eliminar entrada de glosario");
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
      setEntradaToDelete(null);
    }
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (categoria: string) => {
    setSelectedCategoria(categoria);
    setCurrentPage(1);
  };

  // Fetch entradas when debounced search term or filters change
  useEffect(() => {
    fetchEntradas(currentPage, debouncedSearchTerm, selectedCategoria);
  }, [debouncedSearchTerm, selectedCategoria, currentPage]);

  // Initial load
  useEffect(() => {
    fetchEntradas();
  }, []);

  // Verificar permisos
  if (!session || session.user.role !== "ADMINISTRADOR") {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <Shield className="mx-auto h-12 w-12 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-bold">Acceso Denegado</h1>
          <p className="text-muted-foreground">No tienes permisos para gestionar el glosario.</p>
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
            <BookOpen className="h-8 w-8" />
            Gestión de Glosario
          </h1>
          <p className="text-muted-foreground">
            Administrar el glosario técnico de la aplicación
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/glosario/nuevo">
            <Plus className="h-4 w-4 mr-2" />
            Nueva Entrada
          </Link>
        </Button>
      </div>

      {/* Estadísticas */}
      <Card>
        <CardHeader>
          <CardTitle>Resumen</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <div className="text-2xl font-bold">{total}</div>
              <p className="text-xs text-muted-foreground">Total de entradas</p>
            </div>
            <div>
              <div className="text-2xl font-bold">{totalPages}</div>
              <p className="text-xs text-muted-foreground">Páginas totales</p>
            </div>
            <div>
              <div className="text-2xl font-bold">{entradas.length}</div>
              <p className="text-xs text-muted-foreground">Entradas en esta página</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Búsqueda y filtros */}
      <Card>
        <CardHeader>
          <CardTitle>Búsqueda y Filtros</CardTitle>
          <CardDescription>
            Buscar por código, descripción o detalles
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 flex-col md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar en glosario..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="w-full md:w-64">
              <Select value={selectedCategoria} onValueChange={handleCategoryChange}>
                <SelectTrigger className="w-full">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filtrar por categoría" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIAS.map((categoria) => (
                    <SelectItem key={categoria} value={categoria}>
                      {categoria}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de entradas */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Entradas</CardTitle>
          <CardDescription>
            {total} entradas registradas en total
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Cargando entradas...</span>
            </div>
          ) : entradas.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No hay entradas</h3>
              <p className="text-muted-foreground">
                {searchTerm || selectedCategoria !== "Todos" 
                  ? "No se encontraron entradas con ese criterio" 
                  : "Comienza agregando tu primera entrada de glosario"}
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Código</TableHead>
                    <TableHead>Descripción</TableHead>
                    <TableHead>Categoría</TableHead>
                    <TableHead>Ejemplos</TableHead>
                    <TableHead>Mandos Afectados</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entradas.map((entrada) => (
                    <TableRow key={entrada.id}>
                      <TableCell className="font-medium font-mono">
                        {entrada.codigo}
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <div className="truncate" title={entrada.descripcion}>
                          {entrada.descripcion}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getCategoryColor(entrada.categoria)}>
                          {entrada.categoria}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-muted-foreground">
                          {entrada.ejemplos.length} ejemplo{entrada.ejemplos.length !== 1 ? 's' : ''}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-muted-foreground">
                          {entrada.mandosAfectados.length} mando{entrada.mandosAfectados.length !== 1 ? 's' : ''}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                          >
                            <Link href={`/admin/glosario/${entrada.id}/editar`}>
                              <Edit className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteEntrada(entrada)}
                            className="text-destructive hover:text-destructive"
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
                      onClick={() => fetchEntradas(currentPage - 1, debouncedSearchTerm, selectedCategoria)}
                      disabled={currentPage <= 1 || loading}
                    >
                      Anterior
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fetchEntradas(currentPage + 1, debouncedSearchTerm, selectedCategoria)}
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
            <AlertDialogTitle>¿Eliminar entrada de glosario?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de que quieres eliminar la entrada{" "}
              <span className="font-semibold font-mono">
                {entradaToDelete?.codigo}
              </span>
              ? Esta acción no se puede deshacer.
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