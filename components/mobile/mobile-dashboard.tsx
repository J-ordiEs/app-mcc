"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Users, 
  Car, 
  FileText, 
  Search, 
  TrendingUp, 
  Clock, 
  Shield,
  RefreshCw,
  AlertCircle,
  CheckCircle
} from "lucide-react";
import { safeFetch } from "@/lib/fetch-utils";
import Link from "next/link";

interface DashboardStats {
  totalMandos: number;
  totalUsuarios: number;
  totalGlosario: number;
  totalPdfs: number;
  crecimientoMandos: number;
  crecimientoUsuarios: number;
  actividadReciente: Array<{
    id: string;
    fecha: string;
    accion: string;
    usuario: string;
    detalle: string;
    tipo: string;
  }>;
  distribucionMarcas: Array<{
    marca: string;
    cantidad: number;
    porcentaje: number;
  }>;
}

export function MobileDashboard() {
  const { data: session, status } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const fetchStats = async () => {
    if (status !== "authenticated" || session?.user?.role !== "ADMINISTRADOR") {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await safeFetch('/api/admin/stats-simple');
      if (data.success) {
        setStats(data.data);
        setLastUpdate(new Date());
      } else {
        setError(data.error || 'Error desconocido');
      }
    } catch (err) {
      setError('Error de conexión');
      console.error('Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [status, session]);

  if (status === "loading") {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <div className="h-16 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (status === "unauthenticated" || session?.user?.role !== "ADMINISTRADOR") {
    return (
      <div className="p-4">
        <Card>
          <CardHeader className="text-center">
            <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
            <CardTitle>Acceso Restringido</CardTitle>
            <CardDescription>
              Necesitas permisos de administrador para ver el dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/search">Ir a Búsqueda</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      
      {/* Header del Dashboard */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Dashboard Móvil</CardTitle>
              <CardDescription className="text-xs">
                Última actualización: {lastUpdate.toLocaleTimeString()}
              </CardDescription>
            </div>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={fetchStats}
              disabled={loading}
              className="h-8 w-8"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Error state */}
      {error && (
        <Card className="border-destructive">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2 text-destructive">
              <AlertCircle className="h-4 w-4" />
              <span className="text-sm">{error}</span>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={fetchStats}
              className="mt-2 w-full"
            >
              Reintentar
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Métricas principales */}
      {stats && (
        <>
          <div className="grid grid-cols-2 gap-3">
            
            {/* Total Mandos */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Car className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs font-medium">Mandos</span>
                </div>
                <div className="mt-1">
                  <div className="text-xl font-bold">{stats.totalMandos.toLocaleString()}</div>
                  {stats.crecimientoMandos !== 0 && (
                    <div className="flex items-center space-x-1">
                      <TrendingUp className="h-3 w-3 text-green-600" />
                      <span className="text-xs text-green-600">
                        +{stats.crecimientoMandos}%
                      </span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Total Usuarios */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs font-medium">Usuarios</span>
                </div>
                <div className="mt-1">
                  <div className="text-xl font-bold">{stats.totalUsuarios.toLocaleString()}</div>
                  {stats.crecimientoUsuarios !== 0 && (
                    <div className="flex items-center space-x-1">
                      <TrendingUp className="h-3 w-3 text-green-600" />
                      <span className="text-xs text-green-600">
                        +{stats.crecimientoUsuarios}%
                      </span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Total Glosario */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs font-medium">Glosario</span>
                </div>
                <div className="mt-1">
                  <div className="text-xl font-bold">{stats.totalGlosario.toLocaleString()}</div>
                </div>
              </CardContent>
            </Card>

            {/* Total PDFs */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs font-medium">PDFs</span>
                </div>
                <div className="mt-1">
                  <div className="text-xl font-bold">{stats.totalPdfs.toLocaleString()}</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Distribución por marcas */}
          {stats.distribucionMarcas && stats.distribucionMarcas.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Distribución por Marcas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {stats.distribucionMarcas.slice(0, 5).map((marca, index) => (
                  <div key={marca.marca} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{marca.marca}</span>
                      <span className="text-muted-foreground">
                        {marca.cantidad} ({marca.porcentaje.toFixed(1)}%)
                      </span>
                    </div>
                    <Progress value={marca.porcentaje} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Actividad reciente */}
          {stats.actividadReciente && stats.actividadReciente.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center space-x-2">
                  <Clock className="h-4 w-4" />
                  <span>Actividad Reciente</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {stats.actividadReciente.slice(0, 5).map((actividad) => (
                  <div key={actividad.id} className="flex items-start space-x-3">
                    <div className="h-2 w-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium truncate">
                          {actividad.accion}
                        </span>
                        <Badge variant="secondary" className="text-xs">
                          {actividad.tipo}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {actividad.usuario} • {new Date(actividad.fecha).toLocaleString()}
                      </div>
                      {actividad.detalle && (
                        <div className="text-xs text-muted-foreground mt-1 truncate">
                          {actividad.detalle}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Estado del sistema */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Estado del Sistema</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Base de Datos</span>
                <div className="flex items-center space-x-1">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm text-green-600">Operativo</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm">Búsqueda Semántica</span>
                <div className="flex items-center space-x-1">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm text-green-600">Activo</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm">Autenticación</span>
                <div className="flex items-center space-x-1">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm text-green-600">Funcionando</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Acciones rápidas */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Acciones Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/admin/mandos">
                  <Car className="h-4 w-4 mr-2" />
                  Gestionar Mandos
                </Link>
              </Button>
              
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/admin/usuarios">
                  <Users className="h-4 w-4 mr-2" />
                  Gestionar Usuarios
                </Link>
              </Button>
              
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/admin/pdfs">
                  <FileText className="h-4 w-4 mr-2" />
                  Documentos PDF
                </Link>
              </Button>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}