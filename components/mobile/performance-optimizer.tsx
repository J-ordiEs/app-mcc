"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Wifi, WifiOff, Zap, Clock, Download, Smartphone } from "lucide-react";

interface PerformanceMetrics {
  connectionType: string;
  isOnline: boolean;
  loadTime: number;
  memoryUsage?: number;
  dataUsage: number;
}

export function PerformanceOptimizer() {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    connectionType: 'unknown',
    isOnline: navigator.onlineState,
    loadTime: 0,
    dataUsage: 0
  });
  const [showMetrics, setShowMetrics] = useState(false);

  useEffect(() => {
    // Detectar tipo de conexión
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      setMetrics(prev => ({
        ...prev,
        connectionType: connection.effectiveType || 'unknown'
      }));
    }

    // Medir tiempo de carga
    const startTime = performance.now();
    window.addEventListener('load', () => {
      const loadTime = performance.now() - startTime;
      setMetrics(prev => ({ ...prev, loadTime }));
    });

    // Monitorear estado de conexión
    const handleOnline = () => {
      setMetrics(prev => ({ ...prev, isOnline: true }));
    };

    const handleOffline = () => {
      setMetrics(prev => ({ ...prev, isOnline: false }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Estimar uso de memoria (si está disponible)
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      setMetrics(prev => ({
        ...prev,
        memoryUsage: memory.usedJSHeapSize / 1024 / 1024 // MB
      }));
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Prefetch de recursos críticos
  const prefetchResources = () => {
    const criticalRoutes = ['/search', '/glosario', '/favoritos'];
    
    criticalRoutes.forEach(route => {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = route;
      document.head.appendChild(link);
    });
  };

  // Limpiar cache si es necesario
  const clearCache = async () => {
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames.map(cacheName => caches.delete(cacheName))
      );
      window.location.reload();
    }
  };

  const getConnectionBadge = () => {
    if (!metrics.isOnline) {
      return <Badge variant="destructive" className="text-xs">Offline</Badge>;
    }

    switch (metrics.connectionType) {
      case '4g':
        return <Badge variant="default" className="text-xs">4G</Badge>;
      case '3g':
        return <Badge variant="secondary" className="text-xs">3G</Badge>;
      case '2g':
        return <Badge variant="outline" className="text-xs">2G</Badge>;
      case 'slow-2g':
        return <Badge variant="destructive" className="text-xs">2G Lento</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">Desconocido</Badge>;
    }
  };

  const getPerformanceScore = () => {
    let score = 100;
    
    // Penalizar tiempo de carga alto
    if (metrics.loadTime > 3000) score -= 30;
    else if (metrics.loadTime > 2000) score -= 20;
    else if (metrics.loadTime > 1000) score -= 10;
    
    // Penalizar conexiones lentas
    if (metrics.connectionType === 'slow-2g') score -= 40;
    else if (metrics.connectionType === '2g') score -= 25;
    else if (metrics.connectionType === '3g') score -= 10;
    
    // Penalizar si está offline
    if (!metrics.isOnline) score -= 50;
    
    return Math.max(0, score);
  };

  if (!showMetrics) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setShowMetrics(true)}
          className="rounded-full shadow-lg bg-background/80 backdrop-blur"
        >
          <Zap className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-80 max-w-[calc(100vw-2rem)]">
      <Card className="shadow-lg">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm flex items-center space-x-2">
              <Smartphone className="h-4 w-4" />
              <span>Rendimiento Móvil</span>
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowMetrics(false)}
              className="h-6 w-6"
            >
              ×
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          
          {/* Estado de conexión */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {metrics.isOnline ? (
                <Wifi className="h-4 w-4 text-green-600" />
              ) : (
                <WifiOff className="h-4 w-4 text-red-600" />
              )}
              <span className="text-sm">Conexión</span>
            </div>
            {getConnectionBadge()}
          </div>

          {/* Puntuación de rendimiento */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Puntuación</span>
              <span className="font-medium">{getPerformanceScore()}/100</span>
            </div>
            <Progress value={getPerformanceScore()} className="h-2" />
          </div>

          {/* Métricas detalladas */}
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="flex items-center space-x-1">
                <Clock className="h-3 w-3" />
                <span>Tiempo de carga</span>
              </span>
              <span>{metrics.loadTime.toFixed(0)}ms</span>
            </div>
            
            {metrics.memoryUsage && (
              <div className="flex justify-between">
                <span>Memoria JS</span>
                <span>{metrics.memoryUsage.toFixed(1)}MB</span>
              </div>
            )}
            
            <div className="flex justify-between">
              <span className="flex items-center space-x-1">
                <Download className="h-3 w-3" />
                <span>Datos estimados</span>
              </span>
              <span>{metrics.dataUsage.toFixed(1)}KB</span>
            </div>
          </div>

          {/* Acciones de optimización */}
          <div className="space-y-2">
            <Button
              variant="outline"
              size="sm"
              onClick={prefetchResources}
              className="w-full text-xs"
            >
              Precargar Recursos
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={clearCache}
              className="w-full text-xs"
            >
              Limpiar Cache
            </Button>
          </div>

          {/* Consejos */}
          <div className="text-xs text-muted-foreground space-y-1">
            {metrics.connectionType === 'slow-2g' && (
              <p>💡 Conexión lenta detectada. Usando modo optimizado.</p>
            )}
            {metrics.loadTime > 3000 && (
              <p>⚠️ Tiempo de carga alto. Considera limpiar cache.</p>
            )}
            {!metrics.isOnline && (
              <p>📱 Modo offline. Algunas funciones limitadas.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Hook para lazy loading de imágenes
export function useLazyLoading() {
  useEffect(() => {
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target as HTMLImageElement;
            if (img.dataset.src) {
              img.src = img.dataset.src;
              img.classList.remove('lazy');
              imageObserver.unobserve(img);
            }
          }
        });
      });

      // Observar todas las imágenes lazy
      const lazyImages = document.querySelectorAll('img[data-src]');
      lazyImages.forEach((img) => imageObserver.observe(img));

      return () => {
        lazyImages.forEach((img) => imageObserver.unobserve(img));
      };
    }
  }, []);
}

// Componente de imagen optimizada para móvil
interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  lazy?: boolean;
}

export function OptimizedImage({ src, alt, className, lazy = true }: OptimizedImageProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {lazy ? (
        <img
          data-src={src}
          alt={alt}
          className={`lazy transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setLoaded(true)}
        />
      ) : (
        <img
          src={src}
          alt={alt}
          className={`transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setLoaded(true)}
        />
      )}
      
      {!loaded && (
        <div className="absolute inset-0 bg-muted animate-pulse flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}
    </div>
  );
}