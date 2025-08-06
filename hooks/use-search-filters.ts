"use client";

import { useMemo, useCallback } from 'react';
import { useQueryStates, parseAsString, parseAsInteger, parseAsBoolean } from 'nuqs';
import { SearchFilters } from '@/types';

export function useSearchFilters() {
  const [filters, setFilters] = useQueryStates({
    marca: parseAsString,
    modelo: parseAsString,
    añoInicio: parseAsInteger,
    añoFin: parseAsInteger,
    botones: parseAsInteger,
    chipTransponder: parseAsString,
    compatibilidadKd900: parseAsBoolean,
    compatibilidadKdX2: parseAsBoolean,
    referenciaOriginal: parseAsString,
    // Query for text search
    q: parseAsString,
    // Pagination
    page: parseAsInteger,
  });

  const updateFilters = useCallback((newFilters: SearchFilters) => {
    setFilters(newFilters);
  }, [setFilters]);

  const clearFilters = useCallback(() => {
    setFilters({
      marca: null,
      modelo: null,
      añoInicio: null,
      añoFin: null,
      botones: null,
      chipTransponder: null,
      compatibilidadKd900: null,
      compatibilidadKdX2: null,
      referenciaOriginal: null,
    });
  }, [setFilters]);

  const updateQuery = useCallback((query: string) => {
    setFilters({ q: query || null });
  }, [setFilters]);

  const updateFilter = useCallback((key: keyof SearchFilters, value: any) => {
    setFilters({ [key]: value || null });
  }, [setFilters]);

  const updatePage = useCallback((page: number) => {
    setFilters({ page: page > 1 ? page : null });
  }, [setFilters]);

  const searchFilters = useMemo((): SearchFilters => {
    // Helper function to safely convert filter values
    const safeValue = (value: any) => {
      if (value === null || value === undefined || value === "" || value === "undefined") {
        return undefined;
      }
      return value;
    };

    return {
      marca: safeValue(filters.marca),
      modelo: safeValue(filters.modelo),
      añoInicio: safeValue(filters.añoInicio),
      añoFin: safeValue(filters.añoFin),
      botones: safeValue(filters.botones),
      chipTransponder: safeValue(filters.chipTransponder),
      compatibilidadKd900: safeValue(filters.compatibilidadKd900),
      compatibilidadKdX2: safeValue(filters.compatibilidadKdX2),
      referenciaOriginal: safeValue(filters.referenciaOriginal),
    };
  }, [filters.marca, filters.modelo, filters.añoInicio, filters.añoFin, filters.botones, filters.chipTransponder, filters.compatibilidadKd900, filters.compatibilidadKdX2, filters.referenciaOriginal]);

  const hasActiveFilters = useMemo(() => {
    return Object.values(searchFilters).some(value => 
      value !== undefined && value !== null && value !== ""
    );
  }, [searchFilters]);

  return {
    filters,
    query: filters.q || "",
    page: filters.page || 1,
    searchFilters,
    updateFilters,
    updateFilter,
    clearFilters,
    updateQuery,
    updatePage,
    hasActiveFilters,
  };
}