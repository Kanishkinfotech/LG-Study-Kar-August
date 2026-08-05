-- CreateEnum
CREATE TYPE "ExamPatternStatus" AS ENUM ('DRAFT', 'REVIEW_PENDING', 'CHANGES_REQUESTED', 'APPROVED', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ExamStageType" AS ENUM ('PRELIMINARY', 'MAIN', 'INTERVIEW', 'PHYSICAL_TEST', 'SKILL_TEST', 'PRACTICAL_TEST', 'DOCUMENT_VERIFICATION', 'MEDICAL_TEST', 'OTHER');

-- CreateEnum
CREATE TYPE "ExamAssessmentMode" AS ENUM ('OBJECTIVE', 'DESCRIPTIVE', 'INTERVIEW', 'PRACTICAL', 'SKILL', 'PHYSICAL', 'DOCUMENT_VERIFICATION', 'MEDICAL', 'OTHER');

-- CreateEnum
CREATE TYPE "ExamQuestionFormat" AS ENUM ('MCQ_SINGLE_CORRECT', 'MCQ_MULTIPLE_CORRECT', 'TRUE_FALSE', 'MATCHING', 'SHORT_ANSWER', 'LONG_ANSWER', 'ESSAY', 'CASE_STUDY', 'INTERVIEW', 'PRACTICAL', 'SKILL', 'PHYSICAL', 'OTHER');

-- CreateEnum
CREATE TYPE "ExamMediumRule" AS ENUM ('BILINGUAL', 'KANNADA', 'ENGLISH', 'CANDIDATE_CHOICE', 'NOT_APPLICABLE', 'CUSTOM');

-- CreateEnum
CREATE TYPE "NegativeMarkingType" AS ENUM ('NONE', 'FIXED_MARKS', 'PERCENTAGE_OF_QUESTION_MARKS', 'FRACTION_OF_QUESTION_MARKS');

-- CreateEnum
CREATE TYPE "QualifyingRuleType" AS ENUM ('NONE', 'MARKS', 'PERCENTAGE', 'AGGREGATE_MARKS', 'AGGREGATE_PERCENTAGE', 'ALL_QUALIFYING_PAPERS', 'CUSTOM');

-- AlterTable
ALTER TABLE "exam_important_dates" ADD COLUMN "examStageId" TEXT;

-- CreateTable
CREATE TABLE "exam_patterns" (
    "id" TEXT NOT NULL,
    "examCycleId" TEXT NOT NULL,
    "revisionNumber" INTEGER NOT NULL,
    "sourcePatternId" TEXT,
    "titleEn" TEXT NOT NULL,
    "titleKn" TEXT NOT NULL,
    "descriptionEn" TEXT,
    "descriptionKn" TEXT,
    "generalInstructionsEn" TEXT,
    "generalInstructionsKn" TEXT,
    "sourceResourceId" TEXT,
    "sourceReference" TEXT,
    "status" "ExamPatternStatus" NOT NULL DEFAULT 'DRAFT',
    "isCurrent" BOOLEAN NOT NULL DEFAULT false,
    "reviewSubmittedAt" TIMESTAMP(3),
    "reviewedAt" TIMESTAMP(3),
    "reviewedByAdminId" TEXT,
    "approvedAt" TIMESTAMP(3),
    "approvedByAdminId" TEXT,
    "publishedAt" TIMESTAMP(3),
    "publishedByAdminId" TEXT,
    "archivedAt" TIMESTAMP(3),
    "createdByAdminId" TEXT,
    "updatedByAdminId" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exam_patterns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_stages" (
    "id" TEXT NOT NULL,
    "examPatternId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "stageType" "ExamStageType" NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameKn" TEXT NOT NULL,
    "shortNameEn" TEXT,
    "shortNameKn" TEXT,
    "descriptionEn" TEXT,
    "descriptionKn" TEXT,
    "instructionsEn" TEXT,
    "instructionsKn" TEXT,
    "displayOrder" INTEGER NOT NULL,
    "isQualifying" BOOLEAN NOT NULL DEFAULT false,
    "contributesToFinalMerit" BOOLEAN NOT NULL DEFAULT true,
    "qualificationRuleType" "QualifyingRuleType" NOT NULL DEFAULT 'NONE',
    "qualificationValue" DECIMAL(10,2),
    "qualificationRuleEn" TEXT,
    "qualificationRuleKn" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exam_stages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_papers" (
    "id" TEXT NOT NULL,
    "examStageId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "assessmentMode" "ExamAssessmentMode" NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameKn" TEXT NOT NULL,
    "shortNameEn" TEXT,
    "shortNameKn" TEXT,
    "descriptionEn" TEXT,
    "descriptionKn" TEXT,
    "instructionsEn" TEXT,
    "instructionsKn" TEXT,
    "mediumRule" "ExamMediumRule" NOT NULL DEFAULT 'BILINGUAL',
    "mediumInstructionsEn" TEXT,
    "mediumInstructionsKn" TEXT,
    "displayOrder" INTEGER NOT NULL,
    "durationMinutes" INTEGER,
    "totalQuestions" INTEGER,
    "questionsToAnswer" INTEGER,
    "totalMarks" DECIMAL(10,2) NOT NULL,
    "isQualifying" BOOLEAN NOT NULL DEFAULT false,
    "contributesToStageMerit" BOOLEAN NOT NULL DEFAULT true,
    "qualifyingRuleType" "QualifyingRuleType" NOT NULL DEFAULT 'NONE',
    "qualifyingValue" DECIMAL(10,2),
    "defaultNegativeMarkingType" "NegativeMarkingType" NOT NULL DEFAULT 'NONE',
    "defaultNegativeMarkingValue" DECIMAL(10,2),
    "defaultNegativeFractionNumerator" INTEGER,
    "defaultNegativeFractionDenominator" INTEGER,
    "calculatorEnabled" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exam_papers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_paper_sections" (
    "id" TEXT NOT NULL,
    "examPaperId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "questionFormat" "ExamQuestionFormat" NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameKn" TEXT NOT NULL,
    "descriptionEn" TEXT,
    "descriptionKn" TEXT,
    "instructionsEn" TEXT,
    "instructionsKn" TEXT,
    "displayOrder" INTEGER NOT NULL,
    "totalQuestions" INTEGER NOT NULL,
    "questionsToAnswer" INTEGER NOT NULL,
    "marksPerQuestion" DECIMAL(10,2) NOT NULL,
    "calculatedTotalMarks" DECIMAL(10,2) NOT NULL,
    "durationMinutes" INTEGER,
    "negativeMarkingType" "NegativeMarkingType",
    "negativeMarkingValue" DECIMAL(10,2),
    "negativeFractionNumerator" INTEGER,
    "negativeFractionDenominator" INTEGER,
    "isQualifying" BOOLEAN NOT NULL DEFAULT false,
    "qualifyingRuleType" "QualifyingRuleType" NOT NULL DEFAULT 'NONE',
    "qualifyingValue" DECIMAL(10,2),
    "contributesToPaperMerit" BOOLEAN NOT NULL DEFAULT true,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exam_paper_sections_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "exam_patterns_examCycleId_idx" ON "exam_patterns"("examCycleId");

-- CreateIndex
CREATE UNIQUE INDEX "exam_patterns_examCycleId_revisionNumber_key" ON "exam_patterns"("examCycleId", "revisionNumber");

-- CreateIndex
CREATE INDEX "exam_stages_examPatternId_idx" ON "exam_stages"("examPatternId");

-- CreateIndex
CREATE UNIQUE INDEX "exam_stages_examPatternId_code_key" ON "exam_stages"("examPatternId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "exam_stages_examPatternId_displayOrder_key" ON "exam_stages"("examPatternId", "displayOrder");

-- CreateIndex
CREATE INDEX "exam_papers_examStageId_idx" ON "exam_papers"("examStageId");

-- CreateIndex
CREATE UNIQUE INDEX "exam_papers_examStageId_code_key" ON "exam_papers"("examStageId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "exam_papers_examStageId_displayOrder_key" ON "exam_papers"("examStageId", "displayOrder");

-- CreateIndex
CREATE INDEX "exam_paper_sections_examPaperId_idx" ON "exam_paper_sections"("examPaperId");

-- CreateIndex
CREATE UNIQUE INDEX "exam_paper_sections_examPaperId_code_key" ON "exam_paper_sections"("examPaperId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "exam_paper_sections_examPaperId_displayOrder_key" ON "exam_paper_sections"("examPaperId", "displayOrder");

-- AddForeignKey
ALTER TABLE "exam_important_dates" ADD CONSTRAINT "exam_important_dates_examStageId_fkey" FOREIGN KEY ("examStageId") REFERENCES "exam_stages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_patterns" ADD CONSTRAINT "exam_patterns_examCycleId_fkey" FOREIGN KEY ("examCycleId") REFERENCES "exam_cycles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_stages" ADD CONSTRAINT "exam_stages_examPatternId_fkey" FOREIGN KEY ("examPatternId") REFERENCES "exam_patterns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_papers" ADD CONSTRAINT "exam_papers_examStageId_fkey" FOREIGN KEY ("examStageId") REFERENCES "exam_stages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_paper_sections" ADD CONSTRAINT "exam_paper_sections_examPaperId_fkey" FOREIGN KEY ("examPaperId") REFERENCES "exam_papers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
