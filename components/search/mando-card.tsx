'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Heart, ExternalLink, Car, Calendar, Settings, Cpu } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useHoverAnimation } from '@/hooks/use-scroll-animation';
import { MandoImage } from '@/components/ui/optimized-image';
import { useRenderTimeSafe, useSlowConnection, useOptimizedImage } from '@/hooks/use-performance';
import { Mando } from '@/types';

interface MandoCardProps {
  mando: Mando;
  className?: string;
  showActions?: boolean;
}

export function MandoCard({ 
  mando, 
  className = "",
  showActions = true 
}: MandoCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  
  const { isHovered, hoverProps } = useHoverAnimation();
  const renderTime = useRenderTimeSafe();
  const isSlowConnection = useSlowConnection();
  const optimizedImageSrc = useOptimizedImage(mando.imagenUrl || '', isSlowConnection);

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFavorite(!isFavorite);
    
    // Animación de feedback
    const button = e.currentTarget as HTMLButtonElement;
    button.classList.add('animate-bounce-slow');
    setTimeout(() => {
      button.classList.remove('animate-bounce-slow');
    }, 600);
  };

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  const handleImageError = () => {
    setImageError(true);
    setImageLoaded(true);
  };

  return (
    <Link href={`/mandos/${mando.id}`} className="block">
      <Card 
        className={`
          group relative overflow-hidden
          card-animate transition-all duration-300 ease-out
          hover:shadow-xl hover:border-primary/20
          ${isHovered ? 'ring-2 ring-primary/10' : ''}
          ${className}
        `}
        {...hoverProps}
      >
        {/* Imagen del mando optimizada */}
        <div className="relative aspect-video bg-muted overflow-hidden">
          {mando.imagenUrl && !imageError ? (
            <MandoImage
              src={optimizedImageSrc}
              alt={`Mando ${mando.marca} ${mando.modelo}`}
              className={`
                transition-all duration-500 ease-out
                group-hover:scale-105
              `}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-muted/50">
              <Car className="h-12 w-12 text-muted-foreground/50" />
            </div>
          )}
          
          {/* Overlay con información rápida */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Badges de compatibilidad */}
          <div className="absolute top-2 left-2 flex flex-wrap gap-1">
            {mando.compatibilidadKd900 && (
              <Badge variant="secondary" className="text-xs bg-green-500/20 text-green-700 dark:text-green-400">
                KD900
              </Badge>
            )}
            {mando.compatibilidadKdX2 && (
              <Badge variant="secondary" className="text-xs bg-blue-500/20 text-blue-700 dark:text-blue-400">
                KD-X2
              </Badge>
            )}
          </div>

          {/* Botón de favorito */}
          {showActions && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleFavorite}
              className={`
                absolute top-2 right-2 h-8 w-8 p-0
                bg-background/80 backdrop-blur-sm
                hover:bg-destructive/10 hover:text-destructive
                transition-all duration-200
                ${isFavorite ? 'text-destructive' : 'text-muted-foreground'}
              `}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
            </Button>
          )}
        </div>

        {/* Contenido de la card */}
        <CardContent className="p-4 space-y-3">
          {/* Título principal */}
          <div className="space-y-1">
            <h3 className="font-semibold text-lg leading-tight group-hover:text-primary transition-colors">
              {mando.marca} {mando.modelo}
            </h3>
            <p className="text-sm text-muted-foreground">
              {mando.añoInicio}
              {mando.añoFin && mando.añoFin !== mando.añoInicio && ` - ${mando.añoFin}`}
            </p>
          </div>

          {/* Especificaciones técnicas */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-1 text-muted-foreground">
                <Settings className="h-3 w-3" />
                <span>Botones:</span>
              </div>
              <span className="font-medium">{mando.botones}</span>
            </div>
            
            {mando.chipTransponder && (
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-1 text-muted-foreground">
                  <Cpu className="h-3 w-3" />
                  <span>Chip:</span>
                </div>
                <span className="font-medium">{mando.chipTransponder}</span>
              </div>
            )}
          </div>

          {/* Referencia original */}
          {mando.referenciaOriginal && (
            <div className="pt-2 border-t border-border/50">
              <p className="text-xs text-muted-foreground">
                Ref: <span className="font-mono font-medium">{mando.referenciaOriginal}</span>
              </p>
            </div>
          )}

          {/* Códigos de glosario */}
          {mando.glosarioCodes && (
            <div className="pt-2 border-t border-border/50">
              <p className="text-xs text-muted-foreground">
                Códigos: <span className="font-medium">{mando.glosarioCodes}</span>
              </p>
            </div>
          )}
        </CardContent>

        {/* Footer con acciones */}
        {showActions && (
          <div className="px-4 pb-4">
            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                size="sm"
                className="btn-animate text-xs"
              >
                Ver detalles
                <ExternalLink className="h-3 w-3 ml-1" />
              </Button>
              
              <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <span>{mando.añoInicio}</span>
              </div>
            </div>
          </div>
        )}

        {/* Indicador de hover */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out" />
      </Card>
    </Link>
  );
}

// Componente de skeleton para MandoCard
export function MandoCardSkeleton() {
  return (
    <Card className="overflow-hidden animate-pulse">
      <div className="aspect-video bg-muted" />
      <CardContent className="p-4 space-y-3">
        <div className="space-y-2">
          <div className="h-5 bg-muted rounded w-3/4" />
          <div className="h-4 bg-muted rounded w-1/2" />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between">
            <div className="h-4 bg-muted rounded w-20" />
            <div className="h-4 bg-muted rounded w-8" />
          </div>
          <div className="flex justify-between">
            <div className="h-4 bg-muted rounded w-16" />
            <div className="h-4 bg-muted rounded w-12" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Componente de card compacta para listas
export function MandoCardCompact({ mando }: { mando: Mando }) {
  const { isHovered, hoverProps } = useHoverAnimation();

  return (
    <Link href={`/mandos/${mando.id}`} className="block">
      <div 
        className={`
          p-3 border rounded-lg transition-all duration-200 ease-out
          hover:bg-accent hover:border-primary/20
          ${isHovered ? 'shadow-md' : ''}
        `}
        {...hoverProps}
      >
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <h4 className="font-medium truncate">
              {mando.marca} {mando.modelo}
            </h4>
            <p className="text-sm text-muted-foreground">
              {mando.añoInicio} • {mando.botones} botones
            </p>
          </div>
          
          <div className="flex items-center space-x-2 ml-3">
            {mando.compatibilidadKd900 && (
              <Badge variant="secondary" className="text-xs">
                KD900
              </Badge>
            )}
            {mando.compatibilidadKdX2 && (
              <Badge variant="secondary" className="text-xs">
                KD-X2
              </Badge>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}