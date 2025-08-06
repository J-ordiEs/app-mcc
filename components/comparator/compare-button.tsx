"use client";

import { useState } from "react";
import { Scale, Plus, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useMandoComparator } from "@/hooks/use-mando-comparator";
import { Mando } from "@/types";
import { cn } from "@/lib/utils";

interface CompareButtonProps {
  mando: Mando;
  variant?: "default" | "outline" | "ghost" | "icon";
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  className?: string;
}

export function CompareButton({
  mando,
  variant = "outline",
  size = "sm",
  showText = true,
  className
}: CompareButtonProps) {
  const {
    isInComparator,
    addToComparator,
    removeFromComparator,
    canAddMore,
    count,
    maxItems
  } = useMandoComparator();

  const [isAnimating, setIsAnimating] = useState(false);
  const inComparator = isInComparator(mando.id);

  const handleClick = async () => {
    setIsAnimating(true);
    
    if (inComparator) {
      removeFromComparator(mando.id);
    } else if (canAddMore()) {
      addToComparator(mando);
    }

    // Animación feedback
    setTimeout(() => setIsAnimating(false), 300);
  };

  const getButtonText = () => {
    if (inComparator) {
      return "En comparador";
    }
    if (!canAddMore()) {
      return "Comparador lleno";
    }
    return "Comparar";
  };

  const getTooltipText = () => {
    if (inComparator) {
      return "Quitar del comparador";
    }
    if (!canAddMore()) {
      return `Comparador lleno (${count}/${maxItems}). Quita un mando para agregar otro.`;
    }
    return `Agregar al comparador (${count}/${maxItems})`;
  };

  const getIcon = () => {
    if (isAnimating && inComparator) {
      return <Check className="h-4 w-4" />;
    }
    if (inComparator) {
      return <X className="h-4 w-4" />;
    }
    if (!canAddMore()) {
      return <Scale className="h-4 w-4" />;
    }
    return <Plus className="h-4 w-4" />;
  };

  const buttonSize = {
    sm: "h-8 px-2 text-xs",
    md: "h-9 px-3 text-sm", 
    lg: "h-10 px-4 text-base"
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={inComparator ? "default" : variant}
            size="sm"
            onClick={handleClick}
            disabled={!inComparator && !canAddMore()}
            className={cn(
              buttonSize[size],
              "transition-all duration-200",
              inComparator && "bg-primary text-primary-foreground",
              !canAddMore() && !inComparator && "opacity-50 cursor-not-allowed",
              isAnimating && "scale-95",
              className
            )}
          >
            <div className="flex items-center gap-1.5">
              {getIcon()}
              {showText && (
                <span className="truncate">
                  {getButtonText()}
                </span>
              )}
            </div>
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{getTooltipText()}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}