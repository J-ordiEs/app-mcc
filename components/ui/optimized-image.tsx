'use client';

import { useState, useEffect } from 'react';
import { Car } from 'lucide-react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  sizes?: string;
  quality?: number;
}

export function OptimizedImage({
  src,
  alt,
  width = 400,
  height = 300,
  className = "",
  priority = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  quality = 75
}: OptimizedImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState('');

  useEffect(() => {
    // Optimizar URL de imagen
    const optimizeImageUrl = (url: string) => {
      if (!url) return '';
      
      // Si es una URL externa, usar como está
      if (url.startsWith('http')) {
        return url;
      }
      
      // Para imágenes locales, podríamos usar un servicio de optimización
      // Por ahora, retornamos la URL original
      return url;
    };

    setCurrentSrc(optimizeImageUrl(src));
  }, [src]);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = () => {
    setHasError(true);
    setIsLoaded(true);
  };

  // Placeholder SVG
  const placeholder = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${width} ${height}'%3E%3Crect width='100%25' height='100%25' fill='%23f3f4f6'/%3E%3C/svg%3E`;

  if (hasError) {
    return (
      <div className={`
        flex items-center justify-center bg-muted
        ${className}
      `} style={{ width, height }}>
        <div className="text-center">
          <Car className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-xs text-muted-foreground">Imagen no disponible</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Imagen optimizada */}
      <img
        src={isLoaded ? currentSrc : placeholder}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        className={`
          w-full h-full object-cover transition-all duration-300 ease-out
          ${isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}
        `}
        onLoad={handleLoad}
        onError={handleError}
      />
      
      {/* Loading overlay */}
      {!isLoaded && (
        <div className="absolute inset-0 bg-muted/50 flex items-center justify-center">
          <div className="animate-pulse">
            <Car className="h-6 w-6 text-muted-foreground" />
          </div>
        </div>
      )}
    </div>
  );
}

// Componente para imágenes de mandos específicamente
export function MandoImage({ 
  src, 
  alt, 
  className = "" 
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  return (
    <OptimizedImage
      src={src || ''}
      alt={alt}
      width={400}
      height={300}
      className={`aspect-video ${className}`}
      priority={false}
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
    />
  );
} 