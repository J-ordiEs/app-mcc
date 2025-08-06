"use client";

import { useEffect, useState } from "react";
import { ActivityAction } from "@prisma/client";
import { safeFetch } from "@/lib/fetch-utils";
import { ACTION_MESSAGES } from "@/lib/activity-logger";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Activity, 
  Loader2, 
  Filter, 
  Clock,
  User,
  Settings,
  Eye,
  Plus,
  Pencil,
  Trash2,
  Upload,
  LogIn,
  LogOut
} from "lucide-react";

interface ActivityLog {
  id: string;
  action: ActivityAction;
  entity?: string;
  entityId?: string;
  details?: string;
  ipAddress?: string;
  createdAt: string;
  user: {
    name: string;
    email: string;
  };
}

interface ActivityHistoryResponse {
  activities: ActivityLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface ActivityHistoryProps {
  userId?: string; // Si no se proporciona, muestra actividad del sistema
  showUserInfo?: boolean; // Si mostrar información del usuario en cada entrada
  maxHeight?: string; // Altura máxima del contenedor
}

const ACTION_ICONS: Record<ActivityAction, React.ComponentType<{ className?: string }>> = {
  LOGIN: LogIn,
  LOGOUT: LogOut,
  CREATE_MANDO: Plus,
  UPDATE_MANDO: Pencil,
  DELETE_MANDO: Trash2,
  CREATE_GLOSARIO: Plus,
  UPDATE_GLOSARIO: Pencil,
  DELETE_GLOSARIO: Trash2,
  UPLOAD_PDF: Upload,
  DELETE_PDF: Trash2,
  UPDATE_USER_ROLE: Settings,
  TOGGLE_USER_STATUS: Settings,
  SEARCH_MANDOS: Eye,
  VIEW_MANDO_DETAIL: Eye
};

const ACTION_COLORS: Record<ActivityAction, string> = {
  LOGIN: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  LOGOUT: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
  CREATE_MANDO: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  UPDATE_MANDO: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  DELETE_MANDO: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  CREATE_GLOSARIO: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  UPDATE_GLOSARIO: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  DELETE_GLOSARIO: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  UPLOAD_PDF: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  DELETE_PDF: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  UPDATE_USER_ROLE: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  TOGGLE_USER_STATUS: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  SEARCH_MANDOS: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
  VIEW_MANDO_DETAIL: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
};

export function ActivityHistory({ 
  userId, 
  showUserInfo = true, 
  maxHeight = "600px" 
}: ActivityHistoryProps) {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedAction, setSelectedAction] = useState<string>("ALL");

  const limit = 20;

  const fetchActivities = async (page: number = 1, action?: string) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      if (action && action !== "ALL") {
        params.set("actions", action);
      }

      const endpoint = userId 
        ? `/api/users/${userId}/activity?${params}`
        : `/api/activity?${params}`;

      const data = await safeFetch(endpoint);

      if (data.success) {
        const result: ActivityHistoryResponse = data.data;
        setActivities(result.activities);
        setTotal(result.total);
        setCurrentPage(result.page);
        setTotalPages(result.totalPages);
      }
    } catch (error) {
      console.error("Error fetching activities:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities(1, selectedAction);
  }, [userId, selectedAction]);

  const handlePageChange = (page: number) => {
    fetchActivities(page, selectedAction);
  };

  const formatDate = (dateString: string) => {
    return formatDistanceToNow(new Date(dateString), { 
      addSuffix: true, 
      locale: es 
    });
  };

  const getActionIcon = (action: ActivityAction) => {
    const Icon = ACTION_ICONS[action];
    return <Icon className="h-4 w-4" />;
  };

  const renderActivityDetails = (activity: ActivityLog) => {
    let details = null;
    if (activity.details) {
      try {
        details = JSON.parse(activity.details);
      } catch {
        // Ignore parse errors
      }
    }

    if (details) {
      return (
        <div className="text-xs text-muted-foreground mt-1">
                  {details.entityName && <span>&quot;{details.entityName}&quot;</span>}
        {details.oldValue && details.newValue && (
          <span> ({details.oldValue} → {details.newValue})</span>
        )}
        </div>
      );
    }

    return null;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Historial de Actividad
            </CardTitle>
            <CardDescription>
              {userId ? "Actividad del usuario" : "Actividad del sistema"} - {total} registros
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Select value={selectedAction} onValueChange={setSelectedAction}>
              <SelectTrigger className="w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todas las acciones</SelectItem>
                <SelectItem value="LOGIN">Inicios de sesión</SelectItem>
                <SelectItem value="CREATE_MANDO">Crear mandos</SelectItem>
                <SelectItem value="UPDATE_MANDO">Actualizar mandos</SelectItem>
                <SelectItem value="DELETE_MANDO">Eliminar mandos</SelectItem>
                <SelectItem value="UPLOAD_PDF">Upload PDFs</SelectItem>
                <SelectItem value="UPDATE_USER_ROLE">Cambios de rol</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div style={{ maxHeight }} className="overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Cargando actividad...</span>
            </div>
          ) : activities.length === 0 ? (
            <div className="text-center py-8">
              <Activity className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No hay actividad</h3>
              <p className="text-muted-foreground">
                No se encontraron registros de actividad
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Acción</TableHead>
                    {showUserInfo && <TableHead>Usuario</TableHead>}
                    <TableHead>Detalles</TableHead>
                    <TableHead>Fecha</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activities.map((activity) => (
                    <TableRow key={activity.id}>
                      <TableCell>
                        <Badge className={ACTION_COLORS[activity.action]}>
                          {getActionIcon(activity.action)}
                          <span className="ml-2">{ACTION_MESSAGES[activity.action]}</span>
                        </Badge>
                      </TableCell>
                      {showUserInfo && (
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <div className="font-medium text-sm">
                                {activity.user.name || "Sin nombre"}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {activity.user.email}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                      )}
                      <TableCell>
                        <div>
                          {activity.entity && (
                            <div className="text-sm text-muted-foreground">
                              {activity.entity}
                              {activity.entityId && (
                                <span className="ml-1 text-xs">
                                  (ID: {activity.entityId.slice(-8)})
                                </span>
                              )}
                            </div>
                          )}
                          {renderActivityDetails(activity)}
                          {activity.ipAddress && (
                            <div className="text-xs text-muted-foreground">
                              IP: {activity.ipAddress}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {formatDate(activity.createdAt)}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-4 border-t">
                  <p className="text-sm text-muted-foreground">
                    Página {currentPage} de {totalPages} ({total} registros)
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage <= 1 || loading}
                    >
                      Anterior
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage >= totalPages || loading}
                    >
                      Siguiente
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}