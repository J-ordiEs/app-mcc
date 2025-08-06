"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { safeFetch } from "@/lib/fetch-utils";
import { Plus, Search, Edit, Trash2, Car, Shield, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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

interface Mando {
  id: string;
  marca: string;
  modelo: string;
  año_inicio: number;
  año_fin?: number;
  imagen_url?: string;
  botones: number;
  chip_transponder?: string;
  compatibilidad_kd900: boolean;
  compatibilidad_kd_x2: boolean;
  referencia_original?: string;
  glosario_codes?: string;
  created_at: string;
  updated_at: string;
}

interface MandosResponse {
  mandos: Mando[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export default function GestionMandos() {
  const { data: session } = useSession();
  const [mandos, setMandos] = useState<Mando[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [mandoToDelete, setMandoToDelete] = useState<Mando | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const perPage = 20;

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 1000); // 1000ms de delay para permitir escribir

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchMandos = async (page: number = 1, search: string = "") => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        per_page: perPage.toString(),
      });

      if (search) {
        params.set("q", search);
      }

      const data = await safeFetch(`/api/mandos?${params}`);

      if (data.success) {
        const result: MandosResponse = data.data;
        setMandos(result.mandos);
        setTotalPages(result.total_pages);
        setTotal(result.total);
        setCurrentPage(result.page);
      } else {
        toast.error("Error al cargar mandos");
      }
    } catch (error) {
      console.error("Error fetching mandos:", error);
      toast.error("Error al cargar mandos");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMando = async (mando: Mando) => {
    setMandoToDelete(mando);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!mandoToDelete) return;

    try {
      setIsDeleting(true);
      const data = await safeFetch(`/api/mandos/${mandoToDelete.id}`, {
        method: "DELETE",
      });

      if (data.success) {
        toast.success("Mando eliminado exitosamente");
        fetchMandos(currentPage, debouncedSearchTerm);
      } else {
        toast.error(data.message || "Error al eliminar mando");
      }
    } catch (error) {
      console.error("Error deleting mando:", error);
      toast.error("Error al eliminar mando");
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
      setMandoToDelete(null);
    }
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const formatYearRange = (añoInicio: number, añoFin?: number) => {
    if (añoFin && añoFin !== añoInicio) {
      return `${añoInicio}-${añoFin}`;
    }
    return añoInicio.toString();
  };

  // Fetch mandos when debounced search term changes
  useEffect(() => {
    fetchMandos(currentPage, debouncedSearchTerm);
  }, [debouncedSearchTerm, currentPage]);

  // Initial load
  useEffect(() => {
    fetchMandos();
  }, []);

  // Verificar permisos
  if (!session || session.user.role !== "ADMINISTRADOR") {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <Shield className="mx-auto h-12 w-12 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-bold">Acceso Denegado</h1>
          <p className="text-muted-foreground">No tienes permisos para gestionar mandos.</p>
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
            <Car className="h-8 w-8" />
            Gestión de Mandos
          </h1>
          <p className="text-muted-foreground">
            Administrar la base de datos de mandos de coche
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/mandos/nuevo">
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Mando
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
              <p className="text-xs text-muted-foreground">Total de mandos</p>
            </div>
            <div>
              <div className="text-2xl font-bold">{totalPages}</div>
              <p className="text-xs text-muted-foreground">Páginas totales</p>
            </div>
            <div>
              <div className="text-2xl font-bold">{mandos.length}</div>
              <p className="text-xs text-muted-foreground">Mandos en esta página</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Búsqueda */}
      <Card>
        <CardHeader>
          <CardTitle>Búsqueda</CardTitle>
          <CardDescription>
            Buscar mandos por marca, modelo o referencia
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar mandos..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de mandos */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Mandos</CardTitle>
          <CardDescription>
            {total} mandos registrados en total
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Cargando mandos...</span>
            </div>
          ) : mandos.length === 0 ? (
            <div className="text-center py-8">
              <Car className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No hay mandos</h3>
              <p className="text-muted-foreground">
                {searchTerm ? "No se encontraron mandos con ese criterio" : "Comienza agregando tu primer mando"}
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Marca</TableHead>
                    <TableHead>Modelo</TableHead>
                    <TableHead>Años</TableHead>
                    <TableHead>Botones</TableHead>
                    <TableHead>Compatibilidad</TableHead>
                    <TableHead>Chip</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mandos.map((mando) => (
                    <TableRow key={mando.id}>
                      <TableCell className="font-medium">{mando.marca}</TableCell>
                      <TableCell>{mando.modelo}</TableCell>
                      <TableCell>{formatYearRange(mando.año_inicio, mando.año_fin)}</TableCell>
                      <TableCell>{mando.botones}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {mando.compatibilidad_kd900 && (
                            <Badge variant="secondary" className="text-xs">KD900</Badge>
                          )}
                          {mando.compatibilidad_kd_x2 && (
                            <Badge variant="secondary" className="text-xs">KD-X2</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-muted-foreground">
                          {mando.chip_transponder || "-"}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                          >
                            <Link href={`/admin/mandos/${mando.id}/editar`}>
                              <Edit className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteMando(mando)}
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
                      onClick={() => fetchMandos(currentPage - 1, searchTerm)}
                      disabled={currentPage <= 1 || loading}
                    >
                      Anterior
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fetchMandos(currentPage + 1, searchTerm)}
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
            <AlertDialogTitle>¿Eliminar mando?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de que quieres eliminar el mando{" "}
              <span className="font-semibold">
                {mandoToDelete?.marca} {mandoToDelete?.modelo}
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