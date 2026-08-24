-- CreateEnum
CREATE TYPE "StudyMaterialLocaleRevisionStatus" AS ENUM ('DRAFT', 'REVIEW_PENDING', 'CHANGES_REQUESTED', 'APPROVED', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "StudyMaterialReviewAction" AS ENUM ('SUBMITTED', 'COMMENTED', 'CHANGES_REQUESTED', 'RESUBMITTED', 'APPROVED', 'PUBLISHED', 'ARCHIVED');

-- CreateTable
CREATE TABLE "study_material_locale_revisions" (
    "id" TEXT NOT NULL,
    "studyMaterialLocaleId" TEXT NOT NULL,
    "revisionNumber" INTEGER NOT NULL DEFAULT 1,
    "sourceRevisionId" TEXT,
    "title" TEXT NOT NULL,
    "shortTitle" TEXT,
    "slug" TEXT NOT NULL,
    "summary" TEXT,
    "contentJson" JSONB,
    "plainTextContent" TEXT,
    "metaTitle" TEXT,
    "metaDescription" TEXT,
    "socialTitle" TEXT,
    "socialDescription" TEXT,
    "canonicalUrl" TEXT,
    "robotsIndex" BOOLEAN NOT NULL DEFAULT true,
    "robotsFollow" BOOLEAN NOT NULL DEFAULT true,
    "status" "StudyMaterialLocaleRevisionStatus" NOT NULL DEFAULT 'DRAFT',
    "reviewSubmittedAt" TIMESTAMP(3),
    "reviewedAt" TIMESTAMP(3),
    "reviewedByAdminId" TEXT,
    "approvedAt" TIMESTAMP(3),
    "approvedByAdminId" TEXT,
    "publishedAt" TIMESTAMP(3),
    "publishedByAdminId" TEXT,
    "archivedAt" TIMESTAMP(3),
    "isCurrentDraft" BOOLEAN NOT NULL DEFAULT true,
    "isCurrentPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdByAdminId" TEXT,
    "updatedByAdminId" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "study_material_locale_revisions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "study_material_review_events" (
    "id" TEXT NOT NULL,
    "localeRevisionId" TEXT NOT NULL,
    "action" "StudyMaterialReviewAction" NOT NULL,
    "comment" TEXT,
    "adminUserId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "study_material_review_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "study_material_locale_revisions_studyMaterialLocaleId_revi_key" ON "study_material_locale_revisions"("studyMaterialLocaleId", "revisionNumber");

-- CreateIndex
CREATE INDEX "study_material_locale_revisions_studyMaterialLocaleId_st_idx" ON "study_material_locale_revisions"("studyMaterialLocaleId", "status");

-- CreateIndex
CREATE INDEX "study_material_locale_revisions_status_idx" ON "study_material_locale_revisions"("status");

-- CreateIndex
CREATE INDEX "sm_locale_rev_draft_idx" ON "study_material_locale_revisions"("studyMaterialLocaleId", "isCurrentDraft");

-- CreateIndex
CREATE INDEX "sm_locale_rev_pub_idx" ON "study_material_locale_revisions"("studyMaterialLocaleId", "isCurrentPublished");

-- CreateIndex
CREATE INDEX "study_material_review_events_localeRevisionId_idx" ON "study_material_review_events"("localeRevisionId");

-- CreateIndex
CREATE INDEX "study_material_review_events_adminUserId_idx" ON "study_material_review_events"("adminUserId");

-- CreateIndex
CREATE INDEX "study_material_review_events_createdAt_idx" ON "study_material_review_events"("createdAt");

-- AddForeignKey
ALTER TABLE "study_material_locale_revisions" ADD CONSTRAINT "study_material_locale_revisions_studyMaterialLocaleId_fkey" FOREIGN KEY ("studyMaterialLocaleId") REFERENCES "study_material_locales"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "study_material_locale_revisions" ADD CONSTRAINT "study_material_locale_revisions_sourceRevisionId_fkey" FOREIGN KEY ("sourceRevisionId") REFERENCES "study_material_locale_revisions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "study_material_review_events" ADD CONSTRAINT "study_material_review_events_localeRevisionId_fkey" FOREIGN KEY ("localeRevisionId") REFERENCES "study_material_locale_revisions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
