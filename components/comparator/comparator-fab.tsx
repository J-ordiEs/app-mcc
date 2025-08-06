"use client";

import { Scale, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMandoComparator } from "@/hooks/use-mando-comparator";
import { cn } from "@/lib/utils";

interface ComparatorFabProps {
  className?: string;
}

export function ComparatorFab({ className }: ComparatorFabProps) {
  const { count, mandos, openComparator } = useMandoComparator();

  // No mostrar si no hay mandos en el comparador
  if (count === 0) {
    return null;
  }

  return (
    <div className={cn(
      "fixed bottom-6 right-6 z-50 transition-all duration-300",
      className
    )}>
      <Button
        onClick={openComparator}
        size="lg"
        className="relative h-14 px-6 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 bg-primary hover:bg-primary/90"
      >
        <div className="flex items-center gap-3">
          <Scale className="h-5 w-5" />
          <div className="flex flex-col items-start">
            <span className="text-sm font-medium">Comparar</span>
            <span className="text-xs opacity-90">
              {count} mando{count !== 1 ? 's' : ''}
            </span>
          </div>
          <Eye className="h-4 w-4 opacity-75" />
        </div>
        
        {/* Badge con número */}
        <Badge 
          variant="secondary" 
          className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 flex items-center justify-center bg-background text-foreground border-2 border-primary"
        >
          {count}
        </Badge>
      </Button>
    </div>
  );
}