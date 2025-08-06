"use client";

import { useState, useEffect, useCallback } from 'react';
import { Mando } from '@/types';

export interface FavoriteMando {
  id: string;
  mandoData: Mando;
  addedAt: number;
  notes?: string;
}

const STORAGE_KEY = 'mandos-favorites';
const MAX_FAVORITES = 50;

export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoriteMando[]>([]);
  const [loading, setLoading] = useState(true);

  // Load favorites from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setFavorites(parsed);
      }
    } catch (error) {
      console.warn('Failed to load favorites:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Save favorites to localStorage whenever they change
  useEffect(() => {
    if (!loading) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
      } catch (error) {
        console.warn('Failed to save favorites:', error);
      }
    }
  }, [favorites, loading]);

  const addToFavorites = useCallback((mando: Mando, notes?: string) => {
    setFavorites(prev => {
      // Check if already in favorites
      if (prev.some(fav => fav.id === mando.id)) {
        return prev;
      }

      const newFavorite: FavoriteMando = {
        id: mando.id,
        mandoData: mando,
        addedAt: Date.now(),
        notes,
      };

      // Add new favorite at the beginning and limit to MAX_FAVORITES
      const newFavorites = [newFavorite, ...prev].slice(0, MAX_FAVORITES);
      return newFavorites;
    });
  }, []);

  const removeFromFavorites = useCallback((mandoId: string) => {
    setFavorites(prev => prev.filter(fav => fav.id !== mandoId));
  }, []);

  const updateFavoriteNotes = useCallback((mandoId: string, notes: string) => {
    setFavorites(prev => 
      prev.map(fav => 
        fav.id === mandoId 
          ? { ...fav, notes }
          : fav
      )
    );
  }, []);

  const toggleFavorite = useCallback((mando: Mando, notes?: string) => {
    const isFavorited = favorites.some(fav => fav.id === mando.id);
    
    if (isFavorited) {
      removeFromFavorites(mando.id);
    } else {
      addToFavorites(mando, notes);
    }
  }, [favorites, addToFavorites, removeFromFavorites]);

  const isFavorited = useCallback((mandoId: string) => {
    return favorites.some(fav => fav.id === mandoId);
  }, [favorites]);

  const getFavorite = useCallback((mandoId: string) => {
    return favorites.find(fav => fav.id === mandoId);
  }, [favorites]);

  const clearFavorites = useCallback(() => {
    setFavorites([]);
  }, []);

  const getFavoritesByDate = useCallback(() => {
    return [...favorites].sort((a, b) => b.addedAt - a.addedAt);
  }, [favorites]);

  const getFavoritesByMarca = useCallback(() => {
    return [...favorites].sort((a, b) => {
      const marcaA = a.mandoData.marca.toLowerCase();
      const marcaB = b.mandoData.marca.toLowerCase();
      if (marcaA < marcaB) return -1;
      if (marcaA > marcaB) return 1;
      return a.mandoData.modelo.localeCompare(b.mandoData.modelo);
    });
  }, [favorites]);

  const searchFavorites = useCallback((query: string) => {
    if (!query.trim()) return favorites;
    
    const lowercaseQuery = query.toLowerCase();
    return favorites.filter(fav => 
      fav.mandoData.marca.toLowerCase().includes(lowercaseQuery) ||
      fav.mandoData.modelo.toLowerCase().includes(lowercaseQuery) ||
      fav.mandoData.chip_transponder?.toLowerCase().includes(lowercaseQuery) ||
      fav.mandoData.referencia_original?.toLowerCase().includes(lowercaseQuery) ||
      fav.notes?.toLowerCase().includes(lowercaseQuery)
    );
  }, [favorites]);

  const formatAddedDate = useCallback((timestamp: number): string => {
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
      month: 'short',
      year: 'numeric'
    });
  }, []);

  return {
    favorites,
    loading,
    addToFavorites,
    removeFromFavorites,
    updateFavoriteNotes,
    toggleFavorite,
    isFavorited,
    getFavorite,
    clearFavorites,
    getFavoritesByDate,
    getFavoritesByMarca,
    searchFavorites,
    formatAddedDate,
    favoritesCount: favorites.length,
    canAddMore: favorites.length < MAX_FAVORITES,
  };
}