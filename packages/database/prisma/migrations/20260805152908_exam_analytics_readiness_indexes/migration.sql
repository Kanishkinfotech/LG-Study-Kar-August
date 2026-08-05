-- CreateIndex
CREATE INDEX "exam_cycles_status_visibility_idx" ON "exam_cycles"("status", "visibility");

-- CreateIndex
CREATE INDEX "exam_cycles_cycleYear_idx" ON "exam_cycles"("cycleYear");

-- CreateIndex
CREATE INDEX "exam_cycles_programmeId_status_idx" ON "exam_cycles"("programmeId", "status");

-- CreateIndex
CREATE INDEX "exam_cycles_updatedAt_idx" ON "exam_cycles"("updatedAt");

-- CreateIndex
CREATE INDEX "exam_important_dates_examCycleId_startAt_idx" ON "exam_important_dates"("examCycleId", "startAt");

-- CreateIndex
CREATE INDEX "exam_important_dates_examStageId_idx" ON "exam_important_dates"("examStageId");

-- CreateIndex
CREATE INDEX "exam_patterns_examCycleId_status_isCurrent_idx" ON "exam_patterns"("examCycleId", "status", "isCurrent");

-- CreateIndex
CREATE INDEX "exam_patterns_updatedAt_idx" ON "exam_patterns"("updatedAt");

-- CreateIndex
CREATE INDEX "exam_syllabi_examCycleId_status_isCurrent_idx" ON "exam_syllabi"("examCycleId", "status", "isCurrent");

-- CreateIndex
CREATE INDEX "exam_syllabi_updatedAt_idx" ON "exam_syllabi"("updatedAt");

-- CreateIndex
CREATE INDEX "exam_syllabus_nodes_examSyllabusId_isActive_idx" ON "exam_syllabus_nodes"("examSyllabusId", "isActive");

-- CreateIndex
CREATE INDEX "exam_syllabus_nodes_examSyllabusId_nodeType_idx" ON "exam_syllabus_nodes"("examSyllabusId", "nodeType");
