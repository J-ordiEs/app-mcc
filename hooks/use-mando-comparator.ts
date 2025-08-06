"use client";

import { useState, useCallback, useEffect } from 'react';
import { Mando } from '@/types';

const STORAGE_KEY = 'mandos-comparator';
const MAX_COMPARE_ITEMS = 3;

export interface ComparatorState {
  mandos: Mando[];
  isOpen: boolean;
}

export function useMandoComparator() {
  const [state, setState] = useState<ComparatorState>({
    mandos: [],
    isOpen: false
  });

  // Cargar datos del localStorage al inicializar
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsedState = JSON.parse(saved);
        setState(prevState => ({
          ...prevState,
          mandos: parsedState.mandos || []
        }));
      }
    } catch (error) {
      console.error('Error loading comparator data:', error);
    }
  }, []);

  // Guardar en localStorage cuando cambian los mandos
  const saveToStorage = useCallback((mandos: Mando[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ mandos }));
    } catch (error) {
      console.error('Error saving comparator data:', error);
    }
  }, []);

  // Agregar mando al comparador
  const addToComparator = useCallback((mando: Mando) => {
    setState(prevState => {
      // Verificar si ya está en el comparador
      if (prevState.mandos.some(m => m.id === mando.id)) {
        return prevState;
      }

      // Verificar límite máximo
      if (prevState.mandos.length >= MAX_COMPARE_ITEMS) {
        return prevState;
      }

      const newMandos = [...prevState.mandos, mando];
      saveToStorage(newMandos);
      
      return {
        ...prevState,
        mandos: newMandos
      };
    });
  }, [saveToStorage]);

  // Remover mando del comparador
  const removeFromComparator = useCallback((mandoId: string) => {
    setState(prevState => {
      const newMandos = prevState.mandos.filter(m => m.id !== mandoId);
      saveToStorage(newMandos);
      
      return {
        ...prevState,
        mandos: newMandos
      };
    });
  }, [saveToStorage]);

  // Limpiar comparador
  const clearComparator = useCallback(() => {
    setState(prevState => ({
      ...prevState,
      mandos: []
    }));
    saveToStorage([]);
  }, [saveToStorage]);

  // Abrir/cerrar vista de comparación
  const openComparator = useCallback(() => {
    setState(prevState => ({
      ...prevState,
      isOpen: true
    }));
  }, []);

  const closeComparator = useCallback(() => {
    setState(prevState => ({
      ...prevState,
      isOpen: false
    }));
  }, []);

  // Verificar si un mando está en el comparador
  const isInComparator = useCallback((mandoId: string) => {
    return state.mandos.some(m => m.id === mandoId);
  }, [state.mandos]);

  // Verificar si se puede agregar más mandos
  const canAddMore = useCallback(() => {
    return state.mandos.length < MAX_COMPARE_ITEMS;
  }, [state.mandos.length]);

  // Obtener espacios disponibles
  const availableSlots = useCallback(() => {
    return MAX_COMPARE_ITEMS - state.mandos.length;
  }, [state.mandos.length]);

  return {
    mandos: state.mandos,
    isOpen: state.isOpen,
    count: state.mandos.length,
    maxItems: MAX_COMPARE_ITEMS,
    addToComparator,
    removeFromComparator,
    clearComparator,
    openComparator,
    closeComparator,
    isInComparator,
    canAddMore,
    availableSlots
  };
}