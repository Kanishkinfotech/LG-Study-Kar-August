-- CreateEnum
CREATE TYPE "ExamSyllabusStatus" AS ENUM ('DRAFT', 'REVIEW_PENDING', 'CHANGES_REQUESTED', 'APPROVED', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ExamSyllabusNodeType" AS ENUM ('SUBJECT', 'SECTION', 'UNIT', 'TOPIC', 'SUBTOPIC', 'KNOWLEDGE_AREA', 'THEME', 'OTHER');

-- CreateEnum
CREATE TYPE "ExamSyllabusScopeType" AS ENUM ('GLOBAL', 'STAGE', 'PAPER');

-- CreateTable
CREATE TABLE "exam_syllabi" (
    "id" TEXT NOT NULL,
    "examCycleId" TEXT NOT NULL,
    "examPatternId" TEXT NOT NULL,
    "revisionNumber" INTEGER NOT NULL,
    "sourceSyllabusId" TEXT,
    "titleEn" TEXT NOT NULL,
    "titleKn" TEXT NOT NULL,
    "descriptionEn" TEXT,
    "descriptionKn" TEXT,
    "generalInstructionsEn" TEXT,
    "generalInstructionsKn" TEXT,
    "sourceResourceId" TEXT,
    "sourceReference" TEXT,
    "status" "ExamSyllabusStatus" NOT NULL DEFAULT 'DRAFT',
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

    CONSTRAINT "exam_syllabi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_syllabus_nodes" (
    "id" TEXT NOT NULL,
    "examSyllabusId" TEXT NOT NULL,
    "parentId" TEXT,
    "code" TEXT NOT NULL,
    "nodeType" "ExamSyllabusNodeType" NOT NULL,
    "scopeType" "ExamSyllabusScopeType" NOT NULL DEFAULT 'GLOBAL',
    "examStageId" TEXT,
    "examPaperId" TEXT,
    "nameEn" TEXT NOT NULL,
    "nameKn" TEXT NOT NULL,
    "shortNameEn" TEXT,
    "shortNameKn" TEXT,
    "descriptionEn" TEXT,
    "descriptionKn" TEXT,
    "officialTextEn" TEXT,
    "officialTextKn" TEXT,
    "sourceReference" TEXT,
    "displayOrder" INTEGER NOT NULL,
    "depth" INTEGER NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exam_syllabus_nodes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "exam_syllabi_examCycleId_idx" ON "exam_syllabi"("examCycleId");

-- CreateIndex
CREATE INDEX "exam_syllabi_examPatternId_idx" ON "exam_syllabi"("examPatternId");

-- CreateIndex
CREATE UNIQUE INDEX "exam_syllabi_examCycleId_revisionNumber_key" ON "exam_syllabi"("examCycleId", "revisionNumber");

-- CreateIndex
CREATE INDEX "exam_syllabus_nodes_examSyllabusId_idx" ON "exam_syllabus_nodes"("examSyllabusId");

-- CreateIndex
CREATE INDEX "exam_syllabus_nodes_parentId_idx" ON "exam_syllabus_nodes"("parentId");

-- CreateIndex
CREATE INDEX "exam_syllabus_nodes_examStageId_idx" ON "exam_syllabus_nodes"("examStageId");

-- CreateIndex
CREATE INDEX "exam_syllabus_nodes_examPaperId_idx" ON "exam_syllabus_nodes"("examPaperId");

-- CreateIndex
CREATE UNIQUE INDEX "exam_syllabus_nodes_examSyllabusId_code_key" ON "exam_syllabus_nodes"("examSyllabusId", "code");

-- AddForeignKey
ALTER TABLE "exam_syllabi" ADD CONSTRAINT "exam_syllabi_examCycleId_fkey" FOREIGN KEY ("examCycleId") REFERENCES "exam_cycles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_syllabi" ADD CONSTRAINT "exam_syllabi_examPatternId_fkey" FOREIGN KEY ("examPatternId") REFERENCES "exam_patterns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_syllabi" ADD CONSTRAINT "exam_syllabi_sourceSyllabusId_fkey" FOREIGN KEY ("sourceSyllabusId") REFERENCES "exam_syllabi"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_syllabi" ADD CONSTRAINT "exam_syllabi_sourceResourceId_fkey" FOREIGN KEY ("sourceResourceId") REFERENCES "exam_official_resources"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_syllabi" ADD CONSTRAINT "exam_syllabi_reviewedByAdminId_fkey" FOREIGN KEY ("reviewedByAdminId") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_syllabi" ADD CONSTRAINT "exam_syllabi_approvedByAdminId_fkey" FOREIGN KEY ("approvedByAdminId") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_syllabi" ADD CONSTRAINT "exam_syllabi_publishedByAdminId_fkey" FOREIGN KEY ("publishedByAdminId") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_syllabi" ADD CONSTRAINT "exam_syllabi_createdByAdminId_fkey" FOREIGN KEY ("createdByAdminId") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_syllabi" ADD CONSTRAINT "exam_syllabi_updatedByAdminId_fkey" FOREIGN KEY ("updatedByAdminId") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_syllabus_nodes" ADD CONSTRAINT "exam_syllabus_nodes_examSyllabusId_fkey" FOREIGN KEY ("examSyllabusId") REFERENCES "exam_syllabi"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_syllabus_nodes" ADD CONSTRAINT "exam_syllabus_nodes_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "exam_syllabus_nodes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_syllabus_nodes" ADD CONSTRAINT "exam_syllabus_nodes_examStageId_fkey" FOREIGN KEY ("examStageId") REFERENCES "exam_stages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_syllabus_nodes" ADD CONSTRAINT "exam_syllabus_nodes_examPaperId_fkey" FOREIGN KEY ("examPaperId") REFERENCES "exam_papers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
