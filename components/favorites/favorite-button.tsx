"use client";

import { useState } from "react";
import { Heart, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useFavorites } from "@/hooks/use-favorites";
import { Mando } from "@/types";

interface FavoriteButtonProps {
  mando: Mando;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

export function FavoriteButton({ 
  mando, 
  size = "md", 
  showLabel = false, 
  className 
}: FavoriteButtonProps) {
  const { isFavorited, toggleFavorite, loading } = useFavorites();
  const [isToggling, setIsToggling] = useState(false);

  const favorited = isFavorited(mando.id);

  const handleToggle = async () => {
    if (loading || isToggling) return;
    
    setIsToggling(true);
    try {
      toggleFavorite(mando);
    } finally {
      setIsToggling(false);
    }
  };

  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-9 w-9", 
    lg: "h-10 w-10"
  };

  const iconSizes = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-5 w-5"
  };

  const buttonContent = (
    <Button
      variant={favorited ? "default" : "outline"}
      size={showLabel ? "sm" : "icon"}
      onClick={handleToggle}
      disabled={loading || isToggling}
      className={`${showLabel ? "" : sizeClasses[size]} ${
        favorited 
          ? "bg-red-500 hover:bg-red-600 border-red-500" 
          : "hover:bg-red-50 hover:border-red-200 hover:text-red-600"
      } transition-colors ${className}`}
    >
      {isToggling ? (
        <Loader2 className={`${iconSizes[size]} animate-spin`} />
      ) : (
        <Heart 
          className={`${iconSizes[size]} ${
            favorited ? "fill-current text-white" : ""
          }`} 
        />
      )}
      {showLabel && (
        <span className="ml-2">
          {favorited ? "Quitar favorito" : "Agregar a favoritos"}
        </span>
      )}
    </Button>
  );

  if (showLabel) {
    return buttonContent;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {buttonContent}
        </TooltipTrigger>
        <TooltipContent>
          <p>
            {favorited ? "Quitar de favoritos" : "Agregar a favoritos"}
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// Componente simplificado para mostrar solo el icono con contador
export function FavoriteIndicator({ count, className }: { 
  count: number; 
  className?: string;
}) {
  if (count === 0) return null;

  return (
    <div className={`flex items-center gap-1 text-sm text-muted-foreground ${className}`}>
      <Heart className="h-3 w-3 fill-red-500 text-red-500" />
      <span>{count}</span>
    </div>
  );
}