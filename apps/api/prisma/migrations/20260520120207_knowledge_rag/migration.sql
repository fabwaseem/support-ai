-- CreateEnum
CREATE TYPE "KnowledgeDocStatus" AS ENUM ('pending', 'indexing', 'ready', 'failed');

-- CreateEnum
CREATE TYPE "KnowledgeSourceType" AS ENUM ('upload', 'text');

-- AlterTable
ALTER TABLE "widgets" ADD COLUMN     "businessContext" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "ragEnabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "ragTopK" INTEGER NOT NULL DEFAULT 5;

-- CreateTable
CREATE TABLE "knowledge_documents" (
    "id" TEXT NOT NULL,
    "widgetId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "sourceType" "KnowledgeSourceType" NOT NULL,
    "fileName" TEXT,
    "mimeType" TEXT,
    "storageKey" TEXT,
    "contentPreview" TEXT NOT NULL DEFAULT '',
    "fullTextLength" INTEGER NOT NULL DEFAULT 0,
    "status" "KnowledgeDocStatus" NOT NULL DEFAULT 'pending',
    "errorMessage" TEXT,
    "chunkCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "knowledge_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_chunks" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "widgetId" TEXT NOT NULL,
    "chunkIndex" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "embedding" JSONB NOT NULL,

    CONSTRAINT "knowledge_chunks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "knowledge_documents_storageKey_key" ON "knowledge_documents"("storageKey");

-- CreateIndex
CREATE INDEX "knowledge_documents_widgetId_idx" ON "knowledge_documents"("widgetId");

-- CreateIndex
CREATE INDEX "knowledge_chunks_widgetId_idx" ON "knowledge_chunks"("widgetId");

-- CreateIndex
CREATE INDEX "knowledge_chunks_documentId_idx" ON "knowledge_chunks"("documentId");

-- AddForeignKey
ALTER TABLE "knowledge_documents" ADD CONSTRAINT "knowledge_documents_widgetId_fkey" FOREIGN KEY ("widgetId") REFERENCES "widgets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "knowledge_chunks" ADD CONSTRAINT "knowledge_chunks_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "knowledge_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
