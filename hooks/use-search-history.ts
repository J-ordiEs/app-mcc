"use client";

import { useState, useEffect, useCallback } from 'react';
import { SearchFilters } from '@/components/search/filter-panel';

export interface SearchHistoryEntry {
  id: string;
  query: string;
  filters: SearchFilters;
  timestamp: number;
  resultsCount?: number;
}

const STORAGE_KEY = 'mandos-search-history';
const MAX_HISTORY_ITEMS = 10;

export function useSearchHistory() {
  const [history, setHistory] = useState<SearchHistoryEntry[]>([]);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setHistory(parsed);
      }
    } catch (error) {
      console.warn('Failed to load search history:', error);
    }
  }, []);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch (error) {
      console.warn('Failed to save search history:', error);
    }
  }, [history]);

  const addToHistory = useCallback((
    query: string, 
    filters: SearchFilters, 
    resultsCount?: number
  ) => {
    // Don't add empty searches
    if (!query.trim() && Object.keys(filters).length === 0) {
      return;
    }

    const entry: SearchHistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      query: query.trim(),
      filters: { ...filters },
      timestamp: Date.now(),
      resultsCount,
    };

    setHistory(prev => {
      // Remove duplicates (same query and filters)
      const filtered = prev.filter(item => 
        !(item.query === entry.query && 
          JSON.stringify(item.filters) === JSON.stringify(entry.filters))
      );

      // Add new entry at the beginning and limit to MAX_HISTORY_ITEMS
      const newHistory = [entry, ...filtered].slice(0, MAX_HISTORY_ITEMS);
      return newHistory;
    });
  }, []);

  const removeFromHistory = useCallback((id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const getHistorySummary = useCallback((entry: SearchHistoryEntry): string => {
    const parts: string[] = [];
    
    if (entry.query) {
      parts.push(`"${entry.query}"`);
    }

    const activeFilters = Object.entries(entry.filters).filter(([_, value]) => 
      value !== undefined && value !== null && value !== ""
    );

    if (activeFilters.length > 0) {
      const filterSummaries = activeFilters.map(([key, value]) => {
        switch (key) {
          case 'marca': return `Marca: ${value}`;
          case 'modelo': return `Modelo: ${value}`;
          case 'añoInicio': return `Desde: ${value}`;
          case 'añoFin': return `Hasta: ${value}`;
          case 'botones': return `${value} botones`;
          case 'chipTransponder': return `Chip: ${value}`;
          case 'compatibilidadKd900': return value ? 'KD900' : '';
          case 'compatibilidadKdX2': return value ? 'KD-X2' : '';
          case 'referenciaOriginal': return `Ref: ${value}`;
          default: return '';
        }
      }).filter(Boolean);

      if (filterSummaries.length > 0) {
        parts.push(`(${filterSummaries.join(', ')})`);
      }
    }

    return parts.length > 0 ? parts.join(' ') : 'Búsqueda vacía';
  }, []);

  const formatTimestamp = useCallback((timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Ahora mismo';
    if (minutes < 60) return `Hace ${minutes} min`;
    if (hours < 24) return `Hace ${hours}h`;
    if (days < 7) return `Hace ${days}d`;
    
    return new Date(timestamp).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short'
    });
  }, []);

  return {
    history,
    addToHistory,
    removeFromHistory,
    clearHistory,
    getHistorySummary,
    formatTimestamp,
  };
}