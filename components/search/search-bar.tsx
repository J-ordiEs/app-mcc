'use client';

import { useState, useRef, useEffect } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSearchFilters } from '@/hooks/use-search-filters';
import { useSearchMandos } from '@/hooks/use-search-mandos';
import { useHoverAnimation, useFocusAnimation } from '@/hooks/use-scroll-animation';

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  onSearch?: (query: string) => void;
  useAutoComplete?: boolean;
}

export function SearchBar({ 
  placeholder = "Buscar mandos...", 
  className = "",
  onSearch,
  useAutoComplete = false 
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [showClear, setShowClear] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const { search, loading } = useSearchMandos();
  const { updateFilter } = useSearchFilters();
  
  const { isHovered, hoverProps } = useHoverAnimation();
  const { isFocused, focusProps } = useFocusAnimation();

  // Auto-focus en móvil
  useEffect(() => {
    const handleTouchStart = () => {
      if (window.innerWidth <= 768) {
        inputRef.current?.focus();
      }
    };

    document.addEventListener('touchstart', handleTouchStart);
    return () => document.removeEventListener('touchstart', handleTouchStart);
  }, []);

  // Mostrar/ocultar botón de limpiar
  useEffect(() => {
    setShowClear(query.length > 0);
  }, [query]);

  const handleSearch = async () => {
    if (!query.trim()) return;
    
    updateFilter('q', query.trim());
    await search(query.trim(), {}, 1);
    onSearch?.(query.trim());
    
    // Animación de éxito
    if (inputRef.current) {
      inputRef.current.classList.add('search-success');
      setTimeout(() => {
        inputRef.current?.classList.remove('search-success');
      }, 500);
    }
  };

  const handleClear = () => {
    setQuery('');
    updateFilter('q', '');
    inputRef.current?.focus();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    
    // Auto-search con debounce
    if (useAutoComplete && value.length >= 2) {
      const timeoutId = setTimeout(() => {
        updateFilter('q', value);
        search(value, {}, 1);
      }, 300);
      
      return () => clearTimeout(timeoutId);
    }
  };

  return (
    <div 
      className={`relative group search-animate ${className}`}
      {...hoverProps}
      {...focusProps}
    >
      {/* Barra de búsqueda principal */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search 
            className={`h-5 w-5 transition-colors duration-200 ${
              isFocused || isHovered 
                ? 'text-primary' 
                : 'text-muted-foreground'
            }`} 
          />
        </div>
        
        <Input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          placeholder={placeholder}
          className={`
            pl-10 pr-12 h-12 text-base
            transition-all duration-300 ease-out
            ${isFocused ? 'ring-2 ring-primary/20 shadow-lg' : ''}
            ${isHovered ? 'border-primary/50' : ''}
            ${loading ? 'animate-pulse-slow' : ''}
          `}
          disabled={loading}
          {...focusProps}
        />
        
        {/* Botón de limpiar */}
        {showClear && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className={`
              absolute inset-y-0 right-0 px-3
              animate-fade-in transition-all duration-200
              hover:bg-destructive/10 hover:text-destructive
            `}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
        
        {/* Loading indicator */}
        {loading && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          </div>
        )}
      </div>

      {/* Botón de búsqueda */}
      <Button
        onClick={handleSearch}
        disabled={!query.trim() || loading}
        className={`
          absolute right-1 top-1 h-10 px-4
          btn-animate transition-all duration-200
          ${!query.trim() || loading ? 'opacity-50' : 'opacity-100'}
          ${isHovered ? 'scale-105' : 'scale-100'}
        `}
      >
        Buscar
      </Button>

      {/* Indicador de estado */}
      <div className={`
        absolute -bottom-1 left-0 right-0 h-1 bg-gradient-to-r from-primary/20 to-primary/40
        transform scale-x-0 transition-transform duration-300 ease-out
        ${isFocused ? 'scale-x-100' : 'scale-x-0'}
      `} />

      {/* Sugerencias de búsqueda (placeholder para futuro) */}
      {isExpanded && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-popover border rounded-lg shadow-lg animate-slide-down">
          {/* Aquí irían las sugerencias de autocompletado */}
        </div>
      )}
    </div>
  );
}

// Componente de búsqueda rápida para móvil
export function MobileSearchBar({ 
  placeholder = "Buscar...",
  className = ""
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [isActive, setIsActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFocus = () => {
    setIsActive(true);
    // Expandir en móvil
    if (window.innerWidth <= 768) {
      document.body.style.overflow = 'hidden';
    }
  };

  const handleBlur = () => {
    setIsActive(false);
    document.body.style.overflow = '';
  };

  return (
    <div className={`relative ${className}`}>
      <div className={`
        relative transition-all duration-300 ease-out
        ${isActive ? 'scale-105' : 'scale-100'}
      `}>
        <Input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          onFocus={handleFocus}
          onBlur={handleBlur}
          className={`
            h-12 text-base pr-12
            transition-all duration-300 ease-out
            ${isActive ? 'ring-2 ring-primary shadow-lg' : ''}
          `}
        />
        
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
          <Search className="h-5 w-5 text-muted-foreground" />
        </div>
      </div>
    </div>
  );
}