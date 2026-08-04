-- CreateEnum
CREATE TYPE "ExamCycleStatus" AS ENUM ('DRAFT', 'REVIEW_PENDING', 'CHANGES_REQUESTED', 'APPROVED', 'PUBLISHED', 'CLOSED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ExamVisibility" AS ENUM ('PRIVATE', 'UNLISTED', 'PUBLIC');

-- CreateEnum
CREATE TYPE "ImportantDateType" AS ENUM ('NOTIFICATION', 'APPLICATION_START', 'APPLICATION_END', 'FEE_PAYMENT_END', 'CORRECTION_WINDOW', 'ADMIT_CARD', 'EXAM', 'RESULT', 'CUSTOM');

-- CreateEnum
CREATE TYPE "OfficialResourceType" AS ENUM ('OFFICIAL_NOTIFICATION', 'OFFICIAL_WEBSITE', 'APPLICATION', 'INSTRUCTIONS', 'CALENDAR', 'OTHER');

-- CreateTable
CREATE TABLE "exam_authorities" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameKn" TEXT NOT NULL,
    "shortNameEn" TEXT,
    "shortNameKn" TEXT,
    "descriptionEn" TEXT,
    "descriptionKn" TEXT,
    "officialWebsiteUrl" TEXT,
    "logoUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdByAdminId" TEXT,
    "updatedByAdminId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exam_authorities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_programmes" (
    "id" TEXT NOT NULL,
    "authorityId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameKn" TEXT NOT NULL,
    "shortNameEn" TEXT,
    "shortNameKn" TEXT,
    "descriptionEn" TEXT,
    "descriptionKn" TEXT,
    "overviewEn" TEXT,
    "overviewKn" TEXT,
    "eligibilitySummaryEn" TEXT,
    "eligibilitySummaryKn" TEXT,
    "selectionProcessSummaryEn" TEXT,
    "selectionProcessSummaryKn" TEXT,
    "officialProgrammeUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdByAdminId" TEXT,
    "updatedByAdminId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exam_programmes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_cycles" (
    "id" TEXT NOT NULL,
    "programmeId" TEXT NOT NULL,
    "cycleCode" TEXT NOT NULL,
    "cycleYear" INTEGER NOT NULL,
    "titleEn" TEXT NOT NULL,
    "titleKn" TEXT NOT NULL,
    "descriptionEn" TEXT,
    "descriptionKn" TEXT,
    "notificationNumber" TEXT,
    "notificationDate" TIMESTAMP(3),
    "applicationStartDate" TIMESTAMP(3),
    "applicationEndDate" TIMESTAMP(3),
    "feePaymentEndDate" TIMESTAMP(3),
    "tentativeExamDate" TIMESTAMP(3),
    "resultDate" TIMESTAMP(3),
    "officialNotificationUrl" TEXT,
    "applicationUrl" TEXT,
    "status" "ExamCycleStatus" NOT NULL DEFAULT 'DRAFT',
    "visibility" "ExamVisibility" NOT NULL DEFAULT 'PRIVATE',
    "reviewSubmittedAt" TIMESTAMP(3),
    "reviewedAt" TIMESTAMP(3),
    "reviewedByAdminId" TEXT,
    "publishedAt" TIMESTAMP(3),
    "publishedByAdminId" TEXT,
    "closedAt" TIMESTAMP(3),
    "archivedAt" TIMESTAMP(3),
    "createdByAdminId" TEXT,
    "updatedByAdminId" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exam_cycles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_eligibility" (
    "id" TEXT NOT NULL,
    "examCycleId" TEXT NOT NULL,
    "minimumAge" INTEGER,
    "maximumAge" INTEGER,
    "ageCalculatedOn" TIMESTAMP(3),
    "minimumEducationEn" TEXT,
    "minimumEducationKn" TEXT,
    "nationalityRequirementEn" TEXT,
    "nationalityRequirementKn" TEXT,
    "domicileRequirementEn" TEXT,
    "domicileRequirementKn" TEXT,
    "attemptsSummaryEn" TEXT,
    "attemptsSummaryKn" TEXT,
    "additionalCriteriaEn" TEXT,
    "additionalCriteriaKn" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exam_eligibility_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_important_dates" (
    "id" TEXT NOT NULL,
    "examCycleId" TEXT NOT NULL,
    "type" "ImportantDateType" NOT NULL DEFAULT 'CUSTOM',
    "labelEn" TEXT NOT NULL,
    "labelKn" TEXT NOT NULL,
    "startAt" TIMESTAMP(3) NOT NULL,
    "endAt" TIMESTAMP(3),
    "isTentative" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exam_important_dates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_official_resources" (
    "id" TEXT NOT NULL,
    "examCycleId" TEXT NOT NULL,
    "resourceType" "OfficialResourceType" NOT NULL DEFAULT 'OTHER',
    "labelEn" TEXT NOT NULL,
    "labelKn" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exam_official_resources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_seo" (
    "id" TEXT NOT NULL,
    "examCycleId" TEXT NOT NULL,
    "slugEn" TEXT NOT NULL,
    "slugKn" TEXT NOT NULL,
    "metaTitleEn" TEXT,
    "metaTitleKn" TEXT,
    "metaDescriptionEn" TEXT,
    "metaDescriptionKn" TEXT,
    "socialTitleEn" TEXT,
    "socialTitleKn" TEXT,
    "socialDescriptionEn" TEXT,
    "socialDescriptionKn" TEXT,
    "canonicalUrlEn" TEXT,
    "canonicalUrlKn" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exam_seo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "exam_authorities_code_key" ON "exam_authorities"("code");

-- CreateIndex
CREATE UNIQUE INDEX "exam_programmes_code_key" ON "exam_programmes"("code");

-- CreateIndex
CREATE UNIQUE INDEX "exam_cycles_programmeId_cycleCode_key" ON "exam_cycles"("programmeId", "cycleCode");

-- CreateIndex
CREATE UNIQUE INDEX "exam_eligibility_examCycleId_key" ON "exam_eligibility"("examCycleId");

-- CreateIndex
CREATE UNIQUE INDEX "exam_seo_examCycleId_key" ON "exam_seo"("examCycleId");

-- CreateIndex
CREATE UNIQUE INDEX "exam_seo_slugEn_key" ON "exam_seo"("slugEn");

-- CreateIndex
CREATE UNIQUE INDEX "exam_seo_slugKn_key" ON "exam_seo"("slugKn");

-- AddForeignKey
ALTER TABLE "exam_programmes" ADD CONSTRAINT "exam_programmes_authorityId_fkey" FOREIGN KEY ("authorityId") REFERENCES "exam_authorities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_cycles" ADD CONSTRAINT "exam_cycles_programmeId_fkey" FOREIGN KEY ("programmeId") REFERENCES "exam_programmes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_eligibility" ADD CONSTRAINT "exam_eligibility_examCycleId_fkey" FOREIGN KEY ("examCycleId") REFERENCES "exam_cycles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_important_dates" ADD CONSTRAINT "exam_important_dates_examCycleId_fkey" FOREIGN KEY ("examCycleId") REFERENCES "exam_cycles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_official_resources" ADD CONSTRAINT "exam_official_resources_examCycleId_fkey" FOREIGN KEY ("examCycleId") REFERENCES "exam_cycles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_seo" ADD CONSTRAINT "exam_seo_examCycleId_fkey" FOREIGN KEY ("examCycleId") REFERENCES "exam_cycles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
