"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Car, Save, Shield, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "@/components/ui/image-upload";
import { toast } from "sonner";
import Link from "next/link";

interface MandoData {
  id: string;
  marca: string;
  modelo: string;
  año_inicio: number;
  año_fin?: number;
  imagen_url?: string;
  botones: number;
  chip_transponder?: string;
  compatibilidad_kd900: boolean;
  compatibilidad_kd_x2: boolean;
  referencia_original?: string;
  glosario_codes?: string;
  created_at: string;
  updated_at: string;
}

interface MandoFormData {
  marca: string;
  modelo: string;
  añoInicio: string;
  añoFin: string;
  botones: string;
  chipTransponder: string;
  compatibilidadKd900: boolean;
  compatibilidadKdX2: boolean;
  referenciaOriginal: string;
  imagenUrl: string;
  glosarioCodes: string;
}

export default function EditarMando() {
  const { data: session } = useSession();
  const router = useRouter();
  const params = useParams();
  const mandoId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mando, setMando] = useState<MandoData | null>(null);
  const [formData, setFormData] = useState<MandoFormData>({
    marca: "",
    modelo: "",
    añoInicio: "",
    añoFin: "",
    botones: "",
    chipTransponder: "",
    compatibilidadKd900: false,
    compatibilidadKdX2: false,
    referenciaOriginal: "",
    imagenUrl: "",
    glosarioCodes: "",
  });

  const fetchMando = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/mandos/${mandoId}`);
      const result = await response.json();

      if (result.success) {
        const mandoData: MandoData = result.data;
        setMando(mandoData);
        
        // Pre-llenar el formulario
        setFormData({
          marca: mandoData.marca,
          modelo: mandoData.modelo,
          añoInicio: mandoData.año_inicio.toString(),
          añoFin: mandoData.año_fin?.toString() || "",
          botones: mandoData.botones.toString(),
          chipTransponder: mandoData.chip_transponder || "",
          compatibilidadKd900: mandoData.compatibilidad_kd900,
          compatibilidadKdX2: mandoData.compatibilidad_kd_x2,
          referenciaOriginal: mandoData.referencia_original || "",
          imagenUrl: mandoData.imagen_url || "",
          glosarioCodes: mandoData.glosario_codes || "",
        });
      } else {
        toast.error("Mando no encontrado");
        router.push("/admin/mandos");
      }
    } catch (error) {
      console.error("Error fetching mando:", error);
      toast.error("Error al cargar el mando");
      router.push("/admin/mandos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (mandoId) {
      fetchMando();
    }
  }, [mandoId]);

  // Verificar permisos
  if (!session || session.user.role !== "ADMINISTRADOR") {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <Shield className="mx-auto h-12 w-12 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-bold">Acceso Denegado</h1>
          <p className="text-muted-foreground">No tienes permisos para editar mandos.</p>
        </div>
      </div>
    );
  }

  const handleInputChange = (field: keyof MandoFormData, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.marca.trim()) {
      toast.error("La marca es requerida");
      return false;
    }
    if (!formData.modelo.trim()) {
      toast.error("El modelo es requerido");
      return false;
    }
    if (!formData.añoInicio.trim()) {
      toast.error("El año de inicio es requerido");
      return false;
    }
    if (!formData.botones.trim()) {
      toast.error("El número de botones es requerido");
      return false;
    }

    const añoInicio = parseInt(formData.añoInicio);
    const añoFin = formData.añoFin ? parseInt(formData.añoFin) : null;
    const botones = parseInt(formData.botones);

    if (isNaN(añoInicio) || añoInicio < 1980 || añoInicio > new Date().getFullYear() + 2) {
      toast.error("El año de inicio debe ser válido (1980 - presente)");
      return false;
    }

    if (añoFin && (isNaN(añoFin) || añoFin < añoInicio)) {
      toast.error("El año de fin debe ser mayor al año de inicio");
      return false;
    }

    if (isNaN(botones) || botones < 1 || botones > 10) {
      toast.error("El número de botones debe ser entre 1 y 10");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      setSaving(true);

      const submitData = {
        marca: formData.marca.trim(),
        modelo: formData.modelo.trim(),
        añoInicio: parseInt(formData.añoInicio),
        añoFin: formData.añoFin ? parseInt(formData.añoFin) : null,
        botones: parseInt(formData.botones),
        chipTransponder: formData.chipTransponder.trim() || null,
        compatibilidadKd900: formData.compatibilidadKd900,
        compatibilidadKdX2: formData.compatibilidadKdX2,
        referenciaOriginal: formData.referenciaOriginal.trim() || null,
        imagenUrl: formData.imagenUrl.trim() || null,
        glosarioCodes: formData.glosarioCodes.trim() || null,
      };

      const response = await fetch(`/api/mandos/${mandoId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submitData),
      });

      const result = await response.json();

      if (result.success) {
        toast.success("Mando actualizado exitosamente");
        router.push("/admin/mandos");
      } else {
        toast.error(result.message || "Error al actualizar el mando");
      }
    } catch (error) {
      console.error("Error updating mando:", error);
      toast.error("Error al actualizar el mando");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Cargando mando...</span>
        </div>
      </div>
    );
  }

  if (!mando) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <Car className="mx-auto h-12 w-12 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-bold">Mando no encontrado</h1>
          <p className="text-muted-foreground">El mando que buscas no existe.</p>
          <Button asChild className="mt-4">
            <Link href="/admin/mandos">Volver a la lista</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/admin/mandos">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Car className="h-8 w-8" />
            Editar Mando
          </h1>
          <p className="text-muted-foreground">
            Modificar {mando.marca} {mando.modelo}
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
              Datos principales del mando
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="marca">Marca *</Label>
                <Input
                  id="marca"
                  value={formData.marca}
                  onChange={(e) => handleInputChange("marca", e.target.value)}
                  placeholder="Ej: Citroën"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="modelo">Modelo *</Label>
                <Input
                  id="modelo"
                  value={formData.modelo}
                  onChange={(e) => handleInputChange("modelo", e.target.value)}
                  placeholder="Ej: C4 Picasso"
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="añoInicio">Año Inicio *</Label>
                <Input
                  id="añoInicio"
                  type="number"
                  min="1980"
                  max={new Date().getFullYear() + 2}
                  value={formData.añoInicio}
                  onChange={(e) => handleInputChange("añoInicio", e.target.value)}
                  placeholder="2020"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="añoFin">Año Fin (opcional)</Label>
                <Input
                  id="añoFin"
                  type="number"
                  min="1980"
                  max={new Date().getFullYear() + 5}
                  value={formData.añoFin}
                  onChange={(e) => handleInputChange("añoFin", e.target.value)}
                  placeholder="2024"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="botones">Número de Botones *</Label>
                <Input
                  id="botones"
                  type="number"
                  min="1"
                  max="10"
                  value={formData.botones}
                  onChange={(e) => handleInputChange("botones", e.target.value)}
                  placeholder="3"
                  required
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detalles técnicos */}
        <Card>
          <CardHeader>
            <CardTitle>Detalles Técnicos</CardTitle>
            <CardDescription>
              Información técnica y de compatibilidad
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="chipTransponder">Chip Transponder</Label>
                <Input
                  id="chipTransponder"
                  value={formData.chipTransponder}
                  onChange={(e) => handleInputChange("chipTransponder", e.target.value)}
                  placeholder="Ej: PCF7945"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="referenciaOriginal">Referencia Original</Label>
                <Input
                  id="referenciaOriginal"
                  value={formData.referenciaOriginal}
                  onChange={(e) => handleInputChange("referenciaOriginal", e.target.value)}
                  placeholder="Ej: 96644315"
                />
              </div>
            </div>

            <div className="space-y-4">
              <Label>Compatibilidad con Equipos</Label>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="compatibilidadKd900"
                    checked={formData.compatibilidadKd900}
                    onCheckedChange={(checked) => 
                      handleInputChange("compatibilidadKd900", Boolean(checked))
                    }
                  />
                  <Label htmlFor="compatibilidadKd900">Compatible con KD900</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="compatibilidadKdX2"
                    checked={formData.compatibilidadKdX2}
                    onCheckedChange={(checked) => 
                      handleInputChange("compatibilidadKdX2", Boolean(checked))
                    }
                  />
                  <Label htmlFor="compatibilidadKdX2">Compatible con KD-X2</Label>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Imagen del mando */}
        <Card>
          <CardHeader>
            <CardTitle>Imagen del Mando</CardTitle>
            <CardDescription>
              Sube una imagen del mando para mejor identificación visual
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ImageUpload
              value={formData.imagenUrl}
              onChange={(url) => handleInputChange("imagenUrl", url)}
              disabled={saving}
              label="Imagen del Mando"
              description="Sube una imagen clara del mando. Recomendado: 800x600px"
              folder="mandos"
            />
          </CardContent>
        </Card>

        {/* Recursos adicionales */}
        <Card>
          <CardHeader>
            <CardTitle>Recursos Adicionales</CardTitle>
            <CardDescription>
              Referencias al glosario técnico
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="glosarioCodes">Códigos de Glosario</Label>
              <Textarea
                id="glosarioCodes"
                value={formData.glosarioCodes}
                onChange={(e) => handleInputChange("glosarioCodes", e.target.value)}
                placeholder="PCF7945, HITAG2, etc. (separados por comas)"
                rows={3}
              />
              <p className="text-sm text-muted-foreground">
                Códigos del glosario técnico separados por comas
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Información de última actualización */}
        <Card>
          <CardHeader>
            <CardTitle>Información del Sistema</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 text-sm">
              <div>
                <span className="font-medium">Creado:</span>{" "}
                {new Date(mando.created_at).toLocaleString("es-ES")}
              </div>
              <div>
                <span className="font-medium">Última actualización:</span>{" "}
                {new Date(mando.updated_at).toLocaleString("es-ES")}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Botones de acción */}
        <div className="flex gap-4 justify-end">
          <Button type="button" variant="outline" asChild>
            <Link href="/admin/mandos">Cancelar</Link>
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Guardar Cambios
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}