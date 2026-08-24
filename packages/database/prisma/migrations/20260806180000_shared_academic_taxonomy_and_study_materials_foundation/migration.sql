-- CreateEnum
CREATE TYPE "StudyMaterialContentType" AS ENUM ('ARTICLE', 'STUDY_NOTE', 'LESSON', 'CHAPTER', 'GUIDE', 'REFERENCE');

-- CreateEnum
CREATE TYPE "StudyMaterialRecordStatus" AS ENUM ('ACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "StudyMaterialLocaleStatus" AS ENUM ('DRAFT');

-- CreateTable
CREATE TABLE "academic_categories" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameKn" TEXT NOT NULL,
    "shortNameEn" TEXT,
    "shortNameKn" TEXT,
    "slugEn" TEXT NOT NULL,
    "slugKn" TEXT NOT NULL,
    "descriptionEn" TEXT,
    "descriptionKn" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdByAdminId" TEXT,
    "updatedByAdminId" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "academic_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "academic_subcategories" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameKn" TEXT NOT NULL,
    "shortNameEn" TEXT,
    "shortNameKn" TEXT,
    "slugEn" TEXT NOT NULL,
    "slugKn" TEXT NOT NULL,
    "descriptionEn" TEXT,
    "descriptionKn" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdByAdminId" TEXT,
    "updatedByAdminId" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "academic_subcategories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "academic_topics" (
    "id" TEXT NOT NULL,
    "subcategoryId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameKn" TEXT NOT NULL,
    "shortNameEn" TEXT,
    "shortNameKn" TEXT,
    "slugEn" TEXT NOT NULL,
    "slugKn" TEXT NOT NULL,
    "descriptionEn" TEXT,
    "descriptionKn" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdByAdminId" TEXT,
    "updatedByAdminId" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "academic_topics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "academic_knowledge_areas" (
    "id" TEXT NOT NULL,
    "topicId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameKn" TEXT NOT NULL,
    "shortNameEn" TEXT,
    "shortNameKn" TEXT,
    "slugEn" TEXT NOT NULL,
    "slugKn" TEXT NOT NULL,
    "descriptionEn" TEXT,
    "descriptionKn" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdByAdminId" TEXT,
    "updatedByAdminId" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "academic_knowledge_areas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "study_materials" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "contentType" "StudyMaterialContentType" NOT NULL,
    "recordStatus" "StudyMaterialRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdByAdminId" TEXT,
    "updatedByAdminId" TEXT,
    "archivedAt" TIMESTAMP(3),
    "archivedByAdminId" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "study_materials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "study_material_locales" (
    "id" TEXT NOT NULL,
    "studyMaterialId" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "shortTitle" TEXT,
    "slug" TEXT NOT NULL,
    "summary" TEXT,
    "contentJson" JSONB,
    "plainTextContent" TEXT,
    "localeStatus" "StudyMaterialLocaleStatus" NOT NULL DEFAULT 'DRAFT',
    "createdByAdminId" TEXT,
    "updatedByAdminId" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "study_material_locales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "study_material_taxonomy_mappings" (
    "id" TEXT NOT NULL,
    "studyMaterialId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "subcategoryId" TEXT NOT NULL,
    "topicId" TEXT NOT NULL,
    "knowledgeAreaId" TEXT,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdByAdminId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "study_material_taxonomy_mappings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "academic_categories_code_key" ON "academic_categories"("code");

-- CreateIndex
CREATE UNIQUE INDEX "academic_categories_slugEn_key" ON "academic_categories"("slugEn");

-- CreateIndex
CREATE UNIQUE INDEX "academic_categories_slugKn_key" ON "academic_categories"("slugKn");

-- CreateIndex
CREATE INDEX "academic_categories_code_idx" ON "academic_categories"("code");

-- CreateIndex
CREATE INDEX "academic_categories_isActive_displayOrder_idx" ON "academic_categories"("isActive", "displayOrder");

-- CreateIndex
CREATE INDEX "academic_subcategories_categoryId_displayOrder_idx" ON "academic_subcategories"("categoryId", "displayOrder");

-- CreateIndex
CREATE INDEX "academic_subcategories_categoryId_isActive_idx" ON "academic_subcategories"("categoryId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "academic_subcategories_categoryId_code_key" ON "academic_subcategories"("categoryId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "academic_subcategories_categoryId_slugEn_key" ON "academic_subcategories"("categoryId", "slugEn");

-- CreateIndex
CREATE UNIQUE INDEX "academic_subcategories_categoryId_slugKn_key" ON "academic_subcategories"("categoryId", "slugKn");

-- CreateIndex
CREATE INDEX "academic_topics_subcategoryId_displayOrder_idx" ON "academic_topics"("subcategoryId", "displayOrder");

-- CreateIndex
CREATE INDEX "academic_topics_subcategoryId_isActive_idx" ON "academic_topics"("subcategoryId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "academic_topics_subcategoryId_code_key" ON "academic_topics"("subcategoryId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "academic_topics_subcategoryId_slugEn_key" ON "academic_topics"("subcategoryId", "slugEn");

-- CreateIndex
CREATE UNIQUE INDEX "academic_topics_subcategoryId_slugKn_key" ON "academic_topics"("subcategoryId", "slugKn");

-- CreateIndex
CREATE INDEX "academic_knowledge_areas_topicId_displayOrder_idx" ON "academic_knowledge_areas"("topicId", "displayOrder");

-- CreateIndex
CREATE INDEX "academic_knowledge_areas_topicId_isActive_idx" ON "academic_knowledge_areas"("topicId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "academic_knowledge_areas_topicId_code_key" ON "academic_knowledge_areas"("topicId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "academic_knowledge_areas_topicId_slugEn_key" ON "academic_knowledge_areas"("topicId", "slugEn");

-- CreateIndex
CREATE UNIQUE INDEX "academic_knowledge_areas_topicId_slugKn_key" ON "academic_knowledge_areas"("topicId", "slugKn");

-- CreateIndex
CREATE UNIQUE INDEX "study_materials_code_key" ON "study_materials"("code");

-- CreateIndex
CREATE INDEX "study_materials_code_idx" ON "study_materials"("code");

-- CreateIndex
CREATE INDEX "study_materials_contentType_recordStatus_idx" ON "study_materials"("contentType", "recordStatus");

-- CreateIndex
CREATE INDEX "study_materials_updatedAt_idx" ON "study_materials"("updatedAt");

-- CreateIndex
CREATE INDEX "study_material_locales_language_slug_idx" ON "study_material_locales"("language", "slug");

-- CreateIndex
CREATE INDEX "study_material_locales_studyMaterialId_language_idx" ON "study_material_locales"("studyMaterialId", "language");

-- CreateIndex
CREATE UNIQUE INDEX "study_material_locales_studyMaterialId_language_key" ON "study_material_locales"("studyMaterialId", "language");

-- CreateIndex
CREATE UNIQUE INDEX "study_material_locales_language_slug_key" ON "study_material_locales"("language", "slug");

-- CreateIndex
CREATE INDEX "study_material_taxonomy_mappings_studyMaterialId_idx" ON "study_material_taxonomy_mappings"("studyMaterialId");

-- CreateIndex
CREATE INDEX "study_material_taxonomy_mappings_categoryId_idx" ON "study_material_taxonomy_mappings"("categoryId");

-- CreateIndex
CREATE INDEX "study_material_taxonomy_mappings_subcategoryId_idx" ON "study_material_taxonomy_mappings"("subcategoryId");

-- CreateIndex
CREATE INDEX "study_material_taxonomy_mappings_topicId_idx" ON "study_material_taxonomy_mappings"("topicId");

-- CreateIndex
CREATE INDEX "study_material_taxonomy_mappings_knowledgeAreaId_idx" ON "study_material_taxonomy_mappings"("knowledgeAreaId");

-- CreateIndex
CREATE INDEX "study_material_taxonomy_mappings_studyMaterialId_isPrimary_idx" ON "study_material_taxonomy_mappings"("studyMaterialId", "isPrimary");

-- CreateIndex
CREATE UNIQUE INDEX "study_material_taxonomy_mappings_studyMaterialId_categoryId_key" ON "study_material_taxonomy_mappings"("studyMaterialId", "categoryId", "subcategoryId", "topicId", "knowledgeAreaId");

-- AddForeignKey
ALTER TABLE "academic_subcategories" ADD CONSTRAINT "academic_subcategories_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "academic_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "academic_topics" ADD CONSTRAINT "academic_topics_subcategoryId_fkey" FOREIGN KEY ("subcategoryId") REFERENCES "academic_subcategories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "academic_knowledge_areas" ADD CONSTRAINT "academic_knowledge_areas_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "academic_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "study_material_locales" ADD CONSTRAINT "study_material_locales_studyMaterialId_fkey" FOREIGN KEY ("studyMaterialId") REFERENCES "study_materials"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "study_material_taxonomy_mappings" ADD CONSTRAINT "study_material_taxonomy_mappings_studyMaterialId_fkey" FOREIGN KEY ("studyMaterialId") REFERENCES "study_materials"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "study_material_taxonomy_mappings" ADD CONSTRAINT "study_material_taxonomy_mappings_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "academic_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "study_material_taxonomy_mappings" ADD CONSTRAINT "study_material_taxonomy_mappings_subcategoryId_fkey" FOREIGN KEY ("subcategoryId") REFERENCES "academic_subcategories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "study_material_taxonomy_mappings" ADD CONSTRAINT "study_material_taxonomy_mappings_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "academic_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "study_material_taxonomy_mappings" ADD CONSTRAINT "study_material_taxonomy_mappings_knowledgeAreaId_fkey" FOREIGN KEY ("knowledgeAreaId") REFERENCES "academic_knowledge_areas"("id") ON DELETE SET NULL ON UPDATE CASCADE;
