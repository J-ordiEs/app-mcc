"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Search, Filter, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
// import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { useSearchMandos } from "@/hooks/use-search-mandos";
import { useSearchFilters } from "@/hooks/use-search-filters";
// import { SearchFilters } from "@/components/search/filter-panel";

export function MobileSearch() {
  const { data: session, status } = useSession();
  const { results, loading, error, hasSearched, search } = useSearchMandos();
  const { query, searchFilters, updateQuery } = useSearchFilters();
  const [localQuery, setLocalQuery] = useState(query || "");
  const [showFilters, setShowFilters] = useState(false);

  // Auto-search con debounce
  useEffect(() => {
    if (status !== "authenticated") return;
    
    const timeoutId = setTimeout(() => {
      if (localQuery.trim()) {
        search(localQuery, searchFilters, 1);
        updateQuery(localQuery);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [localQuery, searchFilters, search, updateQuery, status]);

  const handleClearSearch = () => {
    setLocalQuery("");
    updateQuery("");
  };

  const hasActiveFilters = Object.values(searchFilters).some(value => 
    value !== undefined && value !== null && value !== ""
  );

  if (status === "unauthenticated") {
    return (
      <div className="p-4">
        <Card>
          <CardHeader className="text-center pb-4">
            <div className="mx-auto h-12 w-12 bg-muted rounded-full flex items-center justify-center mb-2">
              <Search className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardTitle className="text-lg">Búsqueda Restringida</CardTitle>
            <CardDescription>
              Inicia sesión para buscar mandos y documentación técnica
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild className="w-full">
              <a href="/auth/signin">Iniciar Sesión</a>
            </Button>
            <Button variant="outline" asChild className="w-full">
              <a href="/auth/signup">Registrarse</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Barra de búsqueda móvil */}
      <div className="sticky top-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b p-4 z-10">
        <div className="space-y-3">
          {/* Input principal */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Buscar mandos por marca, modelo, chip..."
              className="pl-10 pr-20 h-12 text-base"
            />
            {localQuery && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-12 top-1/2 transform -translate-y-1/2 h-8 w-8"
                onClick={handleClearSearch}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
            {loading && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            )}
          </div>

          {/* Botón de filtros simplificado */}
          <div className="flex items-center justify-between">
            <Button 
              variant="outline" 
              size="sm" 
              className="flex items-center space-x-2"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="h-4 w-4" />
              <span>Filtros</span>
              {hasActiveFilters && (
                <Badge variant="secondary" className="h-5 w-5 p-0 rounded-full text-xs">
                  !
                </Badge>
              )}
            </Button>

            {hasSearched && results?.mandos && (
              <div className="text-sm text-muted-foreground">
                {results.mandos.length} resultado{results.mandos.length !== 1 ? 's' : ''}
              </div>
            )}
          </div>

          {/* Filtros expandibles */}
          {showFilters && (
            <div className="border rounded-lg p-4 bg-muted/50">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">Filtros de Búsqueda</h3>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setShowFilters(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="text-sm text-muted-foreground">
                  Filtros avanzados próximamente...
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Resultados */}
      <div className="px-4 pb-4">
        {error && (
          <Card className="border-destructive">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 text-destructive">
                <X className="h-4 w-4" />
                <span className="text-sm">Error en la búsqueda</span>
              </div>
            </CardContent>
          </Card>
        )}

        {loading && (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="animate-pulse space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                    <div className="h-3 bg-muted rounded w-2/3"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {hasSearched && results?.mandos && results.mandos.length === 0 && (
          <Card>
            <CardContent className="p-6 text-center">
              <Search className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No se encontraron resultados</p>
              <p className="text-xs text-muted-foreground mt-1">
                Intenta con otros términos o ajusta los filtros
              </p>
            </CardContent>
          </Card>
        )}

        {results?.mandos && results.mandos.length > 0 && (
          <div className="space-y-3">
            {results.mandos.map((mando: any) => (
              <Card key={mando.id} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="space-y-2">
                    {/* Header del mando */}
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-base">{mando.marca} {mando.modelo}</h3>
                        <p className="text-sm text-muted-foreground">
                          {mando.año_inicio}{mando.año_fin ? ` - ${mando.año_fin}` : ''}
                        </p>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {mando.botones} botón{mando.botones !== 1 ? 'es' : ''}
                      </Badge>
                    </div>

                    {/* Detalles técnicos */}
                    <div className="flex flex-wrap gap-1">
                      {mando.chip_transponder && (
                        <Badge variant="outline" className="text-xs">
                          Transponder
                        </Badge>
                      )}
                      {mando.frecuencia && (
                        <Badge variant="outline" className="text-xs">
                          {mando.frecuencia}Hz
                        </Badge>
                      )}
                      {mando.tipo_chip && (
                        <Badge variant="outline" className="text-xs">
                          {mando.tipo_chip}
                        </Badge>
                      )}
                    </div>

                    {/* Información adicional */}
                    {mando.observaciones && (
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {mando.observaciones}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}