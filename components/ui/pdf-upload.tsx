"use client";

import { useState, useRef } from "react";
import { Upload, X, FileText, Loader2, Eye, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { safeFetch } from "@/lib/fetch-utils";
import { validatePDFFile } from "@/lib/pdf-utils";

interface PDFUploadProps {
  value?: string; // URL del PDF existente
  onChange: (pdfData: PDFData | null) => void;
  disabled?: boolean;
  label?: string;
  description?: string;
  mandoId?: string; // ID del mando para asociar automáticamente
  showPreview?: boolean;
  showOCR?: boolean;
}

interface PDFData {
  id: string;
  filename: string;
  originalName: string;
  fileUrl: string;
  fileSize: number;
  extractedText?: string;
  processed: boolean;
  uploadDate: string;
}

interface OCRProgress {
  isProcessing: boolean;
  progress: number;
  currentPage: number;
  totalPages: number;
  status: string;
}

export function PDFUpload({
  value,
  onChange,
  disabled = false,
  label = "Documento PDF",
  description = "Sube un archivo PDF para documentación técnica",
  mandoId,
  showPreview = true,
  showOCR = true
}: PDFUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [pdfData, setPdfData] = useState<PDFData | null>(null);
  const [ocrProgress, setOcrProgress] = useState<OCRProgress>({
    isProcessing: false,
    progress: 0,
    currentPage: 0,
    totalPages: 0,
    status: ''
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadPDF = async (file: File) => {
    // Validar archivo
    const validation = validatePDFFile(file);
    if (!validation.isValid) {
      toast.error(validation.error || 'Archivo PDF inválido');
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      if (mandoId) {
        formData.append('mandoId', mandoId);
      }

      const result = await safeFetch('/api/pdf/upload', {
        method: 'POST',
        body: formData,
      });

      if (result.success) {
        const newPdfData: PDFData = result.data;
        setPdfData(newPdfData);
        onChange(newPdfData);
        toast.success('PDF subido exitosamente');

        // Iniciar OCR si está habilitado
        if (showOCR) {
          await processPDFWithOCR(file, newPdfData.id);
        }
      } else {
        toast.error(result.message || 'Error al subir el PDF');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Error al subir el PDF');
    } finally {
      setIsUploading(false);
    }
  };

  const processPDFWithOCR = async (file: File, pdfId: string) => {
    try {
      setOcrProgress({
        isProcessing: true,
        progress: 0,
        currentPage: 0,
        totalPages: 1,
        status: 'Cargando Tesseract...'
      });

      // Importar Tesseract dinámicamente (solo en el navegador)
      const { createWorker } = await import('tesseract.js');
      
      setOcrProgress(prev => ({ ...prev, status: 'Inicializando OCR...', progress: 10 }));

      const worker = await createWorker('spa', 1, {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            setOcrProgress(prev => ({
              ...prev,
              progress: Math.round(m.progress * 80) + 10, // 10-90%
              status: `Extrayendo texto... ${Math.round(m.progress * 100)}%`
            }));
          }
        }
      });

      // Convertir PDF a imagen para OCR (simplificado - en producción usar pdf2pic)
      const arrayBuffer = await file.arrayBuffer();
      
      setOcrProgress(prev => ({ ...prev, status: 'Procesando páginas...', progress: 90 }));

      // Por ahora, procesamos el archivo como imagen directamente
      // En una implementación más completa, se convertiría cada página del PDF
      const { data: { text } } = await worker.recognize(arrayBuffer);

      await worker.terminate();

      setOcrProgress(prev => ({ ...prev, status: 'Guardando texto extraído...', progress: 95 }));

      // Enviar texto extraído al servidor
      const ocrResult = await safeFetch(`/api/pdf/${pdfId}/ocr`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          extractedText: text.trim()
        }),
      });

      if (ocrResult.success) {
        setPdfData(prev => prev ? {
          ...prev,
          extractedText: text.trim(),
          processed: true
        } : null);
        
        setOcrProgress(prev => ({ ...prev, progress: 100, status: 'OCR completado' }));
        toast.success('Texto extraído exitosamente');
      }

    } catch (error) {
      console.error('OCR error:', error);
      toast.error('Error al procesar OCR');
    } finally {
      setTimeout(() => {
        setOcrProgress({
          isProcessing: false,
          progress: 0,
          currentPage: 0,
          totalPages: 0,
          status: ''
        });
      }, 2000);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadPDF(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      uploadPDF(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleRemove = () => {
    setPdfData(null);
    onChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClick = () => {
    if (!disabled && !isUploading) {
      fileInputRef.current?.click();
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-4">
      <Label htmlFor="pdf-upload">{label}</Label>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {pdfData ? (
            // Preview de PDF existente
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <FileText className="h-8 w-8 text-blue-600" />
                  <div>
                    <p className="font-medium">{pdfData.originalName}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatFileSize(pdfData.fileSize)} • {new Date(pdfData.uploadDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant={pdfData.processed ? "default" : "secondary"}>
                    {pdfData.processed ? "Procesado" : "Sin procesar"}
                  </Badge>
                  {showPreview && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(pdfData.fileUrl, '_blank')}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.open(pdfData.fileUrl, '_blank')}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRemove}
                    disabled={disabled || isUploading}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Mostrar texto extraído si existe */}
              {pdfData.extractedText && (
                <div className="mt-4 p-3 bg-muted rounded-md">
                  <h4 className="text-sm font-medium mb-2">Texto extraído:</h4>
                  <p className="text-xs text-muted-foreground max-h-32 overflow-y-auto">
                    {pdfData.extractedText.substring(0, 500)}
                    {pdfData.extractedText.length > 500 && '...'}
                  </p>
                </div>
              )}

              {/* Progreso de OCR */}
              {ocrProgress.isProcessing && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Procesando OCR</span>
                    <span className="text-sm text-muted-foreground">{ocrProgress.progress}%</span>
                  </div>
                  <Progress value={ocrProgress.progress} className="h-2" />
                  <p className="text-xs text-muted-foreground">{ocrProgress.status}</p>
                </div>
              )}
            </div>
          ) : (
            // Zona de upload
            <div
              className={`
                aspect-video border-2 border-dashed border-muted-foreground/25 
                hover:border-muted-foreground/50 transition-colors cursor-pointer
                flex flex-col items-center justify-center gap-4 p-8
                ${isDragging ? 'border-primary bg-primary/5' : ''}
                ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
              `}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={handleClick}
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Subiendo PDF...</p>
                </>
              ) : (
                <>
                  <FileText className="h-12 w-12 text-muted-foreground" />
                  <div className="text-center">
                    <p className="text-sm font-medium">Hacer clic para subir PDF</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      o arrastra y suelta aquí
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      PDF hasta 50MB
                    </p>
                  </div>
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled || isUploading}
      />
    </div>
  );
}