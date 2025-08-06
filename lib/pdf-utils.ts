import { createWorker } from 'tesseract.js';

export interface PDFProcessResult {
  success: boolean;
  extractedText?: string;
  pageCount?: number;
  error?: string;
}

/**
 * Configuración de Tesseract para OCR
 */
const TESSERACT_OPTIONS = {
  logger: (m: any) => {
    if (m.status === 'recognizing text') {
      console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
    }
  }
};

/**
 * Extraer texto de una imagen usando Tesseract.js
 */
export async function extractTextFromImage(imageBuffer: Buffer): Promise<string> {
  const worker = await createWorker('spa', 1, TESSERACT_OPTIONS);
  
  try {
    console.log('🔍 Iniciando OCR en imagen...');
    const { data: { text } } = await worker.recognize(imageBuffer);
    console.log('✅ OCR completado exitosamente');
    return text.trim();
  } catch (error) {
    console.error('❌ Error en OCR:', error);
    throw new Error('Error al extraer texto de la imagen');
  } finally {
    await worker.terminate();
  }
}

/**
 * Procesar PDF y extraer texto usando OCR
 * En el navegador, esto será manejado por el frontend
 */
export async function processPDFForOCR(pdfBuffer: Buffer): Promise<PDFProcessResult> {
  try {
    // Esta función será implementada en el lado del cliente
    // Por ahora, retornamos un resultado básico
    return {
      success: true,
      extractedText: '', // Se extraerá en el frontend
      pageCount: 1,
    };
  } catch (error) {
    console.error('Error procesando PDF:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Error desconocido'
    };
  }
}

/**
 * Validar que el archivo sea un PDF válido
 */
export function validatePDFFile(file: File): { isValid: boolean; error?: string } {
  // Verificar extensión
  if (!file.name.toLowerCase().endsWith('.pdf')) {
    return { isValid: false, error: 'El archivo debe ser un PDF' };
  }

  // Verificar tipo MIME
  if (file.type !== 'application/pdf') {
    return { isValid: false, error: 'Tipo de archivo inválido' };
  }

  // Verificar tamaño (máximo 50MB)
  const maxSize = 50 * 1024 * 1024; // 50MB
  if (file.size > maxSize) {
    return { isValid: false, error: 'El archivo es muy grande (máximo 50MB)' };
  }

  // Verificar tamaño mínimo
  if (file.size < 1024) { // 1KB mínimo
    return { isValid: false, error: 'El archivo es muy pequeño' };
  }

  return { isValid: true };
}

/**
 * Generar nombre único para archivo PDF
 */
export function generatePDFFilename(originalName: string): string {
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2, 8);
  const sanitizedName = originalName
    .replace(/[^a-zA-Z0-9.-]/g, '_')
    .replace(/\.pdf$/i, '');
  
  return `pdf_${timestamp}_${randomSuffix}_${sanitizedName}.pdf`;
}

/**
 * Extraer metadatos básicos del archivo
 */
export function extractPDFMetadata(file: File) {
  return {
    originalName: file.name,
    size: file.size,
    type: file.type,
    lastModified: new Date(file.lastModified),
  };
}