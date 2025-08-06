"use client";

import { useState, useEffect, useRef } from "react";
import { Search, Book, Filter, X, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/fetch-utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GlosarioEntry, GlosarioEntryData } from "@/components/glosario/glosario-entry";

interface GlosarioResponse {
  entradas: GlosarioEntryData[];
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

export default function GlosarioPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoria, setSelectedCategoria] = useState("Todos");
  const [entradas, setEntradas] = useState<GlosarioEntryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);

  // Ref para guardar el timer del debounce
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const fetchEntradas = async (search: string = "", categoria: string = "Todos") => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams({
        public: "true", // Indicar que es acceso público
        per_page: "100", // Obtener todas las entradas para el frontend
      });

      if (search) {
        params.set("q", search);
      }

      if (categoria !== "Todos") {
        params.set("categoria", categoria);
      }

      const result: GlosarioResponse = await apiRequest(`/api/glosario?${params}`);
      setEntradas(result.entradas || []);
      setTotal(result.total || 0);
    } catch (error) {
      console.error("Error fetching glosario:", error);
      setError("Error al cargar el glosario");
    } finally {
      setLoading(false);
    }
  };

  // Función para ejecutar búsqueda con debounce
  const debouncedSearch = (search: string, categoria: string) => {
    // Limpiar timer anterior
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Establecer nuevo timer
    debounceTimerRef.current = setTimeout(() => {
      fetchEntradas(search, categoria);
    }, 1500); // 1.5 segundos de delay
  };

  // Carga inicial
  useEffect(() => {
    fetchEntradas("", "Todos");
  }, []);

  // Cleanup del timer al desmontar componente
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    // Ejecutar búsqueda con debounce
    debouncedSearch(value, selectedCategoria);
  };

  const handleCategoryChange = (categoria: string) => {
    setSelectedCategoria(categoria);
    // Ejecutar búsqueda con debounce
    debouncedSearch(searchQuery, categoria);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategoria("Todos");
    // Limpiar timer y ejecutar búsqueda inmediatamente
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    fetchEntradas("", "Todos");
  };

  const hasActiveFilters = searchQuery || selectedCategoria !== "Todos";

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <Book className="h-12 w-12 text-primary" />
            <h1 className="text-4xl font-bold tracking-tight">Glosario Técnico</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Diccionario especializado de términos técnicos para programación y gestión de mandos de coche
          </p>
          <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
            <Badge variant="outline" className="text-sm">
              {total} términos disponibles
            </Badge>
            <Badge variant="outline" className="text-sm">
              {CATEGORIAS.length - 1} categorías
            </Badge>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Búsqueda y Filtros
            </CardTitle>
            <CardDescription>
              Encuentra información técnica específica por término o categoría
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4 flex-col md:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar en glosario..."
                  value={searchQuery}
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

            {hasActiveFilters && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Filtros activos:</span>
                {searchQuery && (
                  <Badge variant="secondary" className="gap-1">
                    Búsqueda: {searchQuery}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 hover:bg-transparent"
                      onClick={() => setSearchQuery("")}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                )}
                {selectedCategoria !== "Todos" && (
                  <Badge variant="secondary" className="gap-1">
                    Categoría: {selectedCategoria}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 hover:bg-transparent"
                      onClick={() => setSelectedCategoria("Todos")}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="text-muted-foreground"
                >
                  Limpiar todo
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mr-2" />
            <span>Cargando glosario...</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-12">
            <div className="text-red-500 mb-4">{error}</div>
            <Button onClick={() => fetchEntradas(searchQuery, selectedCategoria)}>
              Intentar de nuevo
            </Button>
          </div>
        )}

        {/* Results */}
        {!loading && !error && (
          <div className="max-w-6xl mx-auto">
            {entradas.length > 0 ? (
              <div className="grid gap-6">
                {entradas.map((entry) => (
                  <GlosarioEntry
                    key={entry.id}
                    entry={entry}
                    showMandosLinks={true}
                    expandedByDefault={false}
                    size="md"
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Book className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">No se encontraron entradas</h3>
                <p className="text-muted-foreground">
                  {hasActiveFilters
                    ? "Intenta modificar los términos de búsqueda o cambiar la categoría"
                    : "El glosario está vacío. Los administradores pueden agregar entradas desde el panel de administración."}
                </p>
                {hasActiveFilters && (
                  <Button onClick={clearFilters} className="mt-4">
                    Limpiar filtros
                  </Button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Quick Access Categories */}
        {!loading && !error && entradas.length > 0 && (
          <div className="max-w-4xl mx-auto pt-8 border-t">
            <h3 className="text-lg font-semibold mb-4">Acceso Rápido por Categoría</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {CATEGORIAS.slice(1).map((categoria) => {
                const count = entradas.filter(entry => entry.categoria === categoria).length;
                if (count === 0) return null;
                
                return (
                  <Button
                    key={categoria}
                    variant="outline"
                    className="h-auto p-4 flex flex-col items-start gap-2"
                    onClick={() => setSelectedCategoria(categoria)}
                  >
                    <div className="font-medium text-left">{categoria}</div>
                    <div className="text-sm text-muted-foreground">{count} entrada{count !== 1 ? 's' : ''}</div>
                  </Button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}