import { MeiliSearch, Index } from 'meilisearch';

// Configuración del cliente MeiliSearch
const client = new MeiliSearch({
  host: process.env.MEILISEARCH_HOST || 'http://localhost:7700',
  apiKey: process.env.MEILISEARCH_API_KEY || '',
});

// Nombres de los índices
export const INDEXES = {
  MANDOS: 'mandos',
  PDFS: 'pdfs'
} as const;

// Configuración de índices
export const INDEX_SETTINGS = {
  [INDEXES.MANDOS]: {
    searchableAttributes: [
      'marca',
      'modelo', 
      'referenciaOriginal',
      'chipTransponder',
      'glosarioCodes',
      'descripcionGenerada' // Campo generado para búsqueda semántica
    ],
    filterableAttributes: [
      'marca',
      'añoInicio',
      'añoFin',
      'botones',
      'chipTransponder',
      'compatibilidadKd900',
      'compatibilidadKdX2'
    ],
    sortableAttributes: [
      'marca',
      'modelo',
      'añoInicio',
      'añoFin',
      'createdAt'
    ],
    rankingRules: [
      'words',
      'typo',
      'proximity',
      'attribute',
      'sort',
      'exactness',
      'marca:asc',
      'añoInicio:desc'
    ]
  },
  [INDEXES.PDFS]: {
    searchableAttributes: [
      'filename',
      'originalName',
      'extractedText',
      'mandoInfo' // Información del mando asociado
    ],
    filterableAttributes: [
      'mandoIds',
      'uploadDate',
      'processed'
    ],
    sortableAttributes: [
      'uploadDate',
      'filename'
    ]
  }
};

// Cliente MeiliSearch
export const meiliClient = client;

// Obtener índice específico
export function getIndex(indexName: string): Index {
  return client.index(indexName);
}

// Función para inicializar todos los índices
export async function initializeIndexes() {
  try {
    console.log('Inicializando índices de MeiliSearch...');
    
    // Crear índices si no existen
    const indexes = await client.getIndexes();
    const existingIndexNames = indexes.results.map(index => index.uid);
    
    for (const [indexName, settings] of Object.entries(INDEX_SETTINGS)) {
      if (!existingIndexNames.includes(indexName)) {
        console.log(`Creando índice: ${indexName}`);
        await client.createIndex(indexName, { primaryKey: 'id' });
      }
      
      // Actualizar configuración del índice
      const index = getIndex(indexName);
      await index.updateSettings(settings);
      console.log(`Configuración actualizada para: ${indexName}`);
    }
    
    console.log('Índices inicializados correctamente');
    return true;
  } catch (error) {
    console.error('Error inicializando índices de MeiliSearch:', error);
    return false;
  }
}

// Función para verificar el estado de MeiliSearch
export async function checkMeiliSearchHealth() {
  try {
    const health = await client.health();
    console.log('MeiliSearch health:', health);
    return health.status === 'available';
  } catch (error) {
    console.error('MeiliSearch no está disponible:', error);
    return false;
  }
}

// Función para sincronizar datos de mandos
export async function syncMandosToMeiliSearch(mandos: any[]) {
  try {
    const index = getIndex(INDEXES.MANDOS);
    
    // Transformar datos para MeiliSearch
    const documents = mandos.map(mando => ({
      id: mando.id,
      marca: mando.marca,
      modelo: mando.modelo,
      añoInicio: mando.añoInicio,
      añoFin: mando.añoFin,
      botones: mando.botones,
      chipTransponder: mando.chipTransponder || '',
      compatibilidadKd900: mando.compatibilidadKd900,
      compatibilidadKdX2: mando.compatibilidadKdX2,
      referenciaOriginal: mando.referenciaOriginal || '',
      glosarioCodes: mando.glosarioCodes || '',
      imagenUrl: mando.imagenUrl || '',
      createdAt: mando.createdAt,
      // Campo generado para búsqueda semántica mejorada
      descripcionGenerada: generateSearchDescription(mando)
    }));
    
    const task = await index.addDocuments(documents);
    console.log(`Sincronizando ${documents.length} mandos a MeiliSearch. Task ID: ${task.taskUid}`);
    
    return task;
  } catch (error) {
    console.error('Error sincronizando mandos:', error);
    throw error;
  }
}

// Función para sincronizar PDFs
export async function syncPDFsToMeiliSearch(pdfs: any[]) {
  try {
    const index = getIndex(INDEXES.PDFS);
    
    const documents = pdfs.map(pdf => ({
      id: pdf.id,
      filename: pdf.filename,
      originalName: pdf.originalName,
      extractedText: pdf.extractedText || '',
      uploadDate: pdf.uploadDate,
      processed: pdf.processed,
      fileSize: pdf.fileSize,
      // Información de mandos asociados para búsqueda cruzada
      mandoIds: pdf.mandos?.map((m: any) => m.mandoId) || [],
      mandoInfo: pdf.mandos?.map((m: any) => 
        `${m.mando?.marca} ${m.mando?.modelo} ${m.mando?.referenciaOriginal || ''}`
      ).join(' ') || ''
    }));
    
    const task = await index.addDocuments(documents);
    console.log(`Sincronizando ${documents.length} PDFs a MeiliSearch. Task ID: ${task.taskUid}`);
    
    return task;
  } catch (error) {
    console.error('Error sincronizando PDFs:', error);
    throw error;
  }
}

// Función para generar descripción de búsqueda semántica
function generateSearchDescription(mando: any): string {
  const parts = [
    mando.marca,
    mando.modelo,
    mando.referenciaOriginal,
    mando.chipTransponder,
    `${mando.botones} botones`,
    mando.añoFin ? `${mando.añoInicio}-${mando.añoFin}` : `${mando.añoInicio}+`,
    mando.compatibilidadKd900 ? 'KD900' : '',
    mando.compatibilidadKdX2 ? 'KD-X2' : '',
    mando.glosarioCodes ? mando.glosarioCodes.replace(/,/g, ' ') : ''
  ];
  
  return parts.filter(Boolean).join(' ').toLowerCase();
}

// Función de búsqueda semántica avanzada
export async function semanticSearch(
  query: string,
  options: {
    limit?: number;
    offset?: number;
    filters?: string[];
    facets?: string[];
    attributesToHighlight?: string[];
  } = {}
) {
  try {
    const index = getIndex(INDEXES.MANDOS);
    
    const searchParams = {
      q: query,
      limit: options.limit || 20,
      offset: options.offset || 0,
      attributesToHighlight: options.attributesToHighlight || ['marca', 'modelo', 'descripcionGenerada'],
      attributesToCrop: ['descripcionGenerada'],
      cropLength: 100,
      showMatchesPosition: true,
      ...( options.filters && options.filters.length > 0 && { filter: options.filters }),
      ...( options.facets && options.facets.length > 0 && { facets: options.facets })
    };
    
    const results = await index.search(query, searchParams);
    
    return {
      hits: results.hits,
      totalHits: results.estimatedTotalHits || 0,
      totalPages: Math.ceil((results.estimatedTotalHits || 0) / (options.limit || 20)),
      page: Math.floor((options.offset || 0) / (options.limit || 20)) + 1,
      facetDistribution: results.facetDistribution,
      processingTimeMs: results.processingTimeMs
    };
  } catch (error) {
    console.error('Error en búsqueda semántica:', error);
    throw error;
  }
}

// Función para autocompletado
export async function getAutocomplete(query: string, limit: number = 10) {
  try {
    if (!query || query.length < 2) {
      return [];
    }
    
    const index = getIndex(INDEXES.MANDOS);
    
    const results = await index.search(query, {
      limit,
      attributesToRetrieve: ['marca', 'modelo', 'referenciaOriginal'],
      attributesToHighlight: ['marca', 'modelo']
    });
    
    // Generar sugerencias únicas
    const suggestions = new Set<string>();
    
    results.hits.forEach((hit: any) => {
      // Sugerencias de marca
      if (hit.marca && hit.marca.toLowerCase().includes(query.toLowerCase())) {
        suggestions.add(hit.marca);
      }
      
      // Sugerencias de modelo
      if (hit.modelo && hit.modelo.toLowerCase().includes(query.toLowerCase())) {
        suggestions.add(`${hit.marca} ${hit.modelo}`);
      }
      
      // Sugerencias de referencia
      if (hit.referenciaOriginal && hit.referenciaOriginal.toLowerCase().includes(query.toLowerCase())) {
        suggestions.add(hit.referenciaOriginal);
      }
    });
    
    return Array.from(suggestions).slice(0, limit);
  } catch (error) {
    console.error('Error en autocompletado:', error);
    return [];
  }
}