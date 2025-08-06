'use client';

import { useMemo } from 'react';
import { Search, AlertCircle, Loader2 } from 'lucide-react';
import { MandoCard } from './mando-card';
import { Pagination } from './pagination';
import { useScrollAnimation, useStaggeredAnimation } from '@/hooks/use-scroll-animation';
import { Mando } from '@/types';

interface SearchResultsProps {
  results: Mando[];
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  perPage: number;
  onPageChange: (page: number) => void;
  query?: string;
}

export function SearchResults({
  results,
  loading,
  error,
  total,
  page,
  perPage,
  onPageChange,
  query
}: SearchResultsProps) {
  const { elementRef: containerRef, isVisible } = useScrollAnimation();
  const { elementRef: resultsRef, visibleItems } = useStaggeredAnimation(results);

  const totalPages = Math.ceil(total / perPage);
  const hasResults = results.length > 0;
  const isEmpty = !loading && !error && !hasResults;

  // Animación de contador de resultados
  const resultCount = useMemo(() => {
    if (loading) return 0;
    return total;
  }, [total, loading]);

  if (loading) {
    return (
      <div className="w-full animate-fade-in">
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <div className="relative">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
          </div>
          <p className="text-muted-foreground text-center">
            Buscando mandos{loading && <span className="loading-dots"></span>}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full animate-fade-in">
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <div className="flex items-center space-x-2 text-destructive">
            <AlertCircle className="h-6 w-6" />
            <span className="font-medium">Error en la búsqueda</span>
          </div>
          <p className="text-muted-foreground text-center max-w-md">
            {error}
          </p>
        </div>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="w-full animate-fade-in">
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <div className="flex items-center justify-center w-16 h-16 bg-muted rounded-full">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold">No se encontraron resultados</h3>
            <p className="text-muted-foreground max-w-md">
              {query 
                ? `No se encontraron mandos para "${query}". Intenta con otros términos o ajusta los filtros.`
                : 'Realiza una búsqueda para encontrar mandos automotrices.'
              }
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6" ref={containerRef}>
      {/* Header con estadísticas */}
      {isVisible && (
        <div className="animate-slide-up">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-semibold">
                Resultados de búsqueda
              </h2>
              <span className="text-sm text-muted-foreground">
                ({resultCount} {resultCount === 1 ? 'mando' : 'mandos'})
              </span>
            </div>
            
            {query && (
              <div className="text-sm text-muted-foreground">
                Para: <span className="font-medium">"{query}"</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Grid de resultados */}
      <div 
        ref={resultsRef}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {results.map((mando, index) => (
          <div
            key={mando.id}
            className={`
              transition-all duration-500 ease-out
              ${visibleItems.has(index) 
                ? 'opacity-100 transform translate-y-0' 
                : 'opacity-0 transform translate-y-8'
              }
            `}
            style={{
              transitionDelay: `${index * 100}ms`
            }}
          >
            <MandoCard 
              mando={mando} 
              className="card-animate h-full"
            />
          </div>
        ))}
      </div>

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="animate-slide-up">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={onPageChange}
            className="justify-center"
          />
        </div>
      )}

      {/* Footer con información adicional */}
      {hasResults && (
        <div className="text-center text-sm text-muted-foreground animate-fade-in">
          <p>
            Mostrando {((page - 1) * perPage) + 1} - {Math.min(page * perPage, total)} de {total} resultados
          </p>
        </div>
      )}
    </div>
  );
}

// Componente de skeleton para loading
export function SearchResultsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="w-full space-y-6 animate-fade-in">
      {/* Header skeleton */}
      <div className="animate-pulse">
        <div className="h-6 bg-muted rounded w-48 mb-2" />
        <div className="h-4 bg-muted rounded w-32" />
      </div>

      {/* Grid skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse space-y-4"
            style={{
              animationDelay: `${index * 100}ms`
            }}
          >
            <div className="bg-muted rounded-lg h-48" />
            <div className="space-y-2">
              <div className="h-4 bg-muted rounded w-3/4" />
              <div className="h-3 bg-muted rounded w-1/2" />
              <div className="h-3 bg-muted rounded w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Componente de resultados vacíos mejorado
export function EmptySearchResults({ 
  query,
  onClearFilters 
}: { 
  query?: string;
  onClearFilters?: () => void;
}) {
  return (
    <div className="w-full animate-fade-in">
      <div className="flex flex-col items-center justify-center py-16 space-y-6">
        {/* Ilustración */}
        <div className="relative">
          <div className="w-24 h-24 bg-gradient-to-br from-primary/10 to-primary/20 rounded-full flex items-center justify-center">
            <Search className="h-12 w-12 text-primary/60" />
          </div>
          <div className="absolute -top-2 -right-2 w-8 h-8 bg-destructive/10 rounded-full flex items-center justify-center">
            <AlertCircle className="h-4 w-4 text-destructive/60" />
          </div>
        </div>

        {/* Contenido */}
        <div className="text-center space-y-4 max-w-md">
          <h3 className="text-xl font-semibold">
            No se encontraron resultados
          </h3>
          
          <p className="text-muted-foreground">
            {query 
              ? `No se encontraron mandos que coincidan con "${query}".`
              : 'Realiza una búsqueda para encontrar mandos automotrices.'
            }
          </p>

          {/* Sugerencias */}
          <div className="space-y-2 text-sm text-muted-foreground">
            <p className="font-medium">Sugerencias:</p>
            <ul className="space-y-1 text-left">
              <li>• Verifica la ortografía de los términos</li>
              <li>• Intenta con términos más generales</li>
              <li>• Usa los filtros para refinar la búsqueda</li>
              <li>• Prueba con diferentes marcas o modelos</li>
            </ul>
          </div>

          {/* Acciones */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            {onClearFilters && (
              <button
                onClick={onClearFilters}
                className="btn-animate px-4 py-2 text-sm border border-border rounded-md hover:bg-accent transition-colors"
              >
                Limpiar filtros
              </button>
            )}
            
            <button
              onClick={() => window.location.href = '/search'}
              className="btn-animate px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            >
              Nueva búsqueda
            </button>
          </div>
        </div>
      </div>
    </div>
  );
} 