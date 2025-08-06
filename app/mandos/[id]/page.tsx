import { notFound } from "next/navigation";
import Link from "next/link";
import { 
  Calendar, 
  Cpu, 
  Hash, 
  Zap, 
  ArrowLeft,
  FileText,
  BookOpen,
  Car,
  Settings
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

// This would be your API call - for now we'll use a type definition
interface MandoDetail {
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
  created_at: Date;
  updated_at: Date;
  pdf_documents: Array<{
    id: string;
    filename: string;
    original_name: string;
    file_url: string;
    page_numbers: number[];
  }>;
  glosario_entries: Array<{
    id: string;
    codigo: string;
    descripcion: string;
    detalles?: string;
  }>;
}

async function getMandoById(id: string): Promise<MandoDetail | null> {
  try {
    const response = await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/mandos/${id}`, {
      cache: 'no-store' // Ensure fresh data
    });

    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.success ? data.data : null;
  } catch (error) {
    console.error('Error fetching mando:', error);
    return null;
  }
}

export default async function MandoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const mando = await getMandoById(id);

  if (!mando) {
    notFound();
  }

  const yearRange = mando.año_fin 
    ? `${mando.año_inicio} - ${mando.año_fin}`
    : `${mando.año_inicio} en adelante`;

  const glosarioCodes = mando.glosario_codes
    ? mando.glosario_codes.split(",").filter(code => code.trim())
    : [];

  return (
    <div className="container mx-auto py-8">
      <div className="space-y-8">
        {/* Back Button */}
        <div>
          <Button variant="ghost" asChild>
            <Link href="/search">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver a la búsqueda
            </Link>
          </Button>
        </div>

        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            {/* Placeholder for image */}
            <div className="w-32 h-32 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
              <Car className="h-12 w-12 text-muted-foreground" />
            </div>
            
            <div className="flex-1 space-y-2">
              <h1 className="text-3xl font-bold tracking-tight">
                {mando.marca} {mando.modelo}
              </h1>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>{yearRange}</span>
              </div>
              {mando.referencia_original && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Referencia:</span>
                  <code className="bg-muted px-2 py-1 rounded text-sm font-mono">
                    {mando.referencia_original}
                  </code>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Technical Specifications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Especificaciones Técnicas
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <Hash className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Botones:</span>
                    <Badge variant="secondary">{mando.botones}</Badge>
                  </div>
                  
                  {mando.chip_transponder && (
                    <div className="flex items-center gap-2">
                      <Cpu className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Chip:</span>
                      <Badge variant="outline">{mando.chip_transponder}</Badge>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="space-y-2">
                  <h4 className="font-medium">Compatibilidad con Programadores</h4>
                  <div className="flex gap-2">
                    {mando.compatibilidad_kd900 && (
                      <Badge variant="default">
                        <Zap className="h-3 w-3 mr-1" />
                        KD900
                      </Badge>
                    )}
                    {mando.compatibilidad_kd_x2 && (
                      <Badge variant="default">
                        <Zap className="h-3 w-3 mr-1" />
                        KD-X2
                      </Badge>
                    )}
                    {!mando.compatibilidad_kd900 && !mando.compatibilidad_kd_x2 && (
                      <span className="text-sm text-muted-foreground">
                        No especificado
                      </span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Glossary Entries */}
            {mando.glosario_entries.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    Códigos Técnicos y Observaciones
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {mando.glosario_entries.map((entry) => (
                    <div key={entry.id} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="font-mono">
                          {entry.codigo}
                        </Badge>
                        <h4 className="font-medium">{entry.descripcion}</h4>
                      </div>
                      {entry.detalles && (
                        <p className="text-sm text-muted-foreground pl-4 border-l-2 border-muted">
                          {entry.detalles}
                        </p>
                      )}
                      {entry !== mando.glosario_entries[mando.glosario_entries.length - 1] && (
                        <Separator className="mt-4" />
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* PDF Documents */}
            {mando.pdf_documents.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Documentación Técnica
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {mando.pdf_documents.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="space-y-1">
                          <h4 className="font-medium">{doc.original_name}</h4>
                          {doc.page_numbers.length > 0 && (
                            <p className="text-sm text-muted-foreground">
                              Páginas: {doc.page_numbers.join(", ")}
                            </p>
                          )}
                        </div>
                        <Button variant="outline" size="sm" asChild>
                          <Link href={doc.file_url} target="_blank">
                            <FileText className="h-4 w-4 mr-2" />
                            Ver PDF
                          </Link>
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Info */}
            <Card>
              <CardHeader>
                <CardTitle>Información Rápida</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Marca:</span>
                  <span className="text-sm font-medium">{mando.marca}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Modelo:</span>
                  <span className="text-sm font-medium">{mando.modelo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Años:</span>
                  <span className="text-sm font-medium">{yearRange}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Botones:</span>
                  <span className="text-sm font-medium">{mando.botones}</span>
                </div>
                {mando.chip_transponder && (
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Chip:</span>
                    <span className="text-sm font-medium">{mando.chip_transponder}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Glossary Codes */}
            {glosarioCodes.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Códigos de Referencia</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {glosarioCodes.map((code, index) => (
                      <Badge key={index} variant="secondary" className="font-mono">
                        {code.trim()}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Acciones</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/glosario">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Ver Glosario
                  </Link>
                </Button>
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/search">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Nueva Búsqueda
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}