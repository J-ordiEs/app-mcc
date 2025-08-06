"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { RotateCcw, Filter } from "lucide-react";
import { SearchFilters } from "@/types";

interface FilterPanelProps {
  onFiltersChange: (filters: SearchFilters) => void;
  initialFilters?: SearchFilters;
  className?: string;
}

export function FilterPanel({ onFiltersChange, initialFilters = {}, className }: FilterPanelProps) {
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);

  const marcas = [
    "Citroën", "DS", "Peugeot", "Opel", "Vauxhall", "Fiat", 
    "Alfa Romeo", "Lancia", "Jeep", "Dodge", "Chrysler"
  ];

  const chips = [
    "PCF7936", "PCF7937", "PCF7938", "PCF7939", "PCF7941", 
    "PCF7942", "PCF7943", "PCF7945", "PCF7946", "PCF7947",
    "PCF7961", "HiTag2", "Texas Crypto", "Megamos Crypto"
  ];

  const botonesList = [1, 2, 3, 4, 5, 6];

  const updateFilter = (key: keyof SearchFilters, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const clearFilters = () => {
    const emptyFilters = {};
    setFilters(emptyFilters);
    onFiltersChange(emptyFilters);
  };

  const getActiveFiltersCount = () => {
    return Object.values(filters).filter(value => 
      value !== undefined && value !== null && value !== ""
    ).length;
  };

  const removeFilter = (key: keyof SearchFilters) => {
    const newFilters = { ...filters };
    delete newFilters[key];
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  return (
    <Card className={className}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Filtros Avanzados</CardTitle>
          <div className="flex items-center gap-2">
            {getActiveFiltersCount() > 0 && (
              <Badge variant="secondary">
                {getActiveFiltersCount()} activos
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              disabled={getActiveFiltersCount() === 0}
            >
              <RotateCcw className="h-4 w-4 mr-1" />
              Limpiar
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Marca */}
        <div className="space-y-2">
          <Label>Marca</Label>
          <Select 
            value={filters.marca || "all"} 
            onValueChange={(value) => updateFilter('marca', value === "all" ? undefined : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar marca" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las marcas</SelectItem>
              {marcas.map((marca) => (
                <SelectItem key={marca} value={marca}>
                  {marca}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Modelo */}
        <div className="space-y-2">
          <Label>Modelo</Label>
          <input
            type="text"
            placeholder="Buscar modelo..."
            value={filters.modelo || ""}
            onChange={(e) => updateFilter('modelo', e.target.value || undefined)}
            className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
          />
        </div>

        {/* Año Inicio */}
        <div className="space-y-2">
          <Label>Año Inicio</Label>
          <input
            type="number"
            placeholder="Año mínimo..."
            value={filters.añoInicio || ""}
            onChange={(e) => updateFilter('añoInicio', e.target.value ? parseInt(e.target.value) : undefined)}
            className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
          />
        </div>

        {/* Año Fin */}
        <div className="space-y-2">
          <Label>Año Fin</Label>
          <input
            type="number"
            placeholder="Año máximo..."
            value={filters.añoFin || ""}
            onChange={(e) => updateFilter('añoFin', e.target.value ? parseInt(e.target.value) : undefined)}
            className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
          />
        </div>

        {/* Botones */}
        <div className="space-y-2">
          <Label>Número de Botones</Label>
          <Select 
            value={filters.botones?.toString() || "all"} 
            onValueChange={(value) => updateFilter('botones', value === "all" ? undefined : parseInt(value))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar botones" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Cualquier número</SelectItem>
              {botonesList.map((num) => (
                <SelectItem key={num} value={num.toString()}>
                  {num} botón{num !== 1 ? 'es' : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Chip Transponder */}
        <div className="space-y-2">
          <Label>Chip Transponder</Label>
          <Select 
            value={filters.chipTransponder || "all"} 
            onValueChange={(value) => updateFilter('chipTransponder', value === "all" ? undefined : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar chip" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los chips</SelectItem>
              {chips.map((chip) => (
                <SelectItem key={chip} value={chip}>
                  {chip}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Compatibilidad KD900 */}
        <div className="space-y-2">
          <Label>Compatibilidad KD900</Label>
          <Select 
            value={filters.compatibilidadKd900?.toString() || "all"} 
            onValueChange={(value) => updateFilter('compatibilidadKd900', value === "all" ? undefined : value === "true")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar compatibilidad" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Cualquier compatibilidad</SelectItem>
              <SelectItem value="true">Compatible</SelectItem>
              <SelectItem value="false">No compatible</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Compatibilidad KDX2 */}
        <div className="space-y-2">
          <Label>Compatibilidad KDX2</Label>
          <Select 
            value={filters.compatibilidadKdX2?.toString() || "all"} 
            onValueChange={(value) => updateFilter('compatibilidadKdX2', value === "all" ? undefined : value === "true")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar compatibilidad" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Cualquier compatibilidad</SelectItem>
              <SelectItem value="true">Compatible</SelectItem>
              <SelectItem value="false">No compatible</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Referencia Original */}
        <div className="space-y-2">
          <Label>Referencia Original</Label>
          <input
            type="text"
            placeholder="Buscar referencia..."
            value={filters.referenciaOriginal || ""}
            onChange={(e) => updateFilter('referenciaOriginal', e.target.value || undefined)}
            className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
          />
        </div>
      </CardContent>
    </Card>
  );
}