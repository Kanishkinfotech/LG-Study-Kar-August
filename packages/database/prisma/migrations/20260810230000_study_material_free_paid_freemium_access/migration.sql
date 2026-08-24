-- CreateEnum
CREATE TYPE "StudyMaterialAccessType" AS ENUM ('FREE', 'PAID', 'FREEMIUM');

-- CreateEnum
CREATE TYPE "StudyMaterialPreviewMode" AS ENUM ('FULL', 'SUMMARY_ONLY', 'CONTENT_BOUNDARY');

-- CreateTable
CREATE TABLE "study_material_access_policies" (
    "id" TEXT NOT NULL,
    "studyMaterialId" TEXT NOT NULL,
    "accessType" "StudyMaterialAccessType" NOT NULL DEFAULT 'FREE',
    "entitlementKey" TEXT NOT NULL,
    "teaserMode" TEXT NOT NULL DEFAULT 'SUMMARY_ONLY',
    "freeMcqSampleCount" INTEGER NOT NULL DEFAULT 0,
    "freeQuickRevisionSampleCount" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdByAdminId" TEXT,
    "updatedByAdminId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "study_material_access_policies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "study_material_locale_preview_configs" (
    "id" TEXT NOT NULL,
    "accessPolicyId" TEXT NOT NULL,
    "localeRevisionId" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "previewMode" "StudyMaterialPreviewMode" NOT NULL DEFAULT 'FULL',
    "previewEndNodeId" TEXT,
    "previewEndInclusive" BOOLEAN NOT NULL DEFAULT true,
    "paywallTitle" TEXT,
    "paywallMessage" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdByAdminId" TEXT,
    "updatedByAdminId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "study_material_locale_preview_configs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "study_material_access_policies_studyMaterialId_key" ON "study_material_access_policies"("studyMaterialId");

-- CreateIndex
CREATE UNIQUE INDEX "study_material_access_policies_entitlementKey_key" ON "study_material_access_policies"("entitlementKey");

-- CreateIndex
CREATE INDEX "study_material_access_policies_studyMaterialId_idx" ON "study_material_access_policies"("studyMaterialId");

-- CreateIndex
CREATE INDEX "study_material_access_policies_accessType_idx" ON "study_material_access_policies"("accessType");

-- CreateIndex
CREATE INDEX "study_material_access_policies_entitlementKey_idx" ON "study_material_access_policies"("entitlementKey");

-- CreateIndex
CREATE INDEX "study_material_locale_preview_configs_accessPolicyId_idx" ON "study_material_locale_preview_configs"("accessPolicyId");

-- CreateIndex
CREATE INDEX "study_material_locale_preview_configs_localeRevisionId_idx" ON "study_material_locale_preview_configs"("localeRevisionId");

-- CreateIndex
CREATE UNIQUE INDEX "study_material_locale_preview_configs_accessPolicyId_locale_key" ON "study_material_locale_preview_configs"("accessPolicyId", "localeRevisionId");

-- AddForeignKey
ALTER TABLE "study_material_access_policies" ADD CONSTRAINT "study_material_access_policies_studyMaterialId_fkey" FOREIGN KEY ("studyMaterialId") REFERENCES "study_materials"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "study_material_locale_preview_configs" ADD CONSTRAINT "study_material_locale_preview_configs_accessPolicyId_fkey" FOREIGN KEY ("accessPolicyId") REFERENCES "study_material_access_policies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "study_material_locale_preview_configs" ADD CONSTRAINT "study_material_locale_preview_configs_localeRevisionId_fkey" FOREIGN KEY ("localeRevisionId") REFERENCES "study_material_locale_revisions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
