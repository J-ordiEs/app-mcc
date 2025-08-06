'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X, RotateCcw, Filter } from 'lucide-react';
import { useSearchFilters } from '@/hooks/use-search-filters';

export function SearchFilters() {
  const { searchFilters, updateFilter, clearFilters } = useSearchFilters();
  const [isExpanded, setIsExpanded] = useState(false);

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

  const getActiveFiltersCount = () => {
    return Object.values(searchFilters).filter(value => 
      value !== undefined && value !== null && value !== ""
    ).length;
  };

  const removeFilter = (key: keyof typeof searchFilters) => {
    updateFilter(key, null);
  };

  return (
    <div className="space-y-4">
      {/* Botón para expandir/contraer filtros */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2"
        >
          <Filter className="h-4 w-4" />
          Filtros
          {getActiveFiltersCount() > 0 && (
            <Badge variant="secondary" className="ml-2">
              {getActiveFiltersCount()}
            </Badge>
          )}
        </Button>
        
        {getActiveFiltersCount() > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
          >
            <RotateCcw className="h-4 w-4 mr-1" />
            Limpiar
          </Button>
        )}
      </div>

      {/* Filtros expandidos */}
      {isExpanded && (
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Filtros Avanzados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Marca */}
            <div className="space-y-2">
              <Label htmlFor="marca">Marca</Label>
              <Select 
                value={searchFilters.marca || "all"} 
                onValueChange={(value) => updateFilter('marca', value === "all" ? null : value)}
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
              <Label htmlFor="modelo">Modelo</Label>
              <Input
                id="modelo"
                placeholder="Ej: 208, C3, 308..."
                value={searchFilters.modelo || ""}
                onChange={(e) => updateFilter('modelo', e.target.value || null)}
              />
            </div>

            {/* Año */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="añoInicio">Año desde</Label>
                <Input
                  id="añoInicio"
                  type="number"
                  placeholder="2000"
                  value={searchFilters.añoInicio || ""}
                  onChange={(e) => updateFilter('añoInicio', 
                    e.target.value ? parseInt(e.target.value) : null
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="añoFin">Año hasta</Label>
                <Input
                  id="añoFin"
                  type="number"
                  placeholder="2024"
                  value={searchFilters.añoFin || ""}
                  onChange={(e) => updateFilter('añoFin', 
                    e.target.value ? parseInt(e.target.value) : null
                  )}
                />
              </div>
            </div>

            {/* Botones */}
            <div className="space-y-2">
              <Label>Número de botones</Label>
              <div className="flex flex-wrap gap-2">
                {botonesList.map((num) => (
                  <Button
                    key={num}
                    variant={searchFilters.botones === num ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateFilter('botones', 
                      searchFilters.botones === num ? null : num
                    )}
                  >
                    {num}
                  </Button>
                ))}
              </div>
            </div>

            {/* Chip Transponder */}
            <div className="space-y-2">
              <Label htmlFor="chipTransponder">Chip Transponder</Label>
              <Select 
                value={searchFilters.chipTransponder || "all"} 
                onValueChange={(value) => updateFilter('chipTransponder', value === "all" ? null : value)}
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

            {/* Compatibilidades */}
            <div className="space-y-4">
              <Label>Compatibilidad</Label>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="kd900"
                    checked={searchFilters.compatibilidadKd900 || false}
                    onCheckedChange={(checked) => 
                      updateFilter('compatibilidadKd900', checked || null)
                    }
                  />
                  <Label htmlFor="kd900">KD900</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="kdx2"
                    checked={searchFilters.compatibilidadKdX2 || false}
                    onCheckedChange={(checked) => 
                      updateFilter('compatibilidadKdX2', checked || null)
                    }
                  />
                  <Label htmlFor="kdx2">KD-X2</Label>
                </div>
              </div>
            </div>

            {/* Referencia Original */}
            <div className="space-y-2">
              <Label htmlFor="referenciaOriginal">Referencia Original</Label>
              <Input
                id="referenciaOriginal"
                placeholder="Ej: 1234567890"
                value={searchFilters.referenciaOriginal || ""}
                onChange={(e) => updateFilter('referenciaOriginal', e.target.value || null)}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filtros activos */}
      {getActiveFiltersCount() > 0 && (
        <div className="flex flex-wrap gap-2">
          {Object.entries(searchFilters).map(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
              return (
                <Badge key={key} variant="secondary" className="flex items-center gap-1">
                  {key}: {value.toString()}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-auto p-0 ml-1"
                    onClick={() => removeFilter(key as keyof typeof searchFilters)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              );
            }
            return null;
          })}
        </div>
      )}
    </div>
  );
} 