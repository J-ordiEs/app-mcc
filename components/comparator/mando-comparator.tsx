"use client";

import { X, Scale, ArrowRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useMandoComparator } from "@/hooks/use-mando-comparator";
import { Mando } from "@/types";
import Link from "next/link";

interface MandoComparatorProps {
  className?: string;
}

export function MandoComparator({ className }: MandoComparatorProps) {
  const {
    mandos,
    isOpen,
    closeComparator,
    removeFromComparator,
    clearComparator
  } = useMandoComparator();

  if (!isOpen || mandos.length === 0) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeComparator()}>
      <DialogContent className="max-w-7xl max-h-[90vh] p-0">
        <DialogHeader className="p-6 pb-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5" />
              Comparador de Mandos ({mandos.length}/3)
            </DialogTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={clearComparator}
                className="text-xs"
              >
                Limpiar todo
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={closeComparator}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="max-h-[80vh] overflow-y-auto">
          <div className="p-6 pt-4">
            <div className={`grid gap-6 ${
              mandos.length === 1 ? 'grid-cols-1 max-w-2xl mx-auto' :
              mandos.length === 2 ? 'grid-cols-1 lg:grid-cols-2' :
              'grid-cols-1 lg:grid-cols-3'
            }`}>
              {mandos.map((mando, index) => (
                <ComparisonCard
                  key={mando.id}
                  mando={mando}
                  position={index + 1}
                  onRemove={() => removeFromComparator(mando.id)}
                />
              ))}
            </div>

            {/* Comparison Summary */}
            {mandos.length >= 2 && (
              <div className="mt-8 pt-6 border-t">
                <h3 className="text-lg font-semibold mb-4">Resumen de Comparación</h3>
                <ComparisonTable mandos={mandos} />
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface ComparisonCardProps {
  mando: Mando;
  position: number;
  onRemove: () => void;
}

function ComparisonCard({ mando, position, onRemove }: ComparisonCardProps) {
  return (
    <Card className="h-fit">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                #{position}
              </Badge>
              <CardTitle className="text-lg">{mando.marca}</CardTitle>
            </div>
            <p className="text-muted-foreground font-medium">
              {mando.modelo}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="text-muted-foreground hover:text-destructive h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Información básica */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Año:</span>
            <span className="font-medium">
              {mando.añoInicio === mando.añoFin ? 
                mando.añoInicio : 
                `${mando.añoInicio} - ${mando.añoFin}`
              }
            </span>
          </div>
          
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Botones:</span>
            <span className="font-medium">{mando.botones}</span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Chip:</span>
            <span className="font-medium">{mando.chipTransponder}</span>
          </div>

          {mando.referenciaOriginal && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Referencia:</span>
              <span className="font-medium text-xs font-mono">
                {mando.referenciaOriginal}
              </span>
            </div>
          )}
        </div>

        <Separator />

        {/* Compatibilidad */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Compatibilidad</h4>
          <div className="flex flex-wrap gap-1">
            {mando.compatibilidadKd900 && (
              <Badge variant="secondary" className="text-xs">KD900</Badge>
            )}
            {mando.compatibilidadKdX2 && (
              <Badge variant="secondary" className="text-xs">KD-X2</Badge>
            )}
            {!mando.compatibilidadKd900 && !mando.compatibilidadKdX2 && (
              <span className="text-xs text-muted-foreground">Sin información</span>
            )}
          </div>
        </div>

        <Separator />

        {/* Acciones */}
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm" className="flex-1">
            <Link href={`/mandos/${mando.id}`}>
              <ExternalLink className="h-4 w-4 mr-1" />
              Ver detalle
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

interface ComparisonTableProps {
  mandos: Mando[];
}

function ComparisonTable({ mandos }: ComparisonTableProps) {
  const fields = [
    { key: 'marca', label: 'Marca' },
    { key: 'modelo', label: 'Modelo' },
    { key: 'años', label: 'Años' },
    { key: 'botones', label: 'Botones' },
    { key: 'chipTransponder', label: 'Chip' },
    { key: 'compatibilidad', label: 'Compatibilidad' }
  ];

  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="bg-muted/50">
        <div className="grid grid-cols-4 gap-4 p-3">
          <div className="font-medium text-sm">Característica</div>
          {mandos.map((mando, index) => (
            <div key={mando.id} className="font-medium text-sm text-center">
              {mando.marca} {mando.modelo}
            </div>
          ))}
        </div>
      </div>
      
      {fields.map((field, index) => (
        <div key={field.key} className={`grid grid-cols-4 gap-4 p-3 ${
          index % 2 === 0 ? 'bg-background' : 'bg-muted/25'
        }`}>
          <div className="text-sm text-muted-foreground font-medium">
            {field.label}
          </div>
          {mandos.map((mando) => (
            <div key={mando.id} className="text-sm text-center">
              {field.key === 'años' ? (
                mando.añoInicio === mando.añoFin ? 
                  mando.añoInicio : 
                  `${mando.añoInicio}-${mando.añoFin}`
              ) : field.key === 'compatibilidad' ? (
                <div className="flex flex-wrap gap-1 justify-center">
                  {mando.compatibilidadKd900 && (
                    <Badge variant="secondary" className="text-xs">KD900</Badge>
                  )}
                  {mando.compatibilidadKdX2 && (
                    <Badge variant="secondary" className="text-xs">KD-X2</Badge>
                  )}
                  {!mando.compatibilidadKd900 && !mando.compatibilidadKdX2 && (
                    <span className="text-xs text-muted-foreground">-</span>
                  )}
                </div>
              ) : (
                (mando as any)[field.key] || '-'
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}