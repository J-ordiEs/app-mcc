// Types for the car remote management application

export interface Mando {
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
  glosario_codes?: string; // Comma-separated codes
  created_at: Date;
  updated_at: Date;
}

export interface GlosarioEntry {
  id: string;
  codigo: string;
  descripcion: string;
  detalles?: string;
  mandos_afectados?: string; // Comma-separated mando IDs
  created_at: Date;
  updated_at: Date;
}

export interface Usuario {
  id: string;
  email: string;
  name: string;
  role: "tecnico" | "administrador";
  created_at: Date;
  updated_at: Date;
}

export interface PDFDocument {
  id: string;
  filename: string;
  original_name: string;
  file_url: string;
  file_size: number;
  extracted_text?: string;
  mandos_relacionados?: string; // Comma-separated mando IDs
  upload_date: Date;
  processed: boolean;
}

// Search and filter types
export interface SearchFilters {
  marca?: string;
  modelo?: string;
  añoInicio?: number;
  añoFin?: number;
  botones?: number;
  chipTransponder?: string;
  compatibilidadKd900?: boolean;
  compatibilidadKdX2?: boolean;
  referenciaOriginal?: string;
}

export interface SearchResult {
  mandos: Mando[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Component props types
export interface MandoCardProps {
  mando: Mando;
  showActions?: boolean;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export interface SearchBarProps {
  onSearch: (query: string, filters: SearchFilters) => void;
  loading?: boolean;
  placeholder?: string;
}