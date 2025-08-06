"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Search, Lock, LogIn } from "lucide-react";
import { SearchBar } from "@/components/search/search-bar";
import { MandoCard } from "@/components/search/mando-card";
import { SearchResultsSkeleton } from "@/components/search/search-results-skeleton";
import { Pagination } from "@/components/search/pagination";
import { useSearchMandos } from "@/hooks/use-search-mandos";
import { useSearchFilters } from "@/hooks/use-search-filters";
import { SearchFilters as SearchFiltersComponent } from "@/components/search/search-filters";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default function SearchPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { results, loading, error, hasSearched, search } = useSearchMandos();
  const { query, page, searchFilters, updatePage } = useSearchFilters();

  // Verificar autenticación
  useEffect(() => {
    if (status === "unauthenticated") {
      // No redirigir automáticamente, mostrar mensaje
      return;
    }
  }, [status]);

  // Automatically search when URL parameters change (solo si está autenticado)
  useEffect(() => {
    if (status !== "authenticated") return;
    
    const hasFilters = Object.values(searchFilters).some(value => 
      value !== undefined && value !== null && value !== ""
    );
    
    if (query || hasFilters) {
      search(query, searchFilters, page);
    }
  }, [query, page, searchFilters, search, status]);

  const handleSearch = async (searchQuery: string) => {
    if (status !== "authenticated") return;
    await search(searchQuery, searchFilters, 1);
  };

  const handlePageChange = async (newPage: number) => {
    if (status !== "authenticated") return;
    updatePage(newPage);
  };

  // Mostrar loading mientras verifica autenticación
  if (status === "loading") {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Verificando autenticación...</p>
        </div>
      </div>
    );
  }

  // Mostrar mensaje si no está autenticado
  if (status === "unauthenticated") {
    return (
      <div className="container mx-auto py-8">
        <div className="max-w-2xl mx-auto">
          <Card className="text-center">
            <CardHeader className="pb-4">
              <div className="flex justify-center mb-4">
                <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center">
                  <Lock className="h-8 w-8 text-muted-foreground" />
                </div>
              </div>
              <CardTitle className="text-2xl">Acceso Restringido</CardTitle>
              <CardDescription className="text-base">
                La búsqueda de mandos requiere iniciar sesión para acceder a la información técnica.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Para buscar información de mandos, chips, compatibilidades y documentación técnica, 
                  necesitas estar registrado e iniciar sesión.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button asChild>
                    <Link href="/auth/signin">
                      <LogIn className="h-4 w-4 mr-2" />
                      Iniciar Sesión
                    </Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link href="/auth/signup">
                      Registrarse
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold tracking-tight">Búsqueda de Mandos</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Encuentra información técnica de mandos por marca, modelo, año, chip o cualquier 
            criterio específico.
          </p>
        </div>

        {/* Search Bar */}
        <SearchBar
          onSearch={handleSearch}
          useAutoComplete={true}
        />

        {/* Search Filters */}
        <SearchFiltersComponent />

        {/* Results Section */}
        <div className="max-w-6xl mx-auto">
          {/* Error State */}
          {error && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 text-center">
              <p className="text-destructive font-medium">Error en la búsqueda</p>
              <p className="text-destructive/80 text-sm mt-1">{error}</p>
            </div>
          )}

          {/* Loading State */}
          {loading && <SearchResultsSkeleton count={12} />}

          {/* Results */}
          {!loading && !error && results && (
            <div className="space-y-6">
              {/* Results Header */}
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h2 className="text-xl font-semibold">
                    {results.total > 0 ? `${results.total} mandos encontrados` : "Sin resultados"}
                  </h2>
                  {results.total > 0 && (
                    <p className="text-sm text-muted-foreground">
                      Página {results.page} de {results.total_pages}
                    </p>
                  )}
                </div>
              </div>

              {/* Results Grid */}
              {results.mandos.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {results.mandos.map((mando) => (
                      <MandoCard
                        key={mando.id}
                        mando={mando}
                        showActions={false}
                      />
                    ))}
                  </div>

                  {/* Pagination */}
                  <div className="flex justify-center pt-8">
                    <Pagination
                      currentPage={results.page}
                      totalPages={results.total_pages}
                      onPageChange={handlePageChange}
                      disabled={loading}
                    />
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <Search className="mx-auto h-12 w-12 text-muted-foreground/50" />
                  <h3 className="mt-4 text-lg font-semibold">No se encontraron mandos</h3>
                  <p className="text-muted-foreground">
                    Intenta modificar los criterios de búsqueda o los filtros
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Initial State - No Search Performed */}
          {!loading && !error && !hasSearched && (
            <div className="text-center py-12">
              <Search className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold">Realizar una búsqueda</h3>
              <p className="text-muted-foreground">
                Utiliza la barra de búsqueda o los filtros para encontrar mandos específicos
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}