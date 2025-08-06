"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, Tag } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";

interface GlosarioEntryData {
  id: string;
  codigo: string;
  descripcion: string;
  detalles?: string | null;
  mandosAfectados: string[];
  categoria: string;
  ejemplos?: string[];
  referencias?: string[];
}

interface GlosarioEntryProps {
  entry: GlosarioEntryData;
  showMandosLinks?: boolean;
  expandedByDefault?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const CATEGORIA_COLORS = {
  "Codigos de Programacion": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  "Chips y Transponders": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  "Herramientas": "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  "Sistemas": "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
  "Procedimientos": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  "Referencias": "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
};

export function GlosarioEntry({
  entry,
  showMandosLinks = true,
  expandedByDefault = false,
  size = "md",
  className = ""
}: GlosarioEntryProps) {
  const [isExpanded, setIsExpanded] = useState(expandedByDefault);

  const categoriaColor = CATEGORIA_COLORS[entry.categoria as keyof typeof CATEGORIA_COLORS] || 
                        CATEGORIA_COLORS["Referencias"];

  const cardSize = {
    sm: "text-sm",
    md: "",
    lg: "text-lg"
  };

  const headerSize = {
    sm: "text-base",
    md: "text-lg", 
    lg: "text-xl"
  };

  return (
    <Card className={`transition-all duration-200 hover:shadow-md ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 space-y-2">
            {/* Título y código */}
            <CardTitle className={`font-mono ${headerSize[size]}`}>
              {entry.codigo}
            </CardTitle>
            
            {/* Descripción breve */}
            <p className={`text-muted-foreground ${cardSize[size]}`}>
              {entry.descripcion}
            </p>
            
            {/* Categoría */}
            <Badge 
              variant="secondary" 
              className={`${categoriaColor} text-xs`}
            >
              <Tag className="w-3 h-3 mr-1" />
              {entry.categoria}
            </Badge>
          </div>

          {/* Botón expandir/contraer */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="shrink-0"
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </Button>
        </div>

        {/* Información expandida */}
        {isExpanded && (
          <>
            <Separator className="my-3" />
            <CardContent className="p-0 space-y-4">
              {/* Detalles completos */}
              {entry.detalles && (
                <div>
                  <h4 className="font-semibold text-sm mb-2">Detalles</h4>
                  <p className={`text-muted-foreground leading-relaxed ${cardSize[size]}`}>
                    {entry.detalles}
                  </p>
                </div>
              )}

              {/* Ejemplos si existen */}
              {entry.ejemplos && entry.ejemplos.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm mb-2">Ejemplos</h4>
                  <ul className={`space-y-1 text-muted-foreground ${cardSize[size]}`}>
                    {entry.ejemplos.map((ejemplo, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span>{ejemplo}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Referencias externas */}
              {entry.referencias && entry.referencias.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm mb-2">Referencias</h4>
                  <div className="flex flex-wrap gap-2">
                    {entry.referencias.map((referencia, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        asChild
                        className="h-7 px-2 text-xs"
                      >
                        <a href={referencia} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Ver referencia
                        </a>
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Mandos afectados */}
              {showMandosLinks && entry.mandosAfectados.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm mb-2">
                    Mandos relacionados ({entry.mandosAfectados.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {entry.mandosAfectados.map((mandoId) => (
                      <Button
                        key={mandoId}
                        variant="outline"
                        size="sm"
                        asChild
                        className="h-7 px-2 text-xs"
                      >
                        <Link href={`/mandos/${mandoId}`}>
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Ver mando
                        </Link>
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </>
        )}
      </CardHeader>
    </Card>
  );
}

export type { GlosarioEntryData, GlosarioEntryProps };