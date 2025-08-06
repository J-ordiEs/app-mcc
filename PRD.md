Claro, aquí tienes un **PRD (Product Requirements Document)** estructurado para una aplicación en **Next.js** que te permita gestionar, consultar y buscar eficientemente la información técnica sobre mandos de coches, basada en la documentación PDF que actualmente manejan.

---

# 📄 **PRD – Aplicación de Gestión y Consulta de Documentación Técnica de Mandos de Coche**

---

## 🧩 **1. Objetivo del Proyecto**

Desarrollar una aplicación web utilizando **Next.js** que permita **centralizar, estructurar y consultar eficientemente** toda la información técnica (especificaciones, procedimientos, compatibilidades, incidencias, etc.) relacionada con **mandos de coches** (como Citroën, DS y otras marcas). Esto reemplazará el actual sistema de consulta manual en PDFs dispersos y facilitará la búsqueda precisa de modelos y procedimientos.

---

## 🧑‍💻 **2. Usuarios Objetivo**

* Técnicos en programación de mandos.
* Personal de recepción o soporte técnico.
* Administradores del sistema documental.

---

## 🔍 **3. Casos de Uso Principales**

### 3.1. **Búsqueda de información de un mando**

* Por marca (Citroën, Peugeot, etc.)
* Por modelo (C1, C2, etc.)
* Por año de fabricación
* Por tipo de chip / transponder
* Por referencia original
* Por compatibilidad KD900 / KD-X2
* Por incidencias (ej. códigos del glosario como “(19)”, “(21)”)

### 3.2. **Visualización de ficha técnica del mando**

* Imagen del mando.
* Modelo, año, cantidad de botones.
* Transponder / chip.
* Compatibilidad y codificación.
* Glosario técnico y advertencias específicas.
* Herramientas necesarias para programarlo.
* Procedimientos especiales.

### 3.3. **Gestión de glosario técnico**

* Acceso rápido a cada código de observación (ej. (19), (25)).
* Relación de glosario con los modelos afectados.

### 3.4. **Carga y digitalización de PDFs**

* Panel de administración para subir nuevos PDFs.
* Sistema para estructurar la información (OCR y parsing automático/manual).
* Asociación de glosarios a modelos concretos.

### 3.5. **Mantenimiento de la base de datos técnica**

* CRUD para fichas de mandos.
* Asociación o actualización de imágenes.
* Control de versiones y notas internas.

---

## 🧱 **4. Estructura General del Sistema**

### Frontend (Next.js)

* Búsqueda avanzada (modelo, chip, compatibilidad, años).
* Vista de detalle del mando.
* Vista de incidencias y glosario.
* Panel de administración (protegido con login).

### Backend/API

* Node.js con base de datos (PostgreSQL o MongoDB).
* Indexado de documentos PDF con OCR (Tesseract.js o servicio externo).
* Motor de búsqueda con soporte semántico (ElasticSearch o MeiliSearch).

### Base de Datos

* **Mandos**: modelo, imagen, años, chip, botones, glosario, referencias.
* **Glosario**: código, descripción, modelos relacionados.
* **PDFs**: archivos originales, estructura interna (páginas, índice).
* **Usuarios**: permisos y roles.

---

## 🧪 **5. Funcionalidades Técnicas**

| Función                             | Descripción                                                    |
| ----------------------------------- | -------------------------------------------------------------- |
| 🔍 Búsqueda Inteligente             | Busca mandos por nombre, código, características o incidencias |
| 📂 Visualización de ficha técnica   | Página detallada por mando con toda su información             |
| 🧠 Motor de búsqueda semántico      | Mejora la precisión al buscar información compleja             |
| 🗂️ Glosario técnico interactivo    | Acceso directo al glosario y vínculos con modelos afectados    |
| 🧾 Subida e indexado de PDFs        | OCR automático para lectura de texto en documentos             |
| 🧑‍🔧 Modo técnico y administrativo | Control de acceso según perfil de usuario                      |

---

## 🖥️ **6. Wireframes Iniciales (Sugerencia)**

1. **Inicio / Búsqueda**

   * Barra de búsqueda + filtros
   * Resultados en formato tarjeta

2. **Ficha técnica de mando**

   * Imagen
   * Detalles técnicos
   * Enlaces a glosario
   * Botones de copiar info / exportar PDF

3. **Glosario**

   * Lista de códigos con descripciones
   * Búsqueda por código o palabra clave
   * Acceso a modelos relacionados

4. **Administrador**

   * Subida de PDFs
   * Editor de fichas
   * Gestión de usuarios y permisos

---

## 🔐 **7. Seguridad y Autenticación**

* Login con email + contraseña.
* Roles: técnico, administrador.
* Historial de cambios en fichas y documentos.

---

## 📆 **8. Roadmap de Desarrollo**

| Fase | Descripción                                       | Tiempo estimado |
| ---- | ------------------------------------------------- | --------------- |
| F1   | Estructura básica (UI + búsqueda simple + fichas) | 2 semanas       |
| F2   | Glosario técnico interactivo                      | 1 semana        |
| F3   | Subida e indexado de PDFs                         | 2 semanas       |
| F4   | Motor de búsqueda semántico + filtros avanzados   | 2 semanas       |
| F5   | Panel de administración completo                  | 1-2 semanas     |
| F6   | Seguridad, pruebas y despliegue                   | 1 semana        |

---

## ⚙️ **9. Requerimientos Técnicos**

* **Framework**: Next.js 14+
* **Base de datos**: PostgreSQL / MongoDB
* **OCR**: Tesseract.js o API externa
* **Buscador**: MeiliSearch / ElasticSearch
* **Almacenamiento de PDFs e imágenes**: Cloudinary / S3
* **Autenticación**: NextAuth

---

¿Quieres que te ayude a crear el esquema de la base de datos, las rutas de la API o los wireframes también?
