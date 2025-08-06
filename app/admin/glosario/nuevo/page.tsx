"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft, BookOpen, Save, Shield, Loader2, Plus, X } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import Link from "next/link";

interface GlosarioFormData {
  codigo: string;
  descripcion: string;
  detalles: string;
  categoria: string;
  ejemplos: string[];
  referencias: string[];
  mandosAfectados: string[];
}

const CATEGORIAS = [
  "Codigos de Programacion", 
  "Chips y Transponders",
  "Herramientas",
  "Sistemas",
  "Procedimientos",
  "Referencias"
];

export default function NuevaEntradaGlosario() {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<GlosarioFormData>({
    codigo: "",
    descripcion: "",
    detalles: "",
    categoria: "Referencias",
    ejemplos: [],
    referencias: [],
    mandosAfectados: [],
  });

  // Estados para inputs temporales
  const [newEjemplo, setNewEjemplo] = useState("");
  const [newReferencia, setNewReferencia] = useState("");
  const [newMandoAfectado, setNewMandoAfectado] = useState("");

  // Verificar permisos
  if (!session || session.user.role !== "ADMINISTRADOR") {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <Shield className="mx-auto h-12 w-12 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-bold">Acceso Denegado</h1>
          <p className="text-muted-foreground">No tienes permisos para crear entradas de glosario.</p>
        </div>
      </div>
    );
  }

  const handleInputChange = (field: keyof GlosarioFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addEjemplo = () => {
    if (newEjemplo.trim()) {
      setFormData(prev => ({
        ...prev,
        ejemplos: [...prev.ejemplos, newEjemplo.trim()]
      }));
      setNewEjemplo("");
    }
  };

  const removeEjemplo = (index: number) => {
    setFormData(prev => ({
      ...prev,
      ejemplos: prev.ejemplos.filter((_, i) => i !== index)
    }));
  };

  const addReferencia = () => {
    if (newReferencia.trim()) {
      setFormData(prev => ({
        ...prev,
        referencias: [...prev.referencias, newReferencia.trim()]
      }));
      setNewReferencia("");
    }
  };

  const removeReferencia = (index: number) => {
    setFormData(prev => ({
      ...prev,
      referencias: prev.referencias.filter((_, i) => i !== index)
    }));
  };

  const addMandoAfectado = () => {
    if (newMandoAfectado.trim()) {
      setFormData(prev => ({
        ...prev,
        mandosAfectados: [...prev.mandosAfectados, newMandoAfectado.trim()]
      }));
      setNewMandoAfectado("");
    }
  };

  const removeMandoAfectado = (index: number) => {
    setFormData(prev => ({
      ...prev,
      mandosAfectados: prev.mandosAfectados.filter((_, i) => i !== index)
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.codigo.trim()) {
      toast.error("El código es requerido");
      return false;
    }
    if (!formData.descripcion.trim()) {
      toast.error("La descripción es requerida");
      return false;
    }
    if (!formData.categoria) {
      toast.error("La categoría es requerida");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      setLoading(true);

      const submitData = {
        codigo: formData.codigo.trim(),
        descripcion: formData.descripcion.trim(),
        detalles: formData.detalles.trim() || null,
        categoria: formData.categoria,
        ejemplos: formData.ejemplos,
        referencias: formData.referencias,
        mandosAfectados: formData.mandosAfectados,
      };

      const response = await fetch("/api/glosario", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submitData),
      });

      const result = await response.json();

      if (result.success) {
        toast.success("Entrada de glosario creada exitosamente");
        router.push("/admin/glosario");
      } else {
        toast.error(result.message || "Error al crear la entrada de glosario");
      }
    } catch (error) {
      console.error("Error creating glosario entry:", error);
      toast.error("Error al crear la entrada de glosario");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/admin/glosario">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <BookOpen className="h-8 w-8" />
            Nueva Entrada de Glosario
          </h1>
          <p className="text-muted-foreground">
            Agregar una nueva entrada al glosario técnico
          </p>
        </div>
      </div>

      {/* Formulario */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Información básica */}
        <Card>
          <CardHeader>
            <CardTitle>Información Básica</CardTitle>
            <CardDescription>
              Datos principales de la entrada de glosario
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="codigo">Código *</Label>
                <Input
                  id="codigo"
                  value={formData.codigo}
                  onChange={(e) => handleInputChange("codigo", e.target.value)}
                  placeholder="Ej: PCF7945, KD900, (11)"
                  required
                  className="font-mono"
                />
                <p className="text-sm text-muted-foreground">
                  Código único identificador de la entrada
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="categoria">Categoría *</Label>
                <Select
                  value={formData.categoria}
                  onValueChange={(value) => handleInputChange("categoria", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIAS.map((categoria) => (
                      <SelectItem key={categoria} value={categoria}>
                        {categoria}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="descripcion">Descripción *</Label>
              <Input
                id="descripcion"
                value={formData.descripcion}
                onChange={(e) => handleInputChange("descripcion", e.target.value)}
                placeholder="Descripción breve y clara del término"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="detalles">Detalles</Label>
              <Textarea
                id="detalles"
                value={formData.detalles}
                onChange={(e) => handleInputChange("detalles", e.target.value)}
                placeholder="Información detallada sobre el término..."
                rows={4}
              />
              <p className="text-sm text-muted-foreground">
                Información técnica detallada y contexto de uso
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Ejemplos */}
        <Card>
          <CardHeader>
            <CardTitle>Ejemplos de Uso</CardTitle>
            <CardDescription>
              Ejemplos prácticos de aplicación del término
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={newEjemplo}
                onChange={(e) => setNewEjemplo(e.target.value)}
                placeholder="Agregar ejemplo de uso..."
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addEjemplo())}
              />
              <Button type="button" onClick={addEjemplo} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            
            {formData.ejemplos.length > 0 && (
              <div className="space-y-2">
                <Label>Ejemplos agregados:</Label>
                <div className="space-y-2">
                  {formData.ejemplos.map((ejemplo, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded">
                      <span className="flex-1 text-sm">{ejemplo}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeEjemplo(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Referencias */}
        <Card>
          <CardHeader>
            <CardTitle>Referencias Externas</CardTitle>
            <CardDescription>
              Enlaces a documentación externa o recursos adicionales
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={newReferencia}
                onChange={(e) => setNewReferencia(e.target.value)}
                placeholder="Agregar URL de referencia..."
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addReferencia())}
              />
              <Button type="button" onClick={addReferencia} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            
            {formData.referencias.length > 0 && (
              <div className="space-y-2">
                <Label>Referencias agregadas:</Label>
                <div className="space-y-2">
                  {formData.referencias.map((referencia, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded">
                      <span className="flex-1 text-sm font-mono break-all">{referencia}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeReferencia(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Mandos Afectados */}
        <Card>
          <CardHeader>
            <CardTitle>Mandos Afectados</CardTitle>
            <CardDescription>
              IDs de mandos relacionados con esta entrada (opcional)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={newMandoAfectado}
                onChange={(e) => setNewMandoAfectado(e.target.value)}
                placeholder="ID de mando afectado..."
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addMandoAfectado())}
              />
              <Button type="button" onClick={addMandoAfectado} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            
            {formData.mandosAfectados.length > 0 && (
              <div className="space-y-2">
                <Label>Mandos relacionados:</Label>
                <div className="flex flex-wrap gap-2">
                  {formData.mandosAfectados.map((mandoId, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center gap-1">
                      <span className="font-mono">{mandoId}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-auto p-0 hover:bg-transparent"
                        onClick={() => removeMandoAfectado(index)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Botones de acción */}
        <div className="flex gap-4 justify-end">
          <Button type="button" variant="outline" asChild>
            <Link href="/admin/glosario">Cancelar</Link>
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Creando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Crear Entrada
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}