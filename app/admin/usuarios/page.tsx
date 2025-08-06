"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { safeFetch } from "@/lib/fetch-utils";
import { Search, Users, Shield, User, Crown, Loader2, Filter, UserCheck, UserX } from "lucide-react";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { ActivityHistory } from "@/components/admin/activity-history";

interface User {
  id: string;
  name: string;
  email: string;
  role: "TECNICO" | "ADMINISTRADOR";
  is_active: boolean;
  last_login?: string;
  created_at: string;
  updated_at: string;
}

interface UsersResponse {
  users: User[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

const ROLES = [
  "TODOS",
  "TECNICO",
  "ADMINISTRADOR"
];

const getRoleBadge = (role: string) => {
  if (role === "ADMINISTRADOR") {
    return <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"><Crown className="h-3 w-3 mr-1" />Admin</Badge>;
  }
  return <Badge variant="secondary"><User className="h-3 w-3 mr-1" />Técnico</Badge>;
};

const getStatusBadge = (isActive: boolean) => {
  if (isActive) {
    return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"><UserCheck className="h-3 w-3 mr-1" />Activo</Badge>;
  }
  return <Badge variant="destructive"><UserX className="h-3 w-3 mr-1" />Inactivo</Badge>;
};

export default function GestionUsuarios() {
  const { data: session } = useSession();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState("TODOS");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    user: User | null;
    action: 'changeRole' | 'toggleStatus' | null;
    newRole?: string;
  }>({ open: false, user: null, action: null });
  const [isUpdating, setIsUpdating] = useState(false);

  const perPage = 20;

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 1000); // 1000ms de delay para permitir escribir

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchUsers = async (page: number = 1, search: string = "", role: string = "TODOS") => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        per_page: perPage.toString(),
      });

      if (search) {
        params.set("q", search);
      }

      if (role !== "TODOS") {
        params.set("role", role);
      }

      const data = await safeFetch(`/api/users?${params}`);

      if (data.success) {
        const result: UsersResponse = data.data;
        setUsers(result.users);
        setTotalPages(result.total_pages);
        setTotal(result.total);
        setCurrentPage(result.page);
      } else {
        toast.error("Error al cargar usuarios");
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Error al cargar usuarios");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = async () => {
    if (!actionDialog.user) return;

    try {
      setIsUpdating(true);
      const updateData: any = {};

      if (actionDialog.action === 'changeRole' && actionDialog.newRole) {
        updateData.role = actionDialog.newRole;
      } else if (actionDialog.action === 'toggleStatus') {
        updateData.isActive = !actionDialog.user.is_active;
      }

      const data = await safeFetch(`/api/users/${actionDialog.user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
      });

      if (data.success) {
        toast.success("Usuario actualizado exitosamente");
        fetchUsers(currentPage, debouncedSearchTerm, selectedRole);
      } else {
        toast.error(data.message || "Error al actualizar usuario");
      }
    } catch (error) {
      console.error("Error updating user:", error);
      toast.error("Error al actualizar usuario");
    } finally {
      setIsUpdating(false);
      setActionDialog({ open: false, user: null, action: null });
    }
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleRoleChange = (role: string) => {
    setSelectedRole(role);
    setCurrentPage(1);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("es-ES", {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Fetch users when debounced search term or filters change
  useEffect(() => {
    fetchUsers(currentPage, debouncedSearchTerm, selectedRole);
  }, [debouncedSearchTerm, selectedRole, currentPage]);

  // Initial load
  useEffect(() => {
    fetchUsers();
  }, []);

  // Verificar permisos
  if (!session || session.user.role !== "ADMINISTRADOR") {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <Shield className="mx-auto h-12 w-12 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-bold">Acceso Denegado</h1>
          <p className="text-muted-foreground">No tienes permisos para gestionar usuarios.</p>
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
            <Users className="h-8 w-8" />
            Gestión de Usuarios
          </h1>
          <p className="text-muted-foreground">
            Administrar usuarios y permisos del sistema
          </p>
        </div>
      </div>

      {/* Estadísticas */}
      <Card>
        <CardHeader>
          <CardTitle>Resumen</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div>
              <div className="text-2xl font-bold">{total}</div>
              <p className="text-xs text-muted-foreground">Total de usuarios</p>
            </div>
            <div>
              <div className="text-2xl font-bold">{users.filter(u => u.role === "ADMINISTRADOR").length}</div>
              <p className="text-xs text-muted-foreground">Administradores</p>
            </div>
            <div>
              <div className="text-2xl font-bold">{users.filter(u => u.role === "TECNICO").length}</div>
              <p className="text-xs text-muted-foreground">Técnicos</p>
            </div>
            <div>
              <div className="text-2xl font-bold">{users.filter(u => u.is_active).length}</div>
              <p className="text-xs text-muted-foreground">Usuarios activos</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Búsqueda y filtros */}
      <Card>
        <CardHeader>
          <CardTitle>Búsqueda y Filtros</CardTitle>
          <CardDescription>
            Buscar usuarios por nombre o email
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 flex-col md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar usuarios..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="w-full md:w-64">
              <Select value={selectedRole} onValueChange={handleRoleChange}>
                <SelectTrigger className="w-full">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filtrar por rol" />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((role) => (
                    <SelectItem key={role} value={role}>
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de usuarios */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Usuarios</CardTitle>
          <CardDescription>
            {total} usuarios registrados en total
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Cargando usuarios...</span>
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-8">
              <Users className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No hay usuarios</h3>
              <p className="text-muted-foreground">
                {searchTerm || selectedRole !== "TODOS" 
                  ? "No se encontraron usuarios con ese criterio" 
                  : "No hay usuarios registrados"}
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Usuario</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Último acceso</TableHead>
                    <TableHead>Registro</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        {user.name || "Sin nombre"}
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{getRoleBadge(user.role)}</TableCell>
                      <TableCell>{getStatusBadge(user.is_active)}</TableCell>
                      <TableCell>
                        <span className="text-xs text-muted-foreground">
                          {user.last_login ? formatDate(user.last_login) : "Nunca"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(user.created_at)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {user.id !== session.user.id && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" size="sm">
                                Acciones
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Gestionar usuario</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => setActionDialog({
                                  open: true,
                                  user,
                                  action: 'changeRole',
                                  newRole: user.role === "TECNICO" ? "ADMINISTRADOR" : "TECNICO"
                                })}
                              >
                                {user.role === "TECNICO" ? "Hacer Admin" : "Hacer Técnico"}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => setActionDialog({
                                  open: true,
                                  user,
                                  action: 'toggleStatus'
                                })}
                              >
                                {user.is_active ? "Desactivar" : "Activar"}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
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
                      onClick={() => fetchUsers(currentPage - 1, searchTerm, selectedRole)}
                      disabled={currentPage <= 1 || loading}
                    >
                      Anterior
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fetchUsers(currentPage + 1, searchTerm, selectedRole)}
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

      {/* Historial de Actividad del Sistema */}
      <ActivityHistory 
        showUserInfo={true}
        maxHeight="500px"
      />

      {/* Dialog de confirmación */}
      <AlertDialog open={actionDialog.open} onOpenChange={(open) => 
        setActionDialog({ ...actionDialog, open })
      }>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {actionDialog.action === 'changeRole' ? 'Cambiar rol de usuario' : 'Cambiar estado de usuario'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {actionDialog.action === 'changeRole' ? (
                <>
                  ¿Estás seguro de que quieres cambiar el rol de{" "}
                  <span className="font-semibold">{actionDialog.user?.email}</span> a{" "}
                  <span className="font-semibold">{actionDialog.newRole}</span>?
                </>
              ) : (
                <>
                  ¿Estás seguro de que quieres{" "}
                  {actionDialog.user?.is_active ? "desactivar" : "activar"} a{" "}
                  <span className="font-semibold">{actionDialog.user?.email}</span>?
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isUpdating}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleUpdateUser}
              disabled={isUpdating}
            >
              {isUpdating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Actualizando...
                </>
              ) : (
                "Confirmar"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}