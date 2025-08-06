'use client';

import { Suspense, lazy, ComponentType } from 'react';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';

// Componente de carga
function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center p-8">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
      <span className="ml-2 text-sm text-muted-foreground">Cargando...</span>
    </div>
  );
}

// HOC para lazy loading con fallback personalizado
export function withLazyLoading<T extends object>(
  Component: ComponentType<T>,
  fallback?: React.ReactNode
) {
  const LazyComponent = lazy(() => 
    Promise.resolve({ default: Component })
  );

  return function LazyWrapper(props: T) {
    return (
      <Suspense fallback={fallback || <LoadingSpinner />}>
        <LazyComponent {...props} />
      </Suspense>
    );
  };
}

// Lazy loading para componentes específicos
export const LazyMandoCard = withLazyLoading(
  lazy(() => import('./search/mando-card').then(module => ({ default: module.MandoCard })))
);

export const LazySearchResults = withLazyLoading(
  lazy(() => import('./search/search-results').then(module => ({ default: module.SearchResults })))
);

export const LazyDashboard = withLazyLoading(
  lazy(() => import('../app/admin/page').then(module => ({ default: module.default })))
);

// Hook para lazy loading de imágenes
export function useLazyImage(src: string, alt: string) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleLoad = () => setIsLoaded(true);
  const handleError = () => setHasError(true);

  return {
    isLoaded,
    hasError,
    handleLoad,
    handleError,
    src,
    alt
  };
}

// Componente de imagen lazy
export function LazyImage({ 
  src, 
  alt, 
  className = "",
  placeholder = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3C/svg%3E"
}: {
  src: string;
  alt: string;
  className?: string;
  placeholder?: string;
}) {
  const { isLoaded, hasError, handleLoad, handleError } = useLazyImage(src, alt);

  return (
    <img
      src={isLoaded ? src : placeholder}
      alt={alt}
      className={`
        transition-opacity duration-300 ease-in-out
        ${isLoaded ? 'opacity-100' : 'opacity-0'}
        ${hasError ? 'bg-muted' : ''}
        ${className}
      `}
      onLoad={handleLoad}
      onError={handleError}
      loading="lazy"
    />
  );
} 