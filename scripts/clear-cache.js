// Script para limpiar cache y Service Worker
console.log('🧹 Limpiando cache y Service Worker...');

// Función para limpiar cache del Service Worker
async function clearServiceWorkerCache() {
  if ('serviceWorker' in navigator) {
    try {
      // Obtener registros de Service Worker
      const registrations = await navigator.serviceWorker.getRegistrations();
      
      console.log(`📋 Encontrados ${registrations.length} Service Workers registrados`);
      
      // Desregistrar todos los Service Workers
      for (const registration of registrations) {
        await registration.unregister();
        console.log('🗑️ Service Worker desregistrado:', registration.scope);
      }
      
      // Limpiar cache del Service Worker
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        console.log(`🗂️ Encontrados ${cacheNames.length} caches`);
        
        for (const cacheName of cacheNames) {
          await caches.delete(cacheName);
          console.log('🗑️ Cache eliminado:', cacheName);
        }
      }
      
      console.log('✅ Cache y Service Workers limpiados');
      
    } catch (error) {
      console.error('❌ Error limpiando cache:', error);
    }
  } else {
    console.log('ℹ️ Service Worker no soportado en este navegador');
  }
}

// Función para limpiar localStorage y sessionStorage
function clearBrowserStorage() {
  try {
    localStorage.clear();
    sessionStorage.clear();
    console.log('🗑️ localStorage y sessionStorage limpiados');
  } catch (error) {
    console.error('❌ Error limpiando storage:', error);
  }
}

// Función para recargar la página
function reloadPage() {
  console.log('🔄 Recargando página...');
  window.location.reload();
}

// Ejecutar limpieza
async function performCleanup() {
  console.log('🚀 Iniciando limpieza completa...');
  
  await clearServiceWorkerCache();
  clearBrowserStorage();
  
  console.log('✅ Limpieza completada. Recargando en 2 segundos...');
  setTimeout(reloadPage, 2000);
}

// Ejecutar si se llama directamente
if (typeof window !== 'undefined') {
  performCleanup();
}

module.exports = { clearServiceWorkerCache, clearBrowserStorage }; 