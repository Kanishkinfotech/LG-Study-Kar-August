import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchExams } from '../../services/examApi';
import {
  fetchPatterns,
  fetchPatternById,
  createPattern,
  clonePatternRevision,
  triggerPatternWorkflow,
  deleteDraftStage,
  deleteDraftPaper,
  deleteDraftSection,
  createStage,
  updateStage,
  createPaper,
  updatePaper,
  createSection,
  updateSection,
} from '../../services/examPatternApi';
import { ExamCycle, ExamPattern, ExamStage, ExamPaper, ExamPaperSection } from '@study-karnataka/shared-types';
import { StageFormModal } from './components/StageFormModal';
import { PaperFormModal } from './components/PaperFormModal';
import { SectionFormModal } from './components/SectionFormModal';

export const ExamPatternBuilderPage: React.FC = () => {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();

  const [exams, setExams] = useState<ExamCycle[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string>(examId || '');
  const [patterns, setPatterns] = useState<ExamPattern[]>([]);
  const [selectedPatternId, setSelectedPatternId] = useState<string>('');
  const [patternDetail, setPatternDetail] = useState<ExamPattern | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Tree Expansion State
  const [expandedStages, setExpandedStages] = useState<Record<string, boolean>>({});
  const [expandedPapers, setExpandedPapers] = useState<Record<string, boolean>>({});

  // Modal States
  const [isStageModalOpen, setIsStageModalOpen] = useState(false);
  const [editingStage, setEditingStage] = useState<ExamStage | null>(null);

  const [isPaperModalOpen, setIsPaperModalOpen] = useState(false);
  const [activePaperStageId, setActivePaperStageId] = useState<string>('');
  const [editingPaper, setEditingPaper] = useState<ExamPaper | null>(null);

  const [isSectionModalOpen, setIsSectionModalOpen] = useState(false);
  const [activeSectionPaperId, setActiveSectionPaperId] = useState<string>('');
  const [editingSection, setEditingSection] = useState<ExamPaperSection | null>(null);

  useEffect(() => {
    loadExams();
  }, []);

  const loadExams = async () => {
    try {
      setLoading(true);
      const data = await fetchExams();
      setExams(data);
      const targetId = examId || (data.length > 0 ? data[0].id : '');
      if (targetId) {
        setSelectedExamId(targetId);
        await loadPatterns(targetId);
      } else {
        setLoading(false);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load exams');
      setLoading(false);
    }
  };

  const loadPatterns = async (eId: string) => {
    try {
      setLoading(true);
      const data = await fetchPatterns(eId);
      setPatterns(data);
      if (data.length > 0) {
        const currentOrLatest = data.find((p) => p.isCurrent) || data[0];
        setSelectedPatternId(currentOrLatest.id);
        await loadPatternDetail(eId, currentOrLatest.id);
      } else {
        setSelectedPatternId('');
        setPatternDetail(null);
        setLoading(false);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load patterns');
      setLoading(false);
    }
  };

  const loadPatternDetail = async (eId: string, pId: string) => {
    try {
      setLoading(true);
      const detail = await fetchPatternById(eId, pId);
      setPatternDetail(detail);

      // Auto-expand stages and papers
      const stageExp: Record<string, boolean> = {};
      const paperExp: Record<string, boolean> = {};
      (detail.stages || []).forEach((s) => {
        stageExp[s.id] = true;
        (s.papers || []).forEach((p) => {
          paperExp[p.id] = true;
        });
      });
      setExpandedStages(stageExp);
      setExpandedPapers(paperExp);
    } catch (err: any) {
      setError(err.message || 'Failed to load pattern details');
    } finally {
      setLoading(false);
    }
  };

  const handleExamChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const eId = e.target.value;
    setSelectedExamId(eId);
    navigate(`/exams/${eId}/pattern`);
    loadPatterns(eId);
  };

  const handlePatternChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const pId = e.target.value;
    setSelectedPatternId(pId);
    loadPatternDetail(selectedExamId, pId);
  };

  const handleCreateInitialPattern = async () => {
    const selectedExam = exams.find((e) => e.id === selectedExamId);
    if (!selectedExam) return;
    try {
      setActionLoading(true);
      await createPattern(selectedExamId, {
        titleEn: `${selectedExam.titleEn} Pattern`,
        titleKn: `${selectedExam.titleKn} ಪರೀಕ್ಷಾ ವಿಧಾನ`,
        descriptionEn: `Official Academic Pattern for ${selectedExam.titleEn}`,
        descriptionKn: `${selectedExam.titleKn} ಅಧಿಕೃತ ಪರೀಕ್ಷಾ ವಿಧಾನ`,
      });
      await loadPatterns(selectedExamId);
    } catch (err: any) {
      alert(err.message || 'Failed to create pattern');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCloneRevision = async () => {
    if (!patternDetail) return;
    if (!confirm(`Create new draft revision based on Revision ${patternDetail.revisionNumber}?`)) return;
    try {
      setActionLoading(true);
      const cloned = await clonePatternRevision(selectedExamId, patternDetail.id);
      await loadPatterns(selectedExamId);
      setSelectedPatternId(cloned.id);
      await loadPatternDetail(selectedExamId, cloned.id);
    } catch (err: any) {
      alert(err.message || 'Failed to clone pattern revision');
    } finally {
      setActionLoading(false);
    }
  };

  const handleWorkflowAction = async (action: 'submit-review' | 'request-changes' | 'approve' | 'publish') => {
    if (!patternDetail) return;
    try {
      setActionLoading(true);
      await triggerPatternWorkflow(selectedExamId, patternDetail.id, action);
      await loadPatterns(selectedExamId);
      await loadPatternDetail(selectedExamId, patternDetail.id);
    } catch (err: any) {
      alert(err.message || `Failed to execute ${action}`);
    } finally {
      setActionLoading(false);
    }
  };

  const toggleStageExpand = (stageId: string) => {
    setExpandedStages((prev) => ({ ...prev, [stageId]: !prev[stageId] }));
  };

  const togglePaperExpand = (paperId: string) => {
    setExpandedPapers((prev) => ({ ...prev, [paperId]: !prev[paperId] }));
  };

  // Stage Handlers
  const handleSaveStage = async (payload: any) => {
    if (!patternDetail) return;
    if (editingStage) {
      await updateStage(selectedExamId, patternDetail.id, editingStage.id, payload);
    } else {
      await createStage(selectedExamId, patternDetail.id, payload);
    }
    loadPatternDetail(selectedExamId, patternDetail.id);
  };

  const handleDeleteStage = async (stageId: string) => {
    if (!patternDetail) return;
    if (!confirm('Are you sure you want to delete this draft stage?')) return;
    await deleteDraftStage(selectedExamId, patternDetail.id, stageId);
    loadPatternDetail(selectedExamId, patternDetail.id);
  };

  // Paper Handlers
  const handleSavePaper = async (payload: any) => {
    if (!patternDetail) return;
    if (editingPaper) {
      await updatePaper(activePaperStageId, editingPaper.id, payload);
    } else {
      await createPaper(activePaperStageId, payload);
    }
    loadPatternDetail(selectedExamId, patternDetail.id);
  };

  const handleDeletePaper = async (stageId: string, paperId: string) => {
    if (!patternDetail) return;
    if (!confirm('Are you sure you want to delete this draft paper?')) return;
    await deleteDraftPaper(stageId, paperId);
    loadPatternDetail(selectedExamId, patternDetail.id);
  };

  // Section Handlers
  const handleSaveSection = async (payload: any) => {
    if (!patternDetail) return;
    if (editingSection) {
      await updateSection(activeSectionPaperId, editingSection.id, payload);
    } else {
      await createSection(activeSectionPaperId, payload);
    }
    loadPatternDetail(selectedExamId, patternDetail.id);
  };

  const handleDeleteSection = async (paperId: string, sectionId: string) => {
    if (!patternDetail) return;
    if (!confirm('Are you sure you want to delete this draft section?')) return;
    await deleteDraftSection(paperId, sectionId);
    loadPatternDetail(selectedExamId, patternDetail.id);
  };

  const selectedExam = exams.find((e) => e.id === selectedExamId);
  const totals = patternDetail?.totals;
  const readiness = patternDetail?.readiness;
  const validation = (patternDetail as any)?.validation;
  const isPublished = patternDetail?.status === 'PUBLISHED';

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">Exam Pattern Builder</h1>
            {patternDetail && (
              <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${
                patternDetail.status === 'PUBLISHED' ? 'bg-green-100 text-green-800' :
                patternDetail.status === 'APPROVED' ? 'bg-blue-100 text-blue-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {patternDetail.status}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-600">Build, inspect rollups, validate bilingual content, and publish exam patterns</p>
        </div>

        {/* Workflow Actions */}
        {patternDetail && (
          <div className="flex flex-wrap items-center gap-2">
            {patternDetail.status === 'DRAFT' || patternDetail.status === 'CHANGES_REQUESTED' ? (
              <button
                disabled={actionLoading || !validation?.isValid}
                onClick={() => handleWorkflowAction('submit-review')}
                className="px-4 py-2 text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-sm disabled:opacity-50"
              >
                Submit for Review
              </button>
            ) : null}

            {patternDetail.status === 'REVIEW_PENDING' && (
              <>
                <button
                  disabled={actionLoading}
                  onClick={() => handleWorkflowAction('request-changes')}
                  className="px-4 py-2 text-sm font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 rounded-lg"
                >
                  Request Changes
                </button>
                <button
                  disabled={actionLoading}
                  onClick={() => handleWorkflowAction('approve')}
                  className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
                >
                  Approve Pattern
                </button>
              </>
            )}

            {patternDetail.status === 'APPROVED' && (
              <button
                disabled={actionLoading}
                onClick={() => handleWorkflowAction('publish')}
                className="px-4 py-2 text-sm font-semibold text-white bg-green-600 hover:bg-green-700 rounded-lg shadow-sm"
              >
                Publish Pattern
              </button>
            )}

            {isPublished && (
              <button
                disabled={actionLoading}
                onClick={handleCloneRevision}
                className="px-4 py-2 text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg shadow-sm flex items-center gap-1"
              >
                <span>+ Create New Revision</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Selectors */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl">
          {error}
        </div>
      )}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-amber-100 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Select Exam Cycle</label>
          <select
            value={selectedExamId}
            onChange={handleExamChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 bg-white"
          >
            {exams.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.titleEn} ({ex.cycleYear})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Pattern Revision</label>
          <select
            value={selectedPatternId}
            onChange={handlePatternChange}
            disabled={patterns.length === 0}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 bg-white disabled:bg-gray-100"
          >
            {patterns.map((p) => (
              <option key={p.id} value={p.id}>
                Revision {p.revisionNumber} ({p.status}) {p.isCurrent ? '★ Current Active' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500">Loading Exam Pattern...</div>
      ) : !patternDetail ? (
        <div className="bg-white p-12 rounded-xl text-center shadow-sm border border-gray-100 space-y-4">
          <div className="text-5xl">📊</div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">No Exam Pattern Revision</h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto mt-1">
              There are no pattern revisions for {selectedExam?.titleEn || 'this exam'}. Create the initial revision 1 to start configuring stages and papers.
            </p>
          </div>
          <button
            onClick={handleCreateInitialPattern}
            disabled={actionLoading}
            className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-sm rounded-lg shadow-sm"
          >
            Initialize Revision 1 Pattern
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm text-center">
              <span className="text-xs text-gray-500 font-medium uppercase block">Stages</span>
              <span className="text-xl font-extrabold text-gray-900">{totals?.stageCount || 0}</span>
            </div>
            <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm text-center">
              <span className="text-xs text-gray-500 font-medium uppercase block">Papers</span>
              <span className="text-xl font-extrabold text-gray-900">{totals?.paperCount || 0}</span>
            </div>
            <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm text-center">
              <span className="text-xs text-gray-500 font-medium uppercase block">Sections</span>
              <span className="text-xl font-extrabold text-gray-900">{totals?.sectionCount || 0}</span>
            </div>
            <div className="bg-white p-3 rounded-xl border border-red-100 bg-red-50/30 shadow-sm text-center">
              <span className="text-xs text-red-700 font-bold uppercase block">Total Marks</span>
              <span className="text-xl font-extrabold text-red-900">{totals?.totalMarks || 0}</span>
            </div>
            <div className="bg-white p-3 rounded-xl border border-green-100 bg-green-50/30 shadow-sm text-center">
              <span className="text-xs text-green-700 font-bold uppercase block">Merit Marks</span>
              <span className="text-xl font-extrabold text-green-900">{totals?.totalMeritMarks || 0}</span>
            </div>
            <div className="bg-white p-3 rounded-xl border border-blue-100 bg-blue-50/30 shadow-sm text-center">
              <span className="text-xs text-blue-700 font-bold uppercase block">Qualifying</span>
              <span className="text-xl font-extrabold text-blue-900">{totals?.totalQualifyingMarks || 0}</span>
            </div>
            <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm text-center">
              <span className="text-xs text-gray-500 font-medium uppercase block">Questions</span>
              <span className="text-xl font-extrabold text-gray-900">{totals?.totalQuestions || 0}</span>
            </div>
            <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm text-center">
              <span className="text-xs text-gray-500 font-medium uppercase block">Duration</span>
              <span className="text-xl font-extrabold text-gray-900">{totals?.approximateDurationMinutes || 0}m</span>
            </div>
          </div>

          {/* Validation & Readiness Panel */}
          {(!validation?.isValid || readiness?.state !== 'BOTH_COMPLETE') && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                <span>⚠️</span> Pattern Validation Issues ({validation?.issues?.length || 0})
              </div>
              <ul className="list-disc list-inside text-xs text-amber-800 space-y-1">
                {validation?.issues?.map((iss: any, idx: number) => (
                  <li key={idx}><span className="font-semibold">{iss.code}:</span> {iss.message}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Main Tree Builder */}
          <div className="bg-white rounded-xl shadow-sm border border-amber-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-900">Pattern Hierarchy Tree</h3>
              {!isPublished && (
                <button
                  onClick={() => {
                    setEditingStage(null);
                    setIsStageModalOpen(true);
                  }}
                  className="px-3 py-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm"
                >
                  + Add Stage
                </button>
              )}
            </div>

            <div className="p-6 space-y-4">
              {(patternDetail.stages || []).length === 0 ? (
                <div className="p-8 text-center text-gray-400 border border-dashed border-gray-200 rounded-xl">
                  No stages defined. Click <strong>+ Add Stage</strong> to start building the pattern.
                </div>
              ) : (
                (patternDetail.stages || []).map((stage) => (
                  <div key={stage.id} className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                    {/* Stage Header */}
                    <div className="px-4 py-3 bg-gray-50 flex items-center justify-between border-b border-gray-200">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => toggleStageExpand(stage.id)}
                          className="text-gray-500 font-mono font-bold text-lg hover:text-gray-900"
                        >
                          {expandedStages[stage.id] ? '▼' : '▶'}
                        </button>
                        <div>
                          <span className="text-xs font-mono font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">
                            {stage.code}
                          </span>
                          <span className="ml-2 font-bold text-gray-900">{stage.nameEn}</span>
                          <span className="ml-2 text-xs text-gray-500">({stage.nameKn})</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {!isPublished && (
                          <>
                            <button
                              onClick={() => {
                                setActivePaperStageId(stage.id);
                                setEditingPaper(null);
                                setIsPaperModalOpen(true);
                              }}
                              className="px-2.5 py-1 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded"
                            >
                              + Add Paper
                            </button>
                            <button
                              onClick={() => {
                                setEditingStage(stage);
                                setIsStageModalOpen(true);
                              }}
                              className="px-2.5 py-1 text-xs font-semibold text-gray-600 hover:text-gray-900"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteStage(stage.id)}
                              className="px-2.5 py-1 text-xs font-semibold text-red-600 hover:text-red-800"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Papers List */}
                    {expandedStages[stage.id] && (
                      <div className="p-4 bg-white space-y-3 pl-8">
                        {(stage.papers || []).length === 0 ? (
                          <div className="p-4 text-xs text-gray-400 border border-dashed border-gray-200 rounded-lg text-center">
                            No papers in this stage. Click <strong>+ Add Paper</strong>.
                          </div>
                        ) : (
                          (stage.papers || []).map((paper) => (
                            <div key={paper.id} className="border border-gray-100 rounded-lg overflow-hidden">
                              {/* Paper Header */}
                              <div className="px-3 py-2 bg-slate-50 flex items-center justify-between border-b border-gray-100">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => togglePaperExpand(paper.id)}
                                    className="text-gray-400 font-mono text-sm hover:text-gray-700"
                                  >
                                    {expandedPapers[paper.id] ? '▼' : '▶'}
                                  </button>
                                  <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
                                    {paper.code}
                                  </span>
                                  <span className="font-semibold text-xs text-gray-900">{paper.nameEn}</span>
                                  <span className="text-xs text-gray-500">({paper.nameKn})</span>
                                  <span className="text-xs font-bold text-red-700 ml-2">[{paper.totalMarks} Marks]</span>
                                </div>

                                <div className="flex items-center gap-2">
                                  {!isPublished && (
                                    <>
                                      <button
                                        onClick={() => {
                                          setActiveSectionPaperId(paper.id);
                                          setEditingSection(null);
                                          setIsSectionModalOpen(true);
                                        }}
                                        className="px-2 py-0.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded"
                                      >
                                        + Add Section
                                      </button>
                                      <button
                                        onClick={() => {
                                          setActivePaperStageId(stage.id);
                                          setEditingPaper(paper);
                                          setIsPaperModalOpen(true);
                                        }}
                                        className="px-2 py-0.5 text-xs font-semibold text-gray-600 hover:text-gray-900"
                                      >
                                        Edit
                                      </button>
                                      <button
                                        onClick={() => handleDeletePaper(stage.id, paper.id)}
                                        className="px-2 py-0.5 text-xs font-semibold text-red-600 hover:text-red-800"
                                      >
                                        Delete
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>

                              {/* Sections List */}
                              {expandedPapers[paper.id] && (
                                <div className="p-3 bg-white pl-6">
                                  {(paper.sections || []).length === 0 ? (
                                    <div className="text-xs text-gray-400 italic">No sections (Paper uses direct totals).</div>
                                  ) : (
                                    <div className="space-y-1.5">
                                      {(paper.sections || []).map((sec) => (
                                        <div key={sec.id} className="flex items-center justify-between p-2 bg-gray-50/70 rounded border border-gray-100 text-xs">
                                          <div className="flex items-center gap-2">
                                            <span className="font-mono font-bold text-gray-700">{sec.code}</span>
                                            <span className="font-medium text-gray-900">{sec.nameEn}</span>
                                            <span className="text-gray-500">({sec.questionsToAnswer} Qs × {sec.marksPerQuestion} Marks = {sec.calculatedTotalMarks} Total)</span>
                                          </div>

                                          {!isPublished && (
                                            <div className="flex items-center gap-2">
                                              <button
                                                onClick={() => {
                                                  setActiveSectionPaperId(paper.id);
                                                  setEditingSection(sec);
                                                  setIsSectionModalOpen(true);
                                                }}
                                                className="text-blue-600 hover:underline font-semibold"
                                              >
                                                Edit
                                              </button>
                                              <button
                                                onClick={() => handleDeleteSection(paper.id, sec.id)}
                                                className="text-red-600 hover:underline font-semibold"
                                              >
                                                Delete
                                              </button>
                                            </div>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <StageFormModal
        isOpen={isStageModalOpen}
        onClose={() => setIsStageModalOpen(false)}
        onSave={handleSaveStage}
        stage={editingStage}
        nextOrder={(patternDetail?.stages?.length || 0) + 1}
      />

      <PaperFormModal
        isOpen={isPaperModalOpen}
        onClose={() => setIsPaperModalOpen(false)}
        onSave={handleSavePaper}
        paper={editingPaper}
        nextOrder={1}
      />

      <SectionFormModal
        isOpen={isSectionModalOpen}
        onClose={() => setIsSectionModalOpen(false)}
        onSave={handleSaveSection}
        section={editingSection}
        nextOrder={1}
      />
    </div>
  );
};
