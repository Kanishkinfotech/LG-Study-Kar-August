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
    <div style={{ padding: '24px 32px', maxWidth: '1100px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, color: '#0f172a' }}>Exam Pattern Builder</h1>
            {patternDetail && (
              <span
                style={{
                  padding: '4px 10px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '12px',
                  background: patternDetail.status === 'PUBLISHED' ? '#dcfce7' : patternDetail.status === 'APPROVED' ? '#dbeafe' : '#fef9c3',
                  color: patternDetail.status === 'PUBLISHED' ? '#166534' : patternDetail.status === 'APPROVED' ? '#1e40af' : '#854d0e',
                }}
              >
                {patternDetail.status}
              </span>
            )}
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#64748b' }}>
            Build, inspect rollups, validate bilingual content, and publish exam patterns
          </p>
        </div>

        {/* Workflow Actions */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          {selectedExamId && (
            <button
              onClick={() => navigate(`/exams/syllabus?examId=${selectedExamId}`)}
              style={{
                padding: '10px 16px',
                background: '#ffffff',
                color: '#334155',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              View Exam Syllabus
            </button>
          )}

          {patternDetail && (
            <>
              {patternDetail.status === 'DRAFT' || patternDetail.status === 'CHANGES_REQUESTED' ? (
                <button
                  disabled={actionLoading || !validation?.isValid}
                  onClick={() => handleWorkflowAction('submit-review')}
                  style={{
                    padding: '10px 18px',
                    background: '#d97706',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                    opacity: actionLoading || !validation?.isValid ? 0.6 : 1,
                  }}
                >
                  Submit for Review
                </button>
              ) : null}

              {patternDetail.status === 'REVIEW_PENDING' && (
                <>
                  <button
                    disabled={actionLoading}
                    onClick={() => handleWorkflowAction('request-changes')}
                    style={{ padding: '10px 16px', background: '#fef3c7', color: '#78350f', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
                  >
                    Request Changes
                  </button>
                  <button
                    disabled={actionLoading}
                    onClick={() => handleWorkflowAction('approve')}
                    style={{ padding: '10px 18px', background: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
                  >
                    Approve Pattern
                  </button>
                </>
              )}

              {patternDetail.status === 'APPROVED' && (
                <button
                  disabled={actionLoading}
                  onClick={() => handleWorkflowAction('publish')}
                  style={{ padding: '10px 18px', background: '#16a34a', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
                >
                  Publish Pattern
                </button>
              )}

              {isPublished && (
                <button
                  disabled={actionLoading}
                  onClick={handleCloneRevision}
                  style={{ padding: '10px 18px', background: '#9333ea', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
                >
                  + Create New Revision
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {error && (
        <div style={{ padding: '14px', background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', borderRadius: '8px', marginBottom: '20px', fontSize: '13px' }}>
          {error}
        </div>
      )}

      {/* Selectors Card */}
      <div
        style={{
          background: '#ffffff',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid #e2e8f0',
          marginBottom: '24px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '20px',
        }}
      >
        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: '#475569', marginBottom: '6px' }}>
            Select Exam Cycle
          </label>
          <select
            value={selectedExamId}
            onChange={handleExamChange}
            style={{ width: '100%', padding: '10px 12px', fontSize: '14px', border: '1px solid #cbd5e1', borderRadius: '8px', background: '#ffffff' }}
          >
            {exams.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.titleEn} ({ex.cycleYear})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: '#475569', marginBottom: '6px' }}>
            Pattern Revision
          </label>
          <select
            value={selectedPatternId}
            onChange={handlePatternChange}
            disabled={patterns.length === 0}
            style={{ width: '100%', padding: '10px 12px', fontSize: '14px', border: '1px solid #cbd5e1', borderRadius: '8px', background: patterns.length === 0 ? '#f1f5f9' : '#ffffff' }}
          >
            {patterns.length === 0 ? (
              <option value="">No Pattern Revisions Found</option>
            ) : (
              patterns.map((p) => (
                <option key={p.id} value={p.id}>
                  Revision {p.revisionNumber} ({p.status}) {p.isCurrent ? '★ Current Active' : ''}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Published Lock Notice Banner */}
      {isPublished && (
        <div
          style={{
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: '12px',
            padding: '16px 20px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '24px' }}>🔒</span>
            <div>
              <h4 style={{ margin: '0 0 2px 0', fontSize: '14px', fontWeight: 700, color: '#166534' }}>
                This Published Revision is Locked & Immutable
              </h4>
              <p style={{ margin: 0, fontSize: '13px', color: '#15803d' }}>
                Published exam patterns are read-only to safeguard live student & exam data. Click <strong>+ Create New Revision</strong> to clone this pattern into an editable DRAFT.
              </p>
            </div>
          </div>
          <button
            disabled={actionLoading}
            onClick={handleCloneRevision}
            style={{
              padding: '9px 16px',
              background: '#9333ea',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            + Create New Revision
          </button>
        </div>
      )}

      {loading ? (
        <div style={{ padding: '48px', textAlign: 'center', color: '#64748b' }}>Loading Exam Pattern...</div>
      ) : !patternDetail ? (
        <div
          style={{
            background: '#ffffff',
            borderRadius: '12px',
            padding: '48px',
            textAlign: 'center',
            border: '1px solid #e2e8f0',
          }}
        >
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>📊</div>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>No Exam Pattern Revision</h3>
          <p style={{ margin: '0 0 20px 0', fontSize: '14px', color: '#64748b' }}>
            There are no pattern revisions for {selectedExam?.titleEn || 'this exam'}. Create Revision 1 to start configuring stages and papers.
          </p>
          <button
            onClick={handleCreateInitialPattern}
            disabled={actionLoading}
            style={{
              padding: '10px 20px',
              background: '#084B7A',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer',
            }}
          >
            Initialize Revision 1 Pattern
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '12px', textAlign: 'center' }}>
            <div style={{ background: '#ffffff', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>STAGES</div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>{totals?.stageCount || 0}</div>
            </div>
            <div style={{ background: '#ffffff', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>PAPERS</div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>{totals?.paperCount || 0}</div>
            </div>
            <div style={{ background: '#ffffff', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>SECTIONS</div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>{totals?.sectionCount || 0}</div>
            </div>
            <div style={{ background: '#fef2f2', padding: '12px', borderRadius: '10px', border: '1px solid #fecaca' }}>
              <div style={{ fontSize: '11px', color: '#991b1b', fontWeight: 700 }}>TOTAL MARKS</div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#084B7A' }}>{totals?.totalMarks || 0}</div>
            </div>
            <div style={{ background: '#f0fdf4', padding: '12px', borderRadius: '10px', border: '1px solid #bbf7d0' }}>
              <div style={{ fontSize: '11px', color: '#166534', fontWeight: 700 }}>MERIT MARKS</div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#16a34a' }}>{totals?.totalMeritMarks || 0}</div>
            </div>
            <div style={{ background: '#eff6ff', padding: '12px', borderRadius: '10px', border: '1px solid #bfdbfe' }}>
              <div style={{ fontSize: '11px', color: '#1e40af', fontWeight: 700 }}>QUALIFYING</div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#2563eb' }}>{totals?.totalQualifyingMarks || 0}</div>
            </div>
            <div style={{ background: '#ffffff', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>QUESTIONS</div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>{totals?.totalQuestions || 0}</div>
            </div>
            <div style={{ background: '#ffffff', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>DURATION</div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>{totals?.approximateDurationMinutes || 0}m</div>
            </div>
          </div>

          {/* Validation & Readiness Panel */}
          {(!validation?.isValid || readiness?.state !== 'BOTH_COMPLETE') && (
            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '12px', padding: '16px' }}>
              <div style={{ fontWeight: 700, color: '#78350f', fontSize: '14px', marginBottom: '8px' }}>
                ⚠️ Pattern Validation Issues ({validation?.issues?.length || 0})
              </div>
              <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', color: '#92400e' }}>
                {validation?.issues?.map((iss: any, idx: number) => (
                  <li key={idx}><strong>{iss.code}:</strong> {iss.message}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Main Tree Builder */}
          <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <div style={{ padding: '16px 24px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>Pattern Hierarchy Tree</h3>
              {!isPublished && (
                <button
                  onClick={() => {
                    setEditingStage(null);
                    setIsStageModalOpen(true);
                  }}
                  style={{ padding: '8px 14px', background: '#084B7A', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}
                >
                  + Add Stage
                </button>
              )}
            </div>

            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {(patternDetail.stages || []).length === 0 ? (
                <div style={{ padding: '32px', textAlign: 'center', color: '#94a3b8', border: '1px dashed #cbd5e1', borderRadius: '8px' }}>
                  No stages defined. Click <strong>+ Add Stage</strong> to start building the pattern.
                </div>
              ) : (
                (patternDetail.stages || []).map((stage) => (
                  <div key={stage.id} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
                    {/* Stage Header */}
                    <div style={{ padding: '12px 16px', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <button
                          onClick={() => toggleStageExpand(stage.id)}
                          style={{ background: 'none', border: 'none', fontSize: '16px', cursor: 'pointer', color: '#64748b', fontWeight: 700 }}
                        >
                          {expandedStages[stage.id] ? '▼' : '▶'}
                        </button>
                        <div>
                          <span style={{ fontSize: '11px', fontFamily: 'monospace', fontWeight: 700, color: '#dc2626', background: '#fef2f2', padding: '2px 6px', borderRadius: '4px' }}>
                            {stage.code}
                          </span>
                          <span style={{ marginLeft: '8px', fontWeight: 700, color: '#0f172a' }}>{stage.nameEn}</span>
                          <span style={{ marginLeft: '6px', fontSize: '12px', color: '#64748b' }}>({stage.nameKn})</span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        {!isPublished && (
                          <>
                            <button
                              onClick={() => {
                                setActivePaperStageId(stage.id);
                                setEditingPaper(null);
                                setIsPaperModalOpen(true);
                              }}
                              style={{ padding: '4px 10px', background: '#eff6ff', color: '#1d4ed8', border: 'none', borderRadius: '4px', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}
                            >
                              + Add Paper
                            </button>
                            <button
                              onClick={() => {
                                setEditingStage(stage);
                                setIsStageModalOpen(true);
                              }}
                              style={{ background: 'none', border: 'none', color: '#475569', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteStage(stage.id)}
                              style={{ background: 'none', border: 'none', color: '#dc2626', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Papers List */}
                    {expandedStages[stage.id] && (
                      <div style={{ padding: '16px 16px 16px 36px', background: '#ffffff', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {(stage.papers || []).length === 0 ? (
                          <div style={{ padding: '12px', fontSize: '12px', color: '#94a3b8', border: '1px dashed #e2e8f0', borderRadius: '6px', textAlign: 'center' }}>
                            No papers in this stage. Click <strong>+ Add Paper</strong>.
                          </div>
                        ) : (
                          (stage.papers || []).map((paper) => (
                            <div key={paper.id} style={{ border: '1px solid #f1f5f9', borderRadius: '8px', overflow: 'hidden' }}>
                              {/* Paper Header */}
                              <div style={{ padding: '8px 12px', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <button
                                    onClick={() => togglePaperExpand(paper.id)}
                                    style={{ background: 'none', border: 'none', fontSize: '12px', cursor: 'pointer', color: '#94a3b8' }}
                                  >
                                    {expandedPapers[paper.id] ? '▼' : '▶'}
                                  </button>
                                  <span style={{ fontSize: '11px', fontFamily: 'monospace', fontWeight: 700, color: '#1d4ed8', background: '#eff6ff', padding: '2px 6px', borderRadius: '4px' }}>
                                    {paper.code}
                                  </span>
                                  <span style={{ fontWeight: 600, fontSize: '13px', color: '#0f172a' }}>{paper.nameEn}</span>
                                  <span style={{ fontSize: '12px', color: '#64748b' }}>({paper.nameKn})</span>
                                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#084B7A', marginLeft: '6px' }}>[{paper.totalMarks} Marks]</span>
                                </div>

                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                  {!isPublished && (
                                    <>
                                      <button
                                        onClick={() => {
                                          setActiveSectionPaperId(paper.id);
                                          setEditingSection(null);
                                          setIsSectionModalOpen(true);
                                        }}
                                        style={{ padding: '2px 8px', background: '#ecfdf5', color: '#047857', border: 'none', borderRadius: '4px', fontWeight: 600, fontSize: '11px', cursor: 'pointer' }}
                                      >
                                        + Add Section
                                      </button>
                                      <button
                                        onClick={() => {
                                          setActivePaperStageId(stage.id);
                                          setEditingPaper(paper);
                                          setIsPaperModalOpen(true);
                                        }}
                                        style={{ background: 'none', border: 'none', color: '#475569', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}
                                      >
                                        Edit
                                      </button>
                                      <button
                                        onClick={() => handleDeletePaper(stage.id, paper.id)}
                                        style={{ background: 'none', border: 'none', color: '#dc2626', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}
                                      >
                                        Delete
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>

                              {/* Sections List */}
                              {expandedPapers[paper.id] && (
                                <div style={{ padding: '12px 12px 12px 28px', background: '#ffffff' }}>
                                  {(paper.sections || []).length === 0 ? (
                                    <div style={{ fontSize: '12px', color: '#94a3b8', fontStyle: 'italic' }}>No sections (Paper uses direct totals).</div>
                                  ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                      {(paper.sections || []).map((sec) => (
                                        <div key={sec.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: '#f8fafc', borderRadius: '6px', border: '1px solid #f1f5f9', fontSize: '12px' }}>
                                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#334155' }}>{sec.code}</span>
                                            <span style={{ fontWeight: 600, color: '#0f172a' }}>{sec.nameEn}</span>
                                            <span style={{ color: '#64748b' }}>({sec.questionsToAnswer} Qs × {sec.marksPerQuestion} Marks = {sec.calculatedTotalMarks} Total)</span>
                                          </div>

                                          {!isPublished && (
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                              <button
                                                onClick={() => {
                                                  setActiveSectionPaperId(paper.id);
                                                  setEditingSection(sec);
                                                  setIsSectionModalOpen(true);
                                                }}
                                                style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 600, cursor: 'pointer' }}
                                              >
                                                Edit
                                              </button>
                                              <button
                                                onClick={() => handleDeleteSection(paper.id, sec.id)}
                                                style={{ background: 'none', border: 'none', color: '#dc2626', fontWeight: 600, cursor: 'pointer' }}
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
