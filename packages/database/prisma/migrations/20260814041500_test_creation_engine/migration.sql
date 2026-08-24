-- CreateEnum Idempotent Blocks
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'TestWorkflowStatus') THEN
        CREATE TYPE "TestWorkflowStatus" AS ENUM ('DRAFT', 'REVIEW_PENDING', 'CHANGES_REQUESTED', 'APPROVED', 'PUBLISHED', 'ARCHIVED');
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'TestSelectionMode') THEN
        CREATE TYPE "TestSelectionMode" AS ENUM ('MANUAL', 'AUTOMATIC');
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'TestScoringPolicy') THEN
        CREATE TYPE "TestScoringPolicy" AS ENUM ('TEST_DEFAULT', 'MCQ_DEFAULT');
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'TestAccessClassification') THEN
        CREATE TYPE "TestAccessClassification" AS ENUM ('FREE', 'PAID', 'FREEMIUM');
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'PyqPreference') THEN
        CREATE TYPE "PyqPreference" AS ENUM ('ANY', 'EXCLUDE_PYQ', 'PYQ_ONLY');
    END IF;
END $$;

-- AlterTable
ALTER TABLE "mock_test_questions" ADD COLUMN IF NOT EXISTS "negativeMarks" DECIMAL(5,2) NOT NULL DEFAULT 0.25,
ADD COLUMN IF NOT EXISTS "positiveMarks" DECIMAL(5,2) NOT NULL DEFAULT 1.00,
ADD COLUMN IF NOT EXISTS "selectedCategoryId" TEXT,
ADD COLUMN IF NOT EXISTS "selectedDifficulty" "McqDifficulty",
ADD COLUMN IF NOT EXISTS "selectedSubcategoryId" TEXT,
ADD COLUMN IF NOT EXISTS "selectionSource" TEXT NOT NULL DEFAULT 'MANUAL',
ADD COLUMN IF NOT EXISTS "snapshotCorrectOption" TEXT,
ADD COLUMN IF NOT EXISTS "snapshotDifficulty" "McqDifficulty",
ADD COLUMN IF NOT EXISTS "snapshotExplanationEn" TEXT,
ADD COLUMN IF NOT EXISTS "snapshotExplanationKn" TEXT,
ADD COLUMN IF NOT EXISTS "snapshotNegativeMarks" DECIMAL(5,2),
ADD COLUMN IF NOT EXISTS "snapshotOptionA_En" TEXT,
ADD COLUMN IF NOT EXISTS "snapshotOptionA_Kn" TEXT,
ADD COLUMN IF NOT EXISTS "snapshotOptionB_En" TEXT,
ADD COLUMN IF NOT EXISTS "snapshotOptionB_Kn" TEXT,
ADD COLUMN IF NOT EXISTS "snapshotOptionC_En" TEXT,
ADD COLUMN IF NOT EXISTS "snapshotOptionC_Kn" TEXT,
ADD COLUMN IF NOT EXISTS "snapshotOptionD_En" TEXT,
ADD COLUMN IF NOT EXISTS "snapshotOptionD_Kn" TEXT,
ADD COLUMN IF NOT EXISTS "snapshotPositiveMarks" DECIMAL(5,2),
ADD COLUMN IF NOT EXISTS "snapshotQuestionEn" TEXT,
ADD COLUMN IF NOT EXISTS "snapshotQuestionKn" TEXT;

-- AlterTable
ALTER TABLE "mock_tests" ADD COLUMN IF NOT EXISTS "accessClassification" "TestAccessClassification" NOT NULL DEFAULT 'FREE',
ADD COLUMN IF NOT EXISTS "approvedByAdminId" TEXT,
ADD COLUMN IF NOT EXISTS "examPaperId" TEXT,
ADD COLUMN IF NOT EXISTS "examStageId" TEXT,
ADD COLUMN IF NOT EXISTS "generationSeed" TEXT,
ADD COLUMN IF NOT EXISTS "instructionsEn" TEXT,
ADD COLUMN IF NOT EXISTS "instructionsKn" TEXT,
ADD COLUMN IF NOT EXISTS "negativeMarks" DECIMAL(5,2) NOT NULL DEFAULT 0.25,
ADD COLUMN IF NOT EXISTS "positiveMarks" DECIMAL(5,2) NOT NULL DEFAULT 1.00,
ADD COLUMN IF NOT EXISTS "publishedByAdminId" TEXT,
ADD COLUMN IF NOT EXISTS "pyqPreference" "PyqPreference" NOT NULL DEFAULT 'ANY',
ADD COLUMN IF NOT EXISTS "rejectionReason" TEXT,
ADD COLUMN IF NOT EXISTS "reviewedByAdminId" TEXT,
ADD COLUMN IF NOT EXISTS "scoringPolicy" "TestScoringPolicy" NOT NULL DEFAULT 'TEST_DEFAULT',
ADD COLUMN IF NOT EXISTS "selectionMode" "TestSelectionMode" NOT NULL DEFAULT 'MANUAL',
ADD COLUMN IF NOT EXISTS "seqNumber" INTEGER,
ADD COLUMN IF NOT EXISTS "status" "TestWorkflowStatus" NOT NULL DEFAULT 'DRAFT',
ADD COLUMN IF NOT EXISTS "submittedByAdminId" TEXT,
ADD COLUMN IF NOT EXISTS "totalQuestions" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "totalMarks" SET DEFAULT 0.00;

-- CreateTable
CREATE TABLE IF NOT EXISTS "test_sequence_counters" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "lastValue" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "test_sequence_counters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "test_category_distributions" (
    "id" TEXT NOT NULL,
    "mockTestId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "targetCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "test_category_distributions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "test_subcategory_distributions" (
    "id" TEXT NOT NULL,
    "mockTestId" TEXT NOT NULL,
    "subcategoryId" TEXT NOT NULL,
    "targetCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "test_subcategory_distributions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "test_difficulty_distributions" (
    "id" TEXT NOT NULL,
    "mockTestId" TEXT NOT NULL,
    "difficulty" "McqDifficulty" NOT NULL,
    "targetCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "test_difficulty_distributions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "test_category_distributions_mockTestId_idx" ON "test_category_distributions"("mockTestId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "test_category_distributions_mockTestId_categoryId_key" ON "test_category_distributions"("mockTestId", "categoryId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "test_subcategory_distributions_mockTestId_idx" ON "test_subcategory_distributions"("mockTestId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "test_subcategory_distributions_mockTestId_subcategoryId_key" ON "test_subcategory_distributions"("mockTestId", "subcategoryId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "test_difficulty_distributions_mockTestId_idx" ON "test_difficulty_distributions"("mockTestId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "test_difficulty_distributions_mockTestId_difficulty_key" ON "test_difficulty_distributions"("mockTestId", "difficulty");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "mock_test_questions_mockTestId_displayOrder_key" ON "mock_test_questions"("mockTestId", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "mock_tests_seqNumber_key" ON "mock_tests"("seqNumber");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "mock_tests_examStageId_idx" ON "mock_tests"("examStageId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "mock_tests_examPaperId_idx" ON "mock_tests"("examPaperId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "mock_tests_status_idx" ON "mock_tests"("status");

-- AddForeignKey
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mock_tests_examStageId_fkey') THEN
        ALTER TABLE "mock_tests" ADD CONSTRAINT "mock_tests_examStageId_fkey" FOREIGN KEY ("examStageId") REFERENCES "exam_stages"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mock_tests_examPaperId_fkey') THEN
        ALTER TABLE "mock_tests" ADD CONSTRAINT "mock_tests_examPaperId_fkey" FOREIGN KEY ("examPaperId") REFERENCES "exam_papers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'test_category_distributions_mockTestId_fkey') THEN
        ALTER TABLE "test_category_distributions" ADD CONSTRAINT "test_category_distributions_mockTestId_fkey" FOREIGN KEY ("mockTestId") REFERENCES "mock_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'test_category_distributions_categoryId_fkey') THEN
        ALTER TABLE "test_category_distributions" ADD CONSTRAINT "test_category_distributions_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "academic_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'test_subcategory_distributions_mockTestId_fkey') THEN
        ALTER TABLE "test_subcategory_distributions" ADD CONSTRAINT "test_subcategory_distributions_mockTestId_fkey" FOREIGN KEY ("mockTestId") REFERENCES "mock_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'test_subcategory_distributions_subcategoryId_fkey') THEN
        ALTER TABLE "test_subcategory_distributions" ADD CONSTRAINT "test_subcategory_distributions_subcategoryId_fkey" FOREIGN KEY ("subcategoryId") REFERENCES "academic_subcategories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'test_difficulty_distributions_mockTestId_fkey') THEN
        ALTER TABLE "test_difficulty_distributions" ADD CONSTRAINT "test_difficulty_distributions_mockTestId_fkey" FOREIGN KEY ("mockTestId") REFERENCES "mock_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;
