-- CreateTable
CREATE TABLE "accounts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "provider_account_id" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,
    CONSTRAINT "accounts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "session_token" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "expires" DATETIME NOT NULL,
    CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "email" TEXT NOT NULL,
    "email_verified" DATETIME,
    "image" TEXT,
    "password" TEXT,
    "role" TEXT NOT NULL DEFAULT 'TECNICO',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_login" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "verification_tokens" (
    "identifier" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "mandos" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "marca" TEXT NOT NULL,
    "modelo" TEXT NOT NULL,
    "año_inicio" INTEGER NOT NULL,
    "año_fin" INTEGER,
    "imagen_url" TEXT,
    "botones" INTEGER NOT NULL,
    "chip_transponder" TEXT,
    "compatibilidad_kd900" BOOLEAN NOT NULL DEFAULT false,
    "compatibilidad_kd_x2" BOOLEAN NOT NULL DEFAULT false,
    "referencia_original" TEXT,
    "glosario_codes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "glosario_entries" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "codigo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "detalles" TEXT,
    "categoria" TEXT NOT NULL DEFAULT 'Referencias',
    "ejemplos" TEXT,
    "referencias" TEXT,
    "mandos_afectados" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "pdf_documents" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "filename" TEXT NOT NULL,
    "original_name" TEXT NOT NULL,
    "file_url" TEXT NOT NULL,
    "file_size" INTEGER NOT NULL,
    "extracted_text" TEXT,
    "upload_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processed" BOOLEAN NOT NULL DEFAULT false,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "mando_pdf_documents" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "mando_id" TEXT NOT NULL,
    "pdf_document_id" TEXT NOT NULL,
    "page_numbers" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "mando_pdf_documents_mando_id_fkey" FOREIGN KEY ("mando_id") REFERENCES "mandos" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "mando_pdf_documents_pdf_document_id_fkey" FOREIGN KEY ("pdf_document_id") REFERENCES "pdf_documents" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "accounts_provider_provider_account_id_key" ON "accounts"("provider", "provider_account_id");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_session_token_key" ON "sessions"("session_token");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "verification_tokens_token_key" ON "verification_tokens"("token");

-- CreateIndex
CREATE UNIQUE INDEX "verification_tokens_identifier_token_key" ON "verification_tokens"("identifier", "token");

-- CreateIndex
CREATE INDEX "mandos_marca_modelo_idx" ON "mandos"("marca", "modelo");

-- CreateIndex
CREATE INDEX "mandos_año_inicio_año_fin_idx" ON "mandos"("año_inicio", "año_fin");

-- CreateIndex
CREATE UNIQUE INDEX "glosario_entries_codigo_key" ON "glosario_entries"("codigo");

-- CreateIndex
CREATE INDEX "glosario_entries_codigo_idx" ON "glosario_entries"("codigo");

-- CreateIndex
CREATE INDEX "glosario_entries_categoria_idx" ON "glosario_entries"("categoria");

-- CreateIndex
CREATE UNIQUE INDEX "mando_pdf_documents_mando_id_pdf_document_id_key" ON "mando_pdf_documents"("mando_id", "pdf_document_id");
