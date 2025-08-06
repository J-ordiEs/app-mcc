"use client";

import { useState, useCallback, useMemo } from "react";
import { SearchFilters, SearchResult, ApiResponse } from "@/types";
import { apiRequest } from "@/lib/fetch-utils";
import { searchCache } from "@/lib/cache-manager";
import { useDataLoadTime } from "@/hooks/use-performance";

// Configuración para usar MeiliSearch
const USE_MEILISEARCH = true; // Cambiar a false para usar búsqueda SQL tradicional

interface UseSearchMandosState {
  results: SearchResult | null;
  loading: boolean;
  error: string | null;
  hasSearched: boolean;
}

interface UseSearchMandosReturn extends UseSearchMandosState {
  search: (query: string, filters: SearchFilters, page?: number) => Promise<void>;
  reset: () => void;
}

// Función auxiliar para generar claves de cache
function generateCacheKey(prefix: string, params: Record<string, any>): string {
  const sortedParams = Object.keys(params)
    .sort()
    .map(key => `${key}:${params[key]}`)
    .join('|');
  
  return `${prefix}:${sortedParams}`;
}

export function useSearchMandos(): UseSearchMandosReturn {
  const [state, setState] = useState<UseSearchMandosState>({
    results: null,
    loading: false,
    error: null,
    hasSearched: false,
  });

  const search = useCallback(async (
    query: string, 
    filters: SearchFilters, 
    page: number = 1
  ) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      // Build query parameters
      const params = new URLSearchParams();
      
      if (query.trim()) {
        params.append("q", query.trim());
      }
      
      params.append("page", page.toString());
      params.append("per_page", "12"); // Show 12 results per page

      // Add filters
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          params.append(key, value.toString());
        }
      });

      // Generar clave de cache
      const cacheKey = generateCacheKey('search', {
        query: query.trim(),
        filters,
        page,
        endpoint: USE_MEILISEARCH ? 'semantic' : 'sql'
      });

      // Intentar obtener del cache primero
      const cachedResult = searchCache.get<SearchResult>(cacheKey);
      if (cachedResult) {
        setState({
          results: cachedResult,
          loading: false,
          error: null,
          hasSearched: true,
        });
        return;
      }

      // Elegir endpoint según configuración
      const endpoint = USE_MEILISEARCH 
        ? `/api/search/semantic?${params.toString()}`
        : `/api/mandos/search?${params.toString()}`;
      
      const searchResult = await apiRequest<SearchResult>(endpoint);

      // Guardar en cache
      searchCache.set(cacheKey, searchResult, 2 * 60 * 1000); // 2 minutos

      setState({
        results: searchResult || null,
        loading: false,
        error: null,
        hasSearched: true,
      });

    } catch (error) {
      console.error("Search error:", error);
      
      setState({
        results: null,
        loading: false,
        error: error instanceof Error ? error.message : "Error desconocido en la búsqueda",
        hasSearched: true,
      });
    }
  }, []);

  const reset = useCallback(() => {
    setState({
      results: null,
      loading: false,
      error: null,
      hasSearched: false,
    });
  }, []);

  return {
    ...state,
    search,
    reset,
  };
}