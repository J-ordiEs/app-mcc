"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { 
  Users, Car, BookOpen, FileText, TrendingUp, Clock, Shield, Activity, 
  Search, ArrowUpIcon, ArrowDownIcon, BarChart3, PieChart, LineChart,
  RefreshCw, Eye, Plus, Edit, Trash, User, LogOut, FileText as FileTextIcon
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area
} from 'recharts';
import Link from "next/link";
import { safeFetch } from "@/lib/fetch-utils";

interface AdvancedDashboardStats {
  totales: {
    mandos: number;
    usuarios: number;
    glosario: number;
    busquedasHoy: number;
    busquedasSemana: number;
  };
  actividad: {
    mandosRecientes: number;
    usuariosActivos: number;
    mandosUltimaSemana: number;
    usuariosNuevosMes: number;
  };
  distribuciones: {
    porMarca: Record<string, number>;
    porBotones: Record<string, number>;
    porCompatibilidad: Record<string, number>;
  };
  timeline: Record<string, number>;
  crecimiento: {
    mandos: {
      esteM: number;
      anterior: number;
      tasa: string;
    };
    usuarios: {
      esteM: number;
      anterior: number;
      tasa: string;
    };
  };
  actividadReciente: {
    id: string;
    fecha: string;
    accion: string;
    usuario: string;
    detalle: string;
    tipo: string;
    icono: string;
  }[];
  ultimaActualizacion: string;
  periodo: {
    inicio: string;
    fin: string;
  };
}

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const [stats, setStats] = useState<AdvancedDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Verificar que el usuario esté autenticado y sea admin
      if (status === "loading") {
        console.log("⏳ Esperando autenticación...");
        return;
      }
      
      if (status === "unauthenticated") {
        setError("No estás autenticado. Por favor, inicia sesión.");
        setLoading(false);
        return;
      }
      
      if (!session?.user || session.user.role !== "ADMINISTRADOR") {
        setError("No tienes permisos de administrador.");
        setLoading(false);
        return;
      }
      
      console.log("🔐 Usuario autenticado:", session.user.email, "Rol:", session.user.role);
      
      const response = await safeFetch('/api/admin/stats-advanced');
      
      if (response.success && response.data) {
        setStats(response.data);
        setLastUpdate(new Date());
      } else {
        throw new Error(response.error || "No se pudieron cargar las estadísticas");
      }
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Solo cargar stats si el usuario está autenticado y es admin
    if (status === "authenticated" && session?.user?.role === "ADMINISTRADOR") {
      fetchStats();
      
      // Actualizar cada 30 segundos
      const interval = setInterval(fetchStats, 30000);
      
      return () => clearInterval(interval);
    }
  }, [status, session]);

  if (!session || session.user.role !== "ADMINISTRADOR") {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <Shield className="mx-auto h-12 w-12 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-bold">Acceso Denegado</h1>
          <p className="text-muted-foreground">No tienes permisos para acceder al panel de administración.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <h1 className="mt-4 text-2xl font-bold">Cargando Dashboard...</h1>
          <p className="text-muted-foreground">Obteniendo estadísticas del sistema</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 text-destructive">
            <Activity className="h-12 w-12" />
          </div>
          <h1 className="mt-4 text-2xl font-bold">Error al Cargar</h1>
          <p className="text-muted-foreground">{error}</p>
          <Button onClick={fetchStats} className="mt-4">
            <RefreshCw className="h-4 w-4 mr-2" />
            Reintentar
          </Button>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const getTrendIcon = (tasa: string) => {
    const num = parseFloat(tasa);
    if (num > 0) return <ArrowUpIcon className="h-4 w-4 text-green-600" />;
    if (num < 0) return <ArrowDownIcon className="h-4 w-4 text-red-600" />;
    return <TrendingUp className="h-4 w-4 text-gray-600" />;
  };

  const getTrendColor = (tasa: string) => {
    const num = parseFloat(tasa);
    if (num > 0) return "text-green-600";
    if (num < 0) return "text-red-600";
    return "text-gray-600";
  };

  // Preparar datos para gráficos
  const marcasData = Object.entries(stats.distribuciones.porMarca).map(([name, value]) => ({
    name,
    value
  }));

  const botonesData = Object.entries(stats.distribuciones.porBotones).map(([name, value]) => ({
    name,
    value
  }));

  const compatibilidadData = Object.entries(stats.distribuciones.porCompatibilidad).map(([name, value]) => ({
    name,
    value
  }));

  const timelineData = Object.entries(stats.timeline).map(([date, count]) => ({
    date: new Date(date).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' }),
    count
  }));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Administrativo</h1>
          <p className="text-muted-foreground">
            Última actualización: {lastUpdate.toLocaleTimeString('es-ES')}
          </p>
        </div>
        <Button onClick={fetchStats} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Actualizar
        </Button>
      </div>

      {/* Métricas Principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Mandos</CardTitle>
            <Car className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totales.mandos}</div>
            <p className="text-xs text-muted-foreground">
              {stats.actividad.mandosRecientes} nuevos este mes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Usuarios Activos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totales.usuarios}</div>
            <p className="text-xs text-muted-foreground">
              {stats.actividad.usuariosActivos} activos esta semana
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Entradas Glosario</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totales.glosario}</div>
            <p className="text-xs text-muted-foreground">
              Referencias técnicas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Búsquedas Hoy</CardTitle>
            <Search className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totales.busquedasHoy}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totales.busquedasSemana} esta semana
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distribución por Marcas */}
        <Card>
          <CardHeader>
            <CardTitle>Distribución por Marcas</CardTitle>
            <CardDescription>Mandos organizados por marca</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <Pie
                  data={marcasData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {marcasData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Distribución por Botones */}
        <Card>
          <CardHeader>
            <CardTitle>Distribución por Botones</CardTitle>
            <CardDescription>Cantidad de mandos por número de botones</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={botonesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Timeline de Actividad */}
      <Card>
        <CardHeader>
          <CardTitle>Actividad del Sistema</CardTitle>
          <CardDescription>Actividad de los últimos 7 días</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="count" stroke="#8884d8" fill="#8884d8" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Métricas de Crecimiento */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Crecimiento de Mandos</CardTitle>
            <CardDescription>Comparación con el mes anterior</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <div className="text-2xl font-bold">{stats.crecimiento.mandos.esteM}</div>
              <div className="flex items-center space-x-1">
                {getTrendIcon(stats.crecimiento.mandos.tasa)}
                <span className={`text-sm ${getTrendColor(stats.crecimiento.mandos.tasa)}`}>
                  {stats.crecimiento.mandos.tasa}%
                </span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              vs {stats.crecimiento.mandos.anterior} del mes anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Crecimiento de Usuarios</CardTitle>
            <CardDescription>Nuevos usuarios este mes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <div className="text-2xl font-bold">{stats.crecimiento.usuarios.esteM}</div>
              <div className="flex items-center space-x-1">
                {getTrendIcon(stats.crecimiento.usuarios.tasa)}
                <span className={`text-sm ${getTrendColor(stats.crecimiento.usuarios.tasa)}`}>
                  {stats.crecimiento.usuarios.tasa}%
                </span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              vs {stats.crecimiento.usuarios.anterior} del mes anterior
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Actividad Reciente */}
      <Card>
        <CardHeader>
          <CardTitle>Actividad Reciente</CardTitle>
          <CardDescription>Últimas acciones en el sistema</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats.actividadReciente.map((actividad) => (
              <div key={actividad.id} className="flex items-center space-x-4 p-3 rounded-lg border">
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    {actividad.icono === 'User' && <User className="h-4 w-4 text-primary" />}
                    {actividad.icono === 'Plus' && <Plus className="h-4 w-4 text-green-600" />}
                    {actividad.icono === 'Edit' && <Edit className="h-4 w-4 text-blue-600" />}
                    {actividad.icono === 'Trash' && <Trash className="h-4 w-4 text-red-600" />}
                    {actividad.icono === 'Search' && <Search className="h-4 w-4 text-purple-600" />}
                    {actividad.icono === 'Eye' && <Eye className="h-4 w-4 text-orange-600" />}
                    {actividad.icono === 'LogOut' && <LogOut className="h-4 w-4 text-gray-600" />}
                    {actividad.icono === 'FileText' && <FileTextIcon className="h-4 w-4 text-indigo-600" />}
                    {!['User', 'Plus', 'Edit', 'Trash', 'Search', 'Eye', 'LogOut', 'FileText'].includes(actividad.icono) && 
                      <Activity className="h-4 w-4 text-gray-600" />
                    }
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{actividad.accion}</p>
                  <p className="text-xs text-muted-foreground">{actividad.detalle}</p>
                </div>
                <div className="flex-shrink-0 text-right">
                  <p className="text-xs text-muted-foreground">{actividad.usuario}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(actividad.fecha).toLocaleString('es-ES')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Acciones Rápidas */}
      <Card>
        <CardHeader>
          <CardTitle>Acciones Rápidas</CardTitle>
          <CardDescription>Gestión del sistema</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button asChild variant="outline" className="h-auto p-4 flex-col">
              <Link href="/admin/mandos">
                <Car className="h-6 w-6 mb-2" />
                <span className="text-sm">Gestión de Mandos</span>
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-auto p-4 flex-col">
              <Link href="/admin/usuarios">
                <Users className="h-6 w-6 mb-2" />
                <span className="text-sm">Usuarios</span>
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-auto p-4 flex-col">
              <Link href="/admin/glosario">
                <BookOpen className="h-6 w-6 mb-2" />
                <span className="text-sm">Glosario</span>
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-auto p-4 flex-col">
              <Link href="/admin/pdfs">
                <FileText className="h-6 w-6 mb-2" />
                <span className="text-sm">Documentos</span>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}