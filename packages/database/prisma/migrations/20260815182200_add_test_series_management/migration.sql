-- CreateEnum
CREATE TYPE "TestSeriesWorkflowStatus" AS ENUM ('DRAFT', 'REVIEW_PENDING', 'CHANGES_REQUESTED', 'APPROVED', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "TestSeriesReleaseMode" AS ENUM ('ALL_AVAILABLE', 'SCHEDULED', 'SEQUENTIAL');

-- CreateEnum
CREATE TYPE "SeriesQuestionReusePolicy" AS ENUM ('ALLOW_REPEATS', 'NO_REPEAT');

-- CreateEnum
CREATE TYPE "SeriesTestEntryType" AS ENUM ('PRACTICE', 'RANKED');

-- CreateTable
CREATE TABLE "test_series_sequence_counters" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "lastValue" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "test_series_sequence_counters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_series" (
    "id" TEXT NOT NULL,
    "seqNumber" INTEGER,
    "code" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "titleKn" TEXT NOT NULL,
    "descriptionEn" TEXT,
    "descriptionKn" TEXT,
    "instructionsEn" TEXT,
    "instructionsKn" TEXT,
    "examCycleId" TEXT NOT NULL,
    "examStageId" TEXT,
    "examPaperId" TEXT,
    "accessClassification" "TestAccessClassification" NOT NULL DEFAULT 'FREE',
    "releaseMode" "TestSeriesReleaseMode" NOT NULL DEFAULT 'ALL_AVAILABLE',
    "questionReusePolicy" "SeriesQuestionReusePolicy" NOT NULL DEFAULT 'NO_REPEAT',
    "seriesStartAt" TIMESTAMP(3),
    "seriesEndAt" TIMESTAMP(3),
    "status" "TestSeriesWorkflowStatus" NOT NULL DEFAULT 'DRAFT',
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "rejectionReason" TEXT,
    "createdByAdminId" TEXT,
    "submittedByAdminId" TEXT,
    "reviewedByAdminId" TEXT,
    "approvedByAdminId" TEXT,
    "publishedByAdminId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "test_series_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_series_tests" (
    "id" TEXT NOT NULL,
    "testSeriesId" TEXT NOT NULL,
    "mockTestId" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "entryType" "SeriesTestEntryType" NOT NULL DEFAULT 'PRACTICE',
    "availableFrom" TIMESTAMP(3),
    "availableUntil" TIMESTAMP(3),
    "labelEn" TEXT,
    "labelKn" TEXT,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "test_series_tests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "test_series_seqNumber_key" ON "test_series"("seqNumber");

-- CreateIndex
CREATE UNIQUE INDEX "test_series_code_key" ON "test_series"("code");

-- CreateIndex
CREATE INDEX "test_series_code_idx" ON "test_series"("code");

-- CreateIndex
CREATE INDEX "test_series_status_idx" ON "test_series"("status");

-- CreateIndex
CREATE INDEX "test_series_examCycleId_idx" ON "test_series"("examCycleId");

-- CreateIndex
CREATE INDEX "test_series_isPublished_idx" ON "test_series"("isPublished");

-- CreateIndex
CREATE INDEX "test_series_tests_testSeriesId_idx" ON "test_series_tests"("testSeriesId");

-- CreateIndex
CREATE INDEX "test_series_tests_mockTestId_idx" ON "test_series_tests"("mockTestId");

-- CreateIndex
CREATE UNIQUE INDEX "test_series_tests_testSeriesId_mockTestId_key" ON "test_series_tests"("testSeriesId", "mockTestId");

-- CreateIndex
CREATE UNIQUE INDEX "test_series_tests_testSeriesId_orderIndex_key" ON "test_series_tests"("testSeriesId", "orderIndex");

-- AddForeignKey
ALTER TABLE "test_series" ADD CONSTRAINT "test_series_examCycleId_fkey" FOREIGN KEY ("examCycleId") REFERENCES "exam_cycles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_series" ADD CONSTRAINT "test_series_examStageId_fkey" FOREIGN KEY ("examStageId") REFERENCES "exam_stages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_series" ADD CONSTRAINT "test_series_examPaperId_fkey" FOREIGN KEY ("examPaperId") REFERENCES "exam_papers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_series_tests" ADD CONSTRAINT "test_series_tests_testSeriesId_fkey" FOREIGN KEY ("testSeriesId") REFERENCES "test_series"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_series_tests" ADD CONSTRAINT "test_series_tests_mockTestId_fkey" FOREIGN KEY ("mockTestId") REFERENCES "mock_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
