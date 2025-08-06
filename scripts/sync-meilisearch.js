const { PrismaClient } = require('@prisma/client');
const { MeiliSearch } = require('meilisearch');

// Configuración
const prisma = new PrismaClient();
const meiliClient = new MeiliSearch({
  host: process.env.MEILISEARCH_HOST || 'http://localhost:7700',
  apiKey: process.env.MEILISEARCH_API_KEY || '',
});

const INDEXES = {
  MANDOS: 'mandos',
  PDFS: 'pdfs'
};

async function initializeIndexes() {
  try {
    console.log('🚀 Inicializando índices de MeiliSearch...');
    
    // Configuración para el índice de mandos
    const mandosSettings = {
      searchableAttributes: [
        'marca',
        'modelo', 
        'referenciaOriginal',
        'chipTransponder',
        'glosarioCodes',
        'descripcionGenerada'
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
        'exactness'
      ]
    };

    // Crear o actualizar índice de mandos
    try {
      await meiliClient.createIndex(INDEXES.MANDOS, { primaryKey: 'id' });
      console.log('✅ Índice de mandos creado');
    } catch (error) {
      console.log('ℹ️  Índice de mandos ya existe');
    }
    
    const mandosIndex = meiliClient.index(INDEXES.MANDOS);
    await mandosIndex.updateSettings(mandosSettings);
    console.log('⚙️  Configuración de mandos actualizada');

    // Crear o actualizar índice de PDFs
    try {
      await meiliClient.createIndex(INDEXES.PDFS, { primaryKey: 'id' });
      console.log('✅ Índice de PDFs creado');
    } catch (error) {
      console.log('ℹ️  Índice de PDFs ya existe');
    }

    return true;
  } catch (error) {
    console.error('❌ Error inicializando índices:', error);
    return false;
  }
}

function generateSearchDescription(mando) {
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

async function syncMandos() {
  try {
    console.log('📡 Sincronizando mandos...');
    
    const mandos = await prisma.mando.findMany({
      select: {
        id: true,
        marca: true,
        modelo: true,
        añoInicio: true,
        añoFin: true,
        botones: true,
        chipTransponder: true,
        compatibilidadKd900: true,
        compatibilidadKdX2: true,
        referenciaOriginal: true,
        glosarioCodes: true,
        imagenUrl: true,
        createdAt: true,
        updatedAt: true
      }
    });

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
      createdAt: mando.createdAt.toISOString(),
      updatedAt: mando.updatedAt.toISOString(),
      descripcionGenerada: generateSearchDescription(mando)
    }));

    const mandosIndex = meiliClient.index(INDEXES.MANDOS);
    const task = await mandosIndex.addDocuments(documents);
    
    console.log(`✅ ${documents.length} mandos sincronizados. Task ID: ${task.taskUid}`);
    
    // Esperar a que se complete la indexación
    await mandosIndex.waitForTask(task.taskUid);
    console.log('✅ Indexación de mandos completada');
    
    return documents.length;
  } catch (error) {
    console.error('❌ Error sincronizando mandos:', error);
    throw error;
  }
}

async function syncPDFs() {
  try {
    console.log('📄 Sincronizando PDFs...');
    
    const pdfs = await prisma.pDFDocument.findMany({
      include: {
        mandos: {
          include: {
            mando: {
              select: {
                marca: true,
                modelo: true,
                referenciaOriginal: true
              }
            }
          }
        }
      }
    });

    const documents = pdfs.map(pdf => ({
      id: pdf.id,
      filename: pdf.filename,
      originalName: pdf.originalName,
      extractedText: pdf.extractedText || '',
      uploadDate: pdf.uploadDate.toISOString(),
      processed: pdf.processed,
      fileSize: pdf.fileSize,
      mandoIds: pdf.mandos?.map(m => m.mandoId) || [],
      mandoInfo: pdf.mandos?.map(m => 
        `${m.mando?.marca} ${m.mando?.modelo} ${m.mando?.referenciaOriginal || ''}`
      ).join(' ') || ''
    }));

    const pdfsIndex = meiliClient.index(INDEXES.PDFS);
    const task = await pdfsIndex.addDocuments(documents);
    
    console.log(`✅ ${documents.length} PDFs sincronizados. Task ID: ${task.taskUid}`);
    
    // Esperar a que se complete la indexación
    await pdfsIndex.waitForTask(task.taskUid);
    console.log('✅ Indexación de PDFs completada');
    
    return documents.length;
  } catch (error) {
    console.error('❌ Error sincronizando PDFs:', error);
    throw error;
  }
}

async function checkMeiliSearchHealth() {
  try {
    const health = await meiliClient.health();
    console.log('🏥 Estado de MeiliSearch:', health.status);
    return health.status === 'available';
  } catch (error) {
    console.error('❌ MeiliSearch no está disponible:', error);
    console.log('💡 Asegúrate de que MeiliSearch esté ejecutándose en:', process.env.MEILISEARCH_HOST || 'http://localhost:7700');
    return false;
  }
}

async function main() {
  console.log('🔍 Iniciando sincronización con MeiliSearch...\n');
  
  try {
    // Verificar estado de MeiliSearch
    const isHealthy = await checkMeiliSearchHealth();
    if (!isHealthy) {
      process.exit(1);
    }

    // Inicializar índices
    const indexesInitialized = await initializeIndexes();
    if (!indexesInitialized) {
      process.exit(1);
    }

    // Sincronizar datos
    const mandosCount = await syncMandos();
    const pdfsCount = await syncPDFs();

    console.log('\n🎉 Sincronización completada:');
    console.log(`   - ${mandosCount} mandos indexados`);
    console.log(`   - ${pdfsCount} PDFs indexados`);
    console.log('\n🚀 MeiliSearch está listo para búsquedas semánticas!');

  } catch (error) {
    console.error('\n❌ Error durante la sincronización:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  main();
}

module.exports = {
  initializeIndexes,
  syncMandos,
  syncPDFs,
  checkMeiliSearchHealth
};