# 🔍 Configuración de MeiliSearch - Motor de Búsqueda Semántico

## 📋 Requisitos Previos

MeiliSearch es nuestro motor de búsqueda semántico que mejorará significativamente la experiencia de búsqueda.

## 🚀 Instalación de MeiliSearch

### Opción 1: Instalación con curl (Recomendado para Windows)

```bash
# Descargar MeiliSearch
curl -L https://install.meilisearch.com | sh

# O descargar manualmente desde:
# https://github.com/meilisearch/meilisearch/releases
```

### Opción 2: Con Docker

```bash
docker run -it --rm \
  -p 7700:7700 \
  -v $(pwd)/meili_data:/meili_data \
  getmeili/meilisearch:v1.5
```

### Opción 3: Con npm (Más simple)

```bash
npm install -g meilisearch
```

## ⚙️ Configuración

### 1. Variables de Entorno

Crea o actualiza el archivo `.env.local` con:

```env
# MeiliSearch para búsqueda semántica
MEILISEARCH_HOST=http://localhost:7700
MEILISEARCH_API_KEY=your_master_key_here
```

**⚠️ Importante**: Para producción, usa una clave API segura.

### 2. Ejecutar MeiliSearch

```bash
# Opción A: Ejecutable descargado
./meilisearch --master-key your_master_key_here

# Opción B: Con npm
meilisearch --master-key your_master_key_here

# Opción C: Con Docker
docker run -p 7700:7700 getmeili/meilisearch:v1.5 --master-key your_master_key_here
```

MeiliSearch estará disponible en: http://localhost:7700

### 3. Verificar Instalación

Abre tu navegador en http://localhost:7700 y deberías ver la interfaz de MeiliSearch.

## 🔄 Sincronización de Datos

Una vez que MeiliSearch esté ejecutándose:

```bash
# Sincronizar datos existentes
npm run meilisearch:sync
```

Este comando:
- ✅ Inicializa los índices necesarios
- ✅ Sincroniza todos los mandos existentes
- ✅ Sincroniza todos los PDFs existentes
- ✅ Configura la búsqueda semántica

## 🎯 Funcionalidades Implementadas

### ✅ Búsqueda Semántica Avanzada
- **Endpoint**: `/api/search/semantic`
- **Características**:
  - Búsqueda tolerante a errores tipográficos
  - Ranking inteligente de resultados
  - Filtros avanzados combinados
  - Highlighting de términos encontrados
  - Faceted search para filtros automáticos

### ✅ Autocompletado Inteligente
- **Endpoint**: `/api/search/autocomplete`
- **Características**:
  - Sugerencias en tiempo real
  - Sugerencias de marcas, modelos y referencias
  - Límite configurable de sugerencias

### ✅ Índices Optimizados

#### Índice de Mandos (`mandos`)
```javascript
{
  searchableAttributes: [
    'marca', 'modelo', 'referenciaOriginal', 
    'chipTransponder', 'glosarioCodes', 'descripcionGenerada'
  ],
  filterableAttributes: [
    'marca', 'añoInicio', 'añoFin', 'botones', 
    'chipTransponder', 'compatibilidadKd900', 'compatibilidadKdX2'
  ],
  sortableAttributes: [
    'marca', 'modelo', 'añoInicio', 'añoFin', 'createdAt'
  ]
}
```

#### Índice de PDFs (`pdfs`)
```javascript
{
  searchableAttributes: [
    'filename', 'originalName', 'extractedText', 'mandoInfo'
  ],
  filterableAttributes: [
    'mandoIds', 'uploadDate', 'processed'
  ]
}
```

## 🔧 Integración con el Frontend

### Hook de Búsqueda Actualizado
El hook `useSearchMandos` ahora puede usar tanto la búsqueda SQL tradicional como MeiliSearch.

### Componente de Autocompletado
Nuevo componente que se integra con la barra de búsqueda existente.

## 🚦 Estados del Sistema

### ✅ MeiliSearch Activo
- Búsquedas más rápidas y precisas
- Autocompletado funcionando
- Tolerancia a errores tipográficos
- Ranking inteligente de resultados

### ⚠️ MeiliSearch Inactivo  
- Fallback automático a búsqueda SQL
- Funcionalidad básica mantenida
- Sin autocompletado avanzado

## 📊 Ventajas de MeiliSearch

### vs Búsqueda SQL Tradicional
- **Velocidad**: 10-100x más rápido
- **Relevancia**: Ranking inteligente de resultados
- **Tolerancia**: Errores tipográficos automaticamente corregidos
- **Flexibilidad**: Búsqueda en lenguaje natural
- **Escalabilidad**: Maneja millones de documentos

### Ejemplos de Búsquedas Mejoradas
```text
Búsqueda tradicional: "Citroen C4" (exacto)
MeiliSearch: "citron c4", "citroen c 4", "c4 citroen" ✅

Búsqueda tradicional: Solo coincidencias exactas
MeiliSearch: "mando 3 botones KD900" encuentra todos los relacionados ✅

Búsqueda tradicional: Un campo a la vez
MeiliSearch: Búsqueda cross-field inteligente ✅
```

## 🔧 Comandos Útiles

```bash
# Verificar estado de MeiliSearch
curl http://localhost:7700/health

# Ver estadísticas de índices
curl http://localhost:7700/stats

# Resincronizar datos
npm run meilisearch:sync

# Reiniciar con datos limpios
# (Detener MeiliSearch, eliminar carpeta data, reiniciar y resincronizar)
```

## 🛠️ Troubleshooting

### Problema: MeiliSearch no inicia
```bash
# Verificar puerto disponible
netstat -an | findstr 7700

# Cambiar puerto si es necesario
meilisearch --http-addr 127.0.0.1:7701 --master-key your_key
```

### Problema: Error de conexión
- ✅ Verificar que MEILISEARCH_HOST esté correcto
- ✅ Verificar que MeiliSearch esté ejecutándose
- ✅ Verificar firewall/antivirus

### Problema: Datos no sincronizados
```bash
# Forzar resincronización
npm run meilisearch:sync
```

## 📈 Próximas Mejoras (Fase 7)

- [ ] **Búsqueda por similitud**: "Encuentra mandos similares"
- [ ] **Búsqueda geográfica**: Si agregamos datos de ubicación
- [ ] **Analytics de búsqueda**: Qué buscan más los usuarios
- [ ] **A/B Testing**: Comparar algoritmos de ranking
- [ ] **Búsqueda multiidioma**: Soporte para otros idiomas

---

**🎉 Con MeiliSearch configurado, tu aplicación ahora tiene búsqueda de nivel profesional!**