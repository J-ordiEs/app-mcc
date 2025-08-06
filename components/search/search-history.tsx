"use client";

import { useState } from "react";
import { Clock, X, RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useSearchHistory, SearchHistoryEntry } from "@/hooks/use-search-history";
import { SearchFilters } from "./filter-panel";

interface SearchHistoryProps {
  onSearchSelect: (query: string, filters: SearchFilters) => void;
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

export function SearchHistory({ onSearchSelect, isOpen, onClose, className }: SearchHistoryProps) {
  const { history, removeFromHistory, clearHistory, getHistorySummary, formatTimestamp } = useSearchHistory();
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  if (!isOpen || history.length === 0) {
    return null;
  }

  const handleSearchSelect = (entry: SearchHistoryEntry) => {
    onSearchSelect(entry.query, entry.filters);
    onClose();
  };

  const handleRemove = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    removeFromHistory(id);
  };

  const handleClearAll = () => {
    if (showConfirmClear) {
      clearHistory();
      setShowConfirmClear(false);
      onClose();
    } else {
      setShowConfirmClear(true);
    }
  };

  return (
    <Card className={`absolute top-full left-0 right-0 mt-2 z-50 ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Búsquedas Recientes
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearAll}
              className="text-muted-foreground hover:text-destructive"
            >
              <RotateCcw className="h-4 w-4 mr-1" />
              {showConfirmClear ? "¿Confirmar?" : "Limpiar"}
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {history.map((entry, index) => (
            <div key={entry.id}>
              <div
                className="flex items-start justify-between p-3 rounded-lg border hover:bg-muted/50 cursor-pointer transition-colors group"
                onClick={() => handleSearchSelect(entry)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Search className="h-3 w-3 text-muted-foreground shrink-0" />
                    <p className="text-sm font-medium truncate">
                      {getHistorySummary(entry)}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{formatTimestamp(entry.timestamp)}</span>
                    {entry.resultsCount !== undefined && (
                      <>
                        <span>•</span>
                        <span>{entry.resultsCount} resultados</span>
                      </>
                    )}
                  </div>

                  {/* Show active filters as badges */}
                  {Object.keys(entry.filters).length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {Object.entries(entry.filters).map(([key, value]) => {
                        if (value === undefined || value === null || value === "") return null;
                        
                        const displayValue = typeof value === 'boolean' 
                          ? (key === 'compatibilidadKd900' ? 'KD900' : 'KD-X2')
                          : String(value);
                        
                        const displayKey = key === 'añoInicio' ? 'Desde' :
                                         key === 'añoFin' ? 'Hasta' :
                                         key === 'botones' ? 'Botones' :
                                         key === 'chipTransponder' ? 'Chip' :
                                         key === 'referenciaOriginal' ? 'Ref.' :
                                         key.charAt(0).toUpperCase() + key.slice(1);

                        return (
                          <Badge key={key} variant="secondary" className="text-xs">
                            {displayKey}: {displayValue}
                          </Badge>
                        );
                      })}
                    </div>
                  )}
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 shrink-0"
                  onClick={(e) => handleRemove(entry.id, e)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
              
              {index < history.length - 1 && <Separator className="my-2" />}
            </div>
          ))}
        </div>

        {history.length === 0 && (
          <div className="text-center py-6 text-muted-foreground">
            <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No hay búsquedas recientes</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Componente simplificado para mostrar solo como lista
export function SearchHistoryList({ onSearchSelect, className }: {
  onSearchSelect: (query: string, filters: SearchFilters) => void;
  className?: string;
}) {
  const { history, getHistorySummary, formatTimestamp } = useSearchHistory();

  if (history.length === 0) {
    return (
      <div className={`text-center py-4 text-muted-foreground ${className}`}>
        <Clock className="h-6 w-6 mx-auto mb-2 opacity-50" />
        <p className="text-sm">No hay búsquedas recientes</p>
      </div>
    );
  }

  return (
    <div className={`space-y-1 ${className}`}>
      {history.slice(0, 5).map((entry) => (
        <Button
          key={entry.id}
          variant="ghost"
          className="w-full justify-start h-auto p-2 text-left"
          onClick={() => onSearchSelect(entry.query, entry.filters)}
        >
          <Clock className="h-3 w-3 mr-2 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm truncate">{getHistorySummary(entry)}</p>
            <p className="text-xs text-muted-foreground">
              {formatTimestamp(entry.timestamp)}
            </p>
          </div>
        </Button>
      ))}
    </div>
  );
}