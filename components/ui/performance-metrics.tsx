'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RefreshCw, Zap, Clock, Database } from 'lucide-react';
import { useWebVitals, useViewportSize, useSlowConnection } from '@/hooks/use-performance';
import { searchCache, dashboardCache, userCache } from '@/lib/cache-manager';

export function PerformanceMetrics() {
  const [isVisible, setIsVisible] = useState(false);
  const [cacheStats, setCacheStats] = useState({
    search: { total: 0, valid: 0, expired: 0 },
    dashboard: { total: 0, valid: 0, expired: 0 },
    user: { total: 0, valid: 0, expired: 0 },
  });

  const webVitals = useWebVitals();
  const viewport = useViewportSize();
  const isSlowConnection = useSlowConnection();

  useEffect(() => {
    // Solo mostrar en desarrollo
    if (process.env.NODE_ENV === 'development') {
      setIsVisible(true);
    }
  }, []);

  useEffect(() => {
    const updateCacheStats = () => {
      setCacheStats({
        search: searchCache.getStats(),
        dashboard: dashboardCache.getStats(),
        user: userCache.getStats(),
      });
    };

    updateCacheStats();
    const interval = setInterval(updateCacheStats, 5000);
    return () => clearInterval(interval);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Card className="w-80 bg-background/95 backdrop-blur-sm border-2">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Zap className="h-4 w-4 text-yellow-500" />
            Métricas de Rendimiento
            <Badge variant="secondary" className="text-xs">
              DEV
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          {/* Web Vitals */}
          <div className="space-y-1">
            <h4 className="font-medium text-muted-foreground">Web Vitals</h4>
            <div className="grid grid-cols-2 gap-1">
              <div className="flex justify-between">
                <span>FCP:</span>
                <Badge variant={webVitals.fcp < 1800 ? "default" : "destructive"} className="text-xs">
                  {Math.round(webVitals.fcp)}ms
                </Badge>
              </div>
              <div className="flex justify-between">
                <span>LCP:</span>
                <Badge variant={webVitals.lcp < 2500 ? "default" : "destructive"} className="text-xs">
                  {Math.round(webVitals.lcp)}ms
                </Badge>
              </div>
              <div className="flex justify-between">
                <span>FID:</span>
                <Badge variant={webVitals.fid < 100 ? "default" : "destructive"} className="text-xs">
                  {Math.round(webVitals.fid)}ms
                </Badge>
              </div>
              <div className="flex justify-between">
                <span>CLS:</span>
                <Badge variant={webVitals.cls < 0.1 ? "default" : "destructive"} className="text-xs">
                  {webVitals.cls.toFixed(3)}
                </Badge>
              </div>
            </div>
          </div>

          {/* Viewport */}
          <div className="space-y-1">
            <h4 className="font-medium text-muted-foreground">Viewport</h4>
            <div className="flex justify-between">
              <span>Size:</span>
              <span className="text-muted-foreground">
                {viewport.width}×{viewport.height}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Connection:</span>
              <Badge variant={isSlowConnection ? "destructive" : "default"} className="text-xs">
                {isSlowConnection ? "Slow" : "Fast"}
              </Badge>
            </div>
          </div>

          {/* Cache Stats */}
          <div className="space-y-1">
            <h4 className="font-medium text-muted-foreground">Cache</h4>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Search:</span>
                <span className="text-muted-foreground">
                  {cacheStats.search.valid}/{cacheStats.search.total}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Dashboard:</span>
                <span className="text-muted-foreground">
                  {cacheStats.dashboard.valid}/{cacheStats.dashboard.total}
                </span>
              </div>
              <div className="flex justify-between">
                <span>User:</span>
                <span className="text-muted-foreground">
                  {cacheStats.user.valid}/{cacheStats.user.total}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2 border-t">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                searchCache.clear();
                dashboardCache.clear();
                userCache.clear();
              }}
              className="text-xs"
            >
              <RefreshCw className="h-3 w-3 mr-1" />
              Clear Cache
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsVisible(false)}
              className="text-xs"
            >
              Hide
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 