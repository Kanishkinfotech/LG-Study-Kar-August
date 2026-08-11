import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ExamSyllabus,
  ExamSyllabusNode,
  ExamStage,
  ExamPaper,
  ExamCycle,
} from '@study-karnataka/shared-types';
import { examSyllabusApi, DetailedSyllabusResponse, CreateNodePayload } from '../../services/examSyllabusApi';
import { fetchPatternById, fetchPatterns } from '../../services/examPatternApi';
import { fetchExams } from '../../services/examApi';
import { SyllabusNodeFormModal } from '../../components/exams/SyllabusNodeFormModal';
import { Button, Card, EmptyState, Badge, Combobox, LoadingSpinner, Skeleton, ErrorState } from '@study-karnataka/ui';

export const ExamSyllabusPage: React.FC = () => {
  const { examId: routeExamId } = useParams<{ examId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const examId = routeExamId || searchParams.get('examId') || '';

  // All Exam Cycles for selector
  const [allCycles, setAllCycles] = useState<ExamCycle[]>([]);
  const [cyclesLoading, setCyclesLoading] = useState<boolean>(true);

  // Pattern context state
  const [patternSummary, setPatternSummary] = useState<string>('Loading...');

  // Syllabus state
  const [syllabi, setSyllabi] = useState<ExamSyllabus[]>([]);
  const [selectedSyllabusId, setSelectedSyllabusId] = useState<string>('');
  const [currentSyllabus, setCurrentSyllabus] = useState<DetailedSyllabusResponse | null>(null);
  const [nodes, setNodes] = useState<ExamSyllabusNode[]>([]);
  const [stages, setStages] = useState<ExamStage[]>([]);
  const [papers, setPapers] = useState<ExamPaper[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Modal States
  const [isNodeModalOpen, setIsNodeModalOpen] = useState<boolean>(false);
  const [editingNode, setEditingNode] = useState<ExamSyllabusNode | null>(null);
  const [parentNodeId, setParentNodeId] = useState<string | null>(null);

  // Delete Subtree Modal
  const [deleteSubtreeNode, setDeleteSubtreeNode] = useState<ExamSyllabusNode | null>(null);
  const [confirmSubtreeCheck, setConfirmSubtreeCheck] = useState<boolean>(false);

  // Move Node Modal
  const [moveTargetNode, setMoveTargetNode] = useState<ExamSyllabusNode | null>(null);
  const [selectedParentIdForMove, setSelectedParentIdForMove] = useState<string>('');

  // Tree UI state
  const [collapsedNodeIds, setCollapsedNodeIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState<string>('');

  const canManageSyllabus = true;
  const canViewExams = true;

  // Load Exam Cycles list
  const loadExamCycles = useCallback(async () => {
    try {
      setCyclesLoading(true);
      const cycles = await fetchExams();
      const loadedCycles = cycles || [];
      setAllCycles(loadedCycles);
      return loadedCycles;
    } catch (err) {
      console.error('Failed to load exam cycles list:', err);
      setAllCycles([]);
      return [];
    } finally {
      setCyclesLoading(false);
    }
  }, []);

  // Handle direct-page behavior & session memory
  useEffect(() => {
    let isMounted = true;
    loadExamCycles().then((cycles) => {
      if (!isMounted) return;

      if (examId) {
        // Explicit URL parameter takes highest priority
        if (cycles.some((c) => c.id === examId)) {
          sessionStorage.setItem('last_selected_exam_id', examId);
        }
      } else {
        // Check session memory fallback
        const rememberedId = sessionStorage.getItem('last_selected_exam_id');
        if (rememberedId && cycles.some((c) => c.id === rememberedId)) {
          navigate(`/exams/syllabus?examId=${rememberedId}`, { replace: true });
        } else if (cycles.length === 1) {
          // Exactly 1 cycle -> auto-select
          sessionStorage.setItem('last_selected_exam_id', cycles[0].id);
          navigate(`/exams/syllabus?examId=${cycles[0].id}`, { replace: true });
        }
      }
    });

    return () => {
      isMounted = false;
    };
  }, [examId, loadExamCycles, navigate]);

  // Selected Exam object
  const selectedExam = useMemo(() => {
    return allCycles.find((c) => c.id === examId) || null;
  }, [allCycles, examId]);

  // Load pattern summary for selected exam
  useEffect(() => {
    if (!examId) {
      setPatternSummary('None');
      return;
    }
    fetchPatterns(examId)
      .then((pats) => {
        if (pats && pats.length > 0) {
          const cur = pats.find((p: any) => p.isCurrent) || pats[0];
          setPatternSummary(`Rev ${cur.revisionNumber} (${cur.status})`);
        } else {
          setPatternSummary('None');
        }
      })
      .catch(() => setPatternSummary('None'));
  }, [examId]);

  // Load Syllabus Revisions with Timeout Guard
  const loadSyllabusRevisions = useCallback(async () => {
    if (!examId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Request timed out while loading syllabus details')), 10000)
    );

    try {
      const list = (await Promise.race([
        examSyllabusApi.getSyllabiByExam(examId),
        timeoutPromise,
      ])) as ExamSyllabus[];

      setSyllabi(list || []);

      if (list && list.length > 0) {
        const current = list.find((s) => s.isCurrent) || list[0];
        setSelectedSyllabusId(current.id);
        await loadSyllabusDetails(current.id);
      } else {
        setSelectedSyllabusId('');
        setCurrentSyllabus(null);
        setNodes([]);
      }
    } catch (err: any) {
      setErrorMessage(err.message || err.response?.data?.message || 'Failed to load syllabus revisions');
      setSyllabi([]);
      setCurrentSyllabus(null);
      setNodes([]);
    } finally {
      setLoading(false);
    }
  }, [examId]);

  useEffect(() => {
    if (examId) {
      loadSyllabusRevisions();
    } else {
      setLoading(false);
    }
  }, [examId, loadSyllabusRevisions]);

  const loadSyllabusDetails = async (syllabusId: string) => {
    if (!examId || !syllabusId) return;
    try {
      const data = await examSyllabusApi.getSyllabusById(examId, syllabusId);
      setCurrentSyllabus(data);

      const nodeList = await examSyllabusApi.getNodes(syllabusId);
      setNodes(nodeList || []);

      if (data.examPatternId) {
        try {
          const pat = await fetchPatternById(examId, data.examPatternId);
          setStages(pat.stages || []);
          const allPapers = (pat.stages || []).flatMap((s: ExamStage) => s.papers || []);
          setPapers(allPapers);
        } catch (e) {
          console.error('Failed to load pattern stages/papers:', e);
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || err.response?.data?.message || 'Failed to load syllabus details');
    }
  };

  const handleSyllabusSelect = async (syllabusId: string) => {
    setSelectedSyllabusId(syllabusId);
    await loadSyllabusDetails(syllabusId);
  };

  const handleCreateRevision = async () => {
    if (!examId) return;
    try {
      setActionLoading(true);
      setErrorMessage(null);

      let newRev: ExamSyllabus;
      if (currentSyllabus) {
        newRev = await examSyllabusApi.cloneSyllabusRevision(examId, currentSyllabus.id);
        setSuccessMessage(`Cloned revision ${currentSyllabus.revisionNumber} into new Draft revision ${newRev.revisionNumber}`);
      } else {
        const patterns = await fetchPatterns(examId);
        const currentPattern = patterns.find((p: any) => p.isCurrent) || patterns[0];
        if (!currentPattern) {
          setErrorMessage('Please create an Exam Pattern before creating an Exam Syllabus.');
          return;
        }
        newRev = await examSyllabusApi.createSyllabus(examId, {
          examPatternId: currentPattern.id,
          titleEn: 'Exam Syllabus Revision 1',
          titleKn: 'ಪರೀಕ್ಷಾ ಪಠ್ಯಕ್ರಮ ಆವೃತ್ತಿ 1',
        });
        setSuccessMessage('Created initial draft syllabus revision 1.');
      }

      await loadSyllabusRevisions();
      setSelectedSyllabusId(newRev.id);
    } catch (err: any) {
      setErrorMessage(err.message || err.response?.data?.message || 'Failed to create new syllabus revision');
    } finally {
      setActionLoading(false);
    }
  };

  // Workflow triggers
  const handleWorkflowAction = async (action: 'submit' | 'request-changes' | 'approve' | 'publish') => {
    if (!examId || !currentSyllabus) return;
    try {
      setActionLoading(true);
      setErrorMessage(null);
      let updated: ExamSyllabus;

      if (action === 'submit') {
        updated = await examSyllabusApi.submitReview(examId, currentSyllabus.id);
        setSuccessMessage('Syllabus submitted for review successfully');
      } else if (action === 'request-changes') {
        updated = await examSyllabusApi.requestChanges(examId, currentSyllabus.id);
        setSuccessMessage('Changes requested for syllabus revision');
      } else if (action === 'approve') {
        updated = await examSyllabusApi.approveSyllabus(examId, currentSyllabus.id);
        setSuccessMessage('Syllabus revision approved successfully');
      } else {
        updated = await examSyllabusApi.publishSyllabus(examId, currentSyllabus.id);
        setSuccessMessage('Syllabus revision published successfully as current syllabus');
      }

      await loadSyllabusRevisions();
      setSelectedSyllabusId(updated.id);
      await loadSyllabusDetails(updated.id);
    } catch (err: any) {
      setErrorMessage(err.message || `Failed to ${action} syllabus revision`);
    } finally {
      setActionLoading(false);
    }
  };

  // Node Save
  const handleSaveNode = async (payload: CreateNodePayload) => {
    if (!currentSyllabus) return;
    if (editingNode) {
      await examSyllabusApi.updateNode(currentSyllabus.id, editingNode.id, payload);
      setSuccessMessage(`Updated node '${payload.code}'`);
    } else {
      await examSyllabusApi.createNode(currentSyllabus.id, payload);
      setSuccessMessage(`Created node '${payload.code}'`);
    }
    await loadSyllabusDetails(currentSyllabus.id);
  };

  // Delete Leaf Node
  const handleDeleteNode = async (node: ExamSyllabusNode) => {
    if (!currentSyllabus) return;
    if (!window.confirm(`Are you sure you want to delete leaf node '${node.code}'?`)) return;

    try {
      setActionLoading(true);
      await examSyllabusApi.deleteNode(currentSyllabus.id, node.id);
      setSuccessMessage(`Deleted leaf node '${node.code}'`);
      await loadSyllabusDetails(currentSyllabus.id);
    } catch (err: any) {
      setErrorMessage(err.message || err.response?.data?.message || 'Failed to delete node');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete Subtree
  const handleConfirmDeleteSubtree = async () => {
    if (!currentSyllabus || !deleteSubtreeNode || !confirmSubtreeCheck) return;
    try {
      setActionLoading(true);
      await examSyllabusApi.deleteSubtree(currentSyllabus.id, deleteSubtreeNode.id);
      setSuccessMessage(`Deleted node '${deleteSubtreeNode.code}' and all its recursive descendants`);
      setDeleteSubtreeNode(null);
      setConfirmSubtreeCheck(false);
      await loadSyllabusDetails(currentSyllabus.id);
    } catch (err: any) {
      setErrorMessage(err.message || err.response?.data?.message || 'Failed to delete node subtree');
    } finally {
      setActionLoading(false);
    }
  };

  // Move Node
  const handleConfirmMoveNode = async () => {
    if (!currentSyllabus || !moveTargetNode) return;
    try {
      setActionLoading(true);
      await examSyllabusApi.moveNode(
        currentSyllabus.id,
        moveTargetNode.id,
        selectedParentIdForMove || null
      );
      setSuccessMessage(`Moved node '${moveTargetNode.code}' successfully`);
      setMoveTargetNode(null);
      setSelectedParentIdForMove('');
      await loadSyllabusDetails(currentSyllabus.id);
    } catch (err: any) {
      setErrorMessage(err.message || err.response?.data?.message || 'Failed to move node');
    } finally {
      setActionLoading(false);
    }
  };

  // Toggle Active
  const handleToggleActive = async (node: ExamSyllabusNode) => {
    if (!currentSyllabus) return;
    try {
      if (node.isActive) {
        await examSyllabusApi.deactivateNode(currentSyllabus.id, node.id);
      } else {
        await examSyllabusApi.activateNode(currentSyllabus.id, node.id);
      }
      await loadSyllabusDetails(currentSyllabus.id);
    } catch (err: any) {
      setErrorMessage(err.message || err.response?.data?.message || 'Failed to toggle active state');
    }
  };

  const isReadOnly = currentSyllabus?.status === 'PUBLISHED' || currentSyllabus?.status === 'ARCHIVED';

  // Tree Rendering & Filtering
  // Tree Toolbar & Filter States
  const [nodeTypeFilter, setNodeTypeFilter] = useState<string>('ALL');
  const [scopeFilter, setScopeFilter] = useState<string>('ALL');
  const [readinessFilter, setReadinessFilter] = useState<string>('ALL');

  const handleExpandAll = useCallback(() => {
    setCollapsedNodeIds(new Set());
  }, []);

  const handleCollapseAll = useCallback(() => {
    const parentIds = new Set(nodes.filter((n) => nodes.some((c) => c.parentId === n.id)).map((n) => n.id));
    setCollapsedNodeIds(parentIds);
  }, [nodes]);

  // Tree Filtering Logic
  const filteredNodes = useMemo(() => {
    return nodes.filter((n) => {
      // 1. Search Query
      const query = searchQuery.trim().toLowerCase();
      if (query) {
        const matchesSearch =
          n.code.toLowerCase().includes(query) ||
          n.nameEn.toLowerCase().includes(query) ||
          n.nameKn.includes(query) ||
          (n.descriptionEn && n.descriptionEn.toLowerCase().includes(query)) ||
          (n.descriptionKn && n.descriptionKn.includes(query));
        if (!matchesSearch) return false;
      }

      // 2. Node Type Filter
      if (nodeTypeFilter !== 'ALL' && n.nodeType !== nodeTypeFilter) {
        return false;
      }

      // 3. Scope Filter
      if (scopeFilter !== 'ALL' && n.scopeType !== scopeFilter) {
        return false;
      }

      // 4. Readiness Filter
      const isBilingualReady = Boolean(n.nameEn?.trim() && n.nameKn?.trim());
      if (readinessFilter === 'BILINGUAL_READY' && !isBilingualReady) return false;
      if (readinessFilter === 'INCOMPLETE' && isBilingualReady) return false;

      return true;
    });
  }, [nodes, searchQuery, nodeTypeFilter, scopeFilter, readinessFilter]);

  const toggleCollapse = (id: string) => {
    setCollapsedNodeIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Combobox Options
  const cycleComboboxOptions = useMemo(() => {
    return allCycles.map((c) => ({
      value: c.id,
      label: c.cycleCode.startsWith('DEMO_')
        ? `${c.titleEn} (${c.cycleYear}) [DEMO]`
        : `${c.titleEn} (${c.cycleYear})`,
      subtitle: c.programme?.code ? `${c.programme.code} • Code: ${c.cycleCode}` : `Code: ${c.cycleCode}`,
    }));
  }, [allCycles]);

  const syllabusComboboxOptions = useMemo(() => {
    return syllabi.map((s) => ({
      value: s.id,
      label: `Rev ${s.revisionNumber} - ${s.status}${s.isCurrent ? ' (CURRENT)' : ''}`,
      subtitle: s.titleEn,
    }));
  }, [syllabi]);

  const moveParentOptions = useMemo(() => {
    if (!moveTargetNode) return [];
    return [
      { value: '', label: '-- Set as Root Node (No Parent) --' },
      ...nodes
        .filter((n) => n.id !== moveTargetNode.id)
        .map((n) => ({
          value: n.id,
          label: `[${n.code}] ${n.nameEn}`,
          subtitle: `Depth ${n.depth} • ${n.nodeType}`,
        })),
    ];
  }, [nodes, moveTargetNode]);

  const renderNodeItem = (node: ExamSyllabusNode) => {
    const children = filteredNodes.filter((n) => n.parentId === node.id);
    const hasChildren = children.length > 0;
    const isCollapsed = collapsedNodeIds.has(node.id);
    const isBilingualReady = Boolean(node.nameEn?.trim() && node.nameKn?.trim());

    return (
      <div key={node.id} className="mb-2">
        <div
          className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
            !node.isActive
              ? 'bg-gray-100 border-gray-300 opacity-60'
              : 'bg-white border-gray-200 shadow-sm hover:border-[#084B7A] hover:shadow-md'
          }`}
          style={{ marginLeft: `${(node.depth - 1) * 20}px` }}
        >
          <div className="flex items-center space-x-3 flex-1 overflow-hidden">
            {hasChildren ? (
              <button
                onClick={() => toggleCollapse(node.id)}
                className="text-[#084B7A] hover:text-[#063F69] focus:outline-none font-bold text-sm w-5"
                title={isCollapsed ? 'Expand node' : 'Collapse node'}
              >
                {isCollapsed ? '►' : '▼'}
              </button>
            ) : (
              <span className="w-5 text-gray-300 text-center text-xs">•</span>
            )}

            <span className="px-2 py-0.5 text-xs font-mono font-semibold bg-slate-100 text-slate-800 rounded border border-slate-300">
              {node.code}
            </span>

            <span className="px-2 py-0.5 text-xs font-semibold bg-sky-100 text-[#084B7A] rounded border border-sky-200">
              {node.nodeType}
            </span>

            {node.scopeType === 'STAGE' && (
              <span className="px-2 py-0.5 text-xs font-semibold bg-blue-100 text-blue-800 rounded border border-blue-200" title="Stage Scoped">
                STAGE
              </span>
            )}
            {node.scopeType === 'PAPER' && (
              <span className="px-2 py-0.5 text-xs font-semibold bg-purple-100 text-purple-800 rounded border border-purple-200" title="Paper Scoped">
                PAPER
              </span>
            )}

            {isBilingualReady ? (
              <span className="px-2 py-0.5 text-[11px] font-medium bg-emerald-50 text-emerald-700 rounded border border-emerald-200">
                ✓ Bilingual Ready
              </span>
            ) : (
              <span className="px-2 py-0.5 text-[11px] font-medium bg-amber-50 text-amber-700 rounded border border-amber-200">
                ⚠ Kannada Missing
              </span>
            )}

            {hasChildren && (
              <span className="px-1.5 py-0.5 text-[11px] font-medium bg-gray-100 text-gray-600 rounded">
                {children.length} {children.length === 1 ? 'child' : 'children'}
              </span>
            )}

            <div className="flex flex-col truncate">
              <span className="text-sm font-semibold text-gray-900 truncate">{node.nameEn}</span>
              <span className="text-xs text-gray-500 truncate">{node.nameKn}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {!isReadOnly && (
              <>
                <button
                  onClick={() => {
                    setEditingNode(null);
                    setParentNodeId(node.id);
                    setIsNodeModalOpen(true);
                  }}
                  className="px-2.5 py-1 text-xs font-semibold text-[#084B7A] bg-sky-50 hover:bg-sky-100 rounded border border-sky-200"
                  title="Add Child Node"
                >
                  + Child
                </button>
                <button
                  onClick={() => {
                    setEditingNode(node);
                    setParentNodeId(node.parentId || null);
                    setIsNodeModalOpen(true);
                  }}
                  className="px-2 py-1 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded border border-gray-200"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    setMoveTargetNode(node);
                    setSelectedParentIdForMove(node.parentId || '');
                  }}
                  className="px-2 py-1 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded border border-indigo-200"
                >
                  Move
                </button>
                {hasChildren ? (
                  <button
                    onClick={() => {
                      setDeleteSubtreeNode(node);
                      setConfirmSubtreeCheck(false);
                    }}
                    className="px-2 py-1 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded border border-red-200"
                  >
                    Delete Subtree
                  </button>
                ) : (
                  <button
                    onClick={() => handleDeleteNode(node)}
                    className="px-2 py-1 text-xs font-medium text-red-600 hover:text-red-800"
                  >
                    Delete
                  </button>
                )}
                <button
                  onClick={() => handleToggleActive(node)}
                  className={`px-2 py-1 text-xs font-medium rounded border ${
                    node.isActive
                      ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                      : 'text-gray-500 bg-gray-100 border-gray-300'
                  }`}
                >
                  {node.isActive ? 'Active' : 'Inactive'}
                </button>
              </>
            )}
          </div>
        </div>

        {!isCollapsed && hasChildren && (
          <div className="mt-1 border-l-2 border-slate-200 ml-3 pl-1">
            {children.map((child) => renderNodeItem(child))}
          </div>
        )}
      </div>
    );
  };

  // 1. NO EXAM CYCLE SELECTED
  if (!examId) {
    if (cyclesLoading) {
      return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
          <Card style={{ padding: '40px', textAlign: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
              <LoadingSpinner size="lg" />
              <Skeleton width="240px" height="24px" />
              <Skeleton width="360px" height="16px" />
            </div>
          </Card>
        </div>
      );
    }

    if (allCycles.length === 0) {
      return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
          <div className="border-b border-gray-200 pb-4">
            <h1 className="text-2xl font-bold text-gray-900">Exam Syllabus Tree & Bilingual Management</h1>
            <p className="text-xs text-gray-500">
              Manage hierarchical syllabus trees, subjects, units, topics, and bilingual readiness
            </p>
          </div>

          <Card style={{ padding: '40px', textAlign: 'center' }}>
            <EmptyState
              title="No Exam Cycles Available"
              description="There are currently no accessible active Exam Cycles configured."
              actionLabel={canViewExams ? "Go to All Exams" : undefined}
              onAction={canViewExams ? () => navigate('/exams') : undefined}
            />
          </Card>
        </div>
      );
    }

    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Exam Syllabus Tree & Bilingual Management</h1>
            <p className="text-xs text-gray-500">
              Manage hierarchical syllabus trees, subjects, units, topics, and bilingual readiness
            </p>
          </div>

          <div className="w-full md:w-80">
            <Combobox
              options={cycleComboboxOptions}
              value=""
              onChange={(val) => {
                if (val) navigate(`/exams/syllabus?examId=${val}`);
              }}
              placeholder="Select Exam Cycle..."
              ariaLabel="Select Exam Cycle"
            />
          </div>
        </div>

        <Card style={{ padding: '40px', textAlign: 'center' }}>
          <EmptyState
            title="Select an Exam Cycle"
            description="Please select an Exam Cycle from the dropdown above to view or manage its bilingual Syllabus tree."
          />
        </Card>
      </div>
    );
  }

  // 2. LOADING STATE
  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <Card style={{ padding: '48px', textAlign: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <LoadingSpinner size="lg" />
            <Skeleton width="280px" height="24px" />
            <Skeleton width="400px" height="16px" />
          </div>
        </Card>
      </div>
    );
  }

  // 3. ERROR STATE
  if (errorMessage && syllabi.length === 0) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
          <button
            onClick={() => navigate('/exams')}
            className="text-xs font-semibold text-amber-600 hover:text-amber-700 inline-block"
          >
            &larr; Back to Exams List
          </button>
          <div className="w-72">
            <Combobox
              options={cycleComboboxOptions}
              value={examId}
              onChange={(val) => {
                if (val) navigate(`/exams/syllabus?examId=${val}`);
              }}
              placeholder="Switch Exam Cycle..."
            />
          </div>
        </div>

        <ErrorState
          title="Failed to Load Exam Syllabus"
          message={errorMessage}
          onRetry={loadSyllabusRevisions}
        />
      </div>
    );
  }

  // 4. NO SYLLABUS CREATED YET STATE
  if (!loading && syllabi.length === 0) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-4">
          <div>
            <button
              onClick={() => navigate(`/exams/${examId}`)}
              className="text-xs font-semibold text-[#084B7A] hover:text-[#063F69] mb-1 inline-block"
            >
              &larr; Back to Exam Details
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Exam Syllabus Tree</h1>
          </div>

          <div className="w-full md:w-80">
            <Combobox
              options={cycleComboboxOptions}
              value={examId}
              onChange={(val) => {
                if (val) navigate(`/exams/syllabus?examId=${val}`);
              }}
              placeholder="Switch Exam Cycle..."
            />
          </div>
        </div>

        {/* Compact Header Context Area */}
        {selectedExam && (
          <Card style={{ padding: '16px 20px', backgroundColor: '#F8FAFC' }}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-gray-900">{selectedExam.titleEn}</h2>
                  <Badge
                    label={selectedExam.status === 'PUBLISHED' ? 'Current Cycle' : 'Historical Cycle'}
                    variant={selectedExam.status === 'PUBLISHED' ? 'success' : 'neutral'}
                  />
                </div>
                <p className="text-xs text-gray-500 font-medium">{selectedExam.titleKn}</p>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs text-gray-600">
                <div>
                  <span className="text-gray-400 block font-medium">Programme</span>
                  <span className="font-semibold text-gray-800">
                    {selectedExam.programme?.authority?.code || '—'} / {selectedExam.programme?.code || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block font-medium">Cycle Year</span>
                  <span className="font-semibold text-gray-800">{selectedExam.cycleYear}</span>
                </div>
                <div>
                  <span className="text-gray-400 block font-medium">Pattern Revision</span>
                  <span className="font-semibold text-gray-800">{patternSummary}</span>
                </div>
                <div>
                  <span className="text-gray-400 block font-medium">Syllabus Revision</span>
                  <span className="font-semibold text-amber-700">None</span>
                </div>
              </div>
            </div>
          </Card>
        )}

        <Card style={{ padding: '40px', textAlign: 'center' }}>
          <EmptyState
            title="No Syllabus Created Yet"
            description="Create the first bilingual syllabus revision for this Exam Cycle."
            actionLabel={canManageSyllabus ? "Create Initial Syllabus" : undefined}
            onAction={canManageSyllabus ? handleCreateRevision : undefined}
          />
        </Card>
      </div>
    );
  }

  const rootNodes = filteredNodes.filter((n) => !n.parentId);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-4">
        <div>
          <button
            onClick={() => navigate(`/exams/${examId}`)}
            className="text-xs font-semibold text-[#084B7A] hover:text-[#063F69] mb-1 inline-block"
          >
            &larr; Back to Exam Details
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Exam Syllabus Tree & Bilingual Management</h1>
          <p className="text-xs text-gray-500">
            Manage hierarchical syllabus trees, subjects, units, topics, and bilingual readiness
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-64">
            <Combobox
              options={cycleComboboxOptions}
              value={examId}
              onChange={(val) => {
                if (val) navigate(`/exams/syllabus?examId=${val}`);
              }}
              placeholder="Select Exam Cycle..."
            />
          </div>

          {syllabi.length > 0 && (
            <div className="w-64">
              <Combobox
                options={syllabusComboboxOptions}
                value={selectedSyllabusId}
                onChange={(val) => handleSyllabusSelect(val)}
                placeholder="Select Revision..."
                searchable={false}
              />
            </div>
          )}

          {canManageSyllabus && (
            <Button
              onClick={handleCreateRevision}
              disabled={actionLoading}
              isLoading={actionLoading}
            >
              + Create New Revision
            </Button>
          )}
        </div>
      </div>

      {/* Compact Header Context Area */}
      {selectedExam && (
        <Card style={{ padding: '16px 20px', backgroundColor: '#F8FAFC' }}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-gray-900">{selectedExam.titleEn}</h2>
                <Badge
                  label={selectedExam.status === 'PUBLISHED' ? 'Current Cycle' : 'Historical Cycle'}
                  variant={selectedExam.status === 'PUBLISHED' ? 'success' : 'neutral'}
                />
              </div>
              <p className="text-xs text-gray-500 font-medium">{selectedExam.titleKn}</p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-gray-600">
              <div>
                <span className="text-gray-400 block font-medium">Programme</span>
                <span className="font-semibold text-gray-800">
                  {selectedExam.programme?.authority?.code || '—'} / {selectedExam.programme?.code || '—'}
                </span>
              </div>
              <div>
                <span className="text-gray-400 block font-medium">Cycle Year</span>
                <span className="font-semibold text-gray-800">{selectedExam.cycleYear}</span>
              </div>
              <div>
                <span className="text-gray-400 block font-medium">Pattern Revision</span>
                <span className="font-semibold text-gray-800">{patternSummary}</span>
              </div>
              <div>
                <span className="text-gray-400 block font-medium">Current Syllabus</span>
                <span className="font-semibold text-gray-800">
                  Rev {currentSyllabus?.revisionNumber || '—'}
                </span>
              </div>
              <div>
                <span className="text-gray-400 block font-medium">Workflow Status</span>
                <Badge
                  label={currentSyllabus?.status || 'UNKNOWN'}
                  variant={
                    currentSyllabus?.status === 'PUBLISHED'
                      ? 'success'
                      : currentSyllabus?.status === 'APPROVED'
                      ? 'info'
                      : 'warning'
                  }
                />
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Messages */}
      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm font-medium flex justify-between items-center">
          <span>{errorMessage}</span>
          <button onClick={() => setErrorMessage(null)} className="text-xs font-bold text-red-700 ml-4">✕</button>
        </div>
      )}
      {successMessage && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-md text-green-700 text-sm font-medium flex justify-between items-center">
          <span>{successMessage}</span>
          <button onClick={() => setSuccessMessage(null)} className="text-xs font-bold text-green-700 ml-4">✕</button>
        </div>
      )}

      {/* Read-Only Lock Notice */}
      {isReadOnly && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-md text-blue-800 text-sm font-medium flex items-center justify-between">
          <div>
            <strong>Syllabus Status: {currentSyllabus?.status}</strong> — This revision is immutable. To make changes, click "+ Create New Revision".
          </div>
          {canManageSyllabus && (
            <button
              onClick={handleCreateRevision}
              disabled={actionLoading}
              className="px-3 py-1 text-xs font-bold text-blue-900 bg-blue-100 hover:bg-blue-200 rounded border border-blue-300"
            >
              Clone to New Draft Revision
            </button>
          )}
        </div>
      )}

      {/* Workflow Controls Bar */}
      {currentSyllabus && (
        <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <span className="text-sm font-bold text-gray-700">
              Revision {currentSyllabus.revisionNumber}
            </span>
            <Badge variant={currentSyllabus.status === 'PUBLISHED' ? 'success' : currentSyllabus.status === 'APPROVED' ? 'info' : 'warning'} label={currentSyllabus.status} />
            {currentSyllabus.isCurrent && (
              <Badge variant="success" label="CURRENT PUBLISHED" />
            )}
          </div>

          <div className="flex items-center space-x-2">
            {currentSyllabus.status === 'DRAFT' && canManageSyllabus && (
              <button
                onClick={() => handleWorkflowAction('submit')}
                disabled={actionLoading}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded shadow-sm disabled:opacity-50"
              >
                Submit for Review
              </button>
            )}
            {currentSyllabus.status === 'REVIEW_PENDING' && (
              <>
                <button
                  onClick={() => handleWorkflowAction('request-changes')}
                  disabled={actionLoading}
                  className="px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded border border-amber-300 disabled:opacity-50"
                >
                  Request Changes
                </button>
                <button
                  onClick={() => handleWorkflowAction('approve')}
                  disabled={actionLoading}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-green-600 hover:bg-green-700 rounded shadow-sm disabled:opacity-50"
                >
                  Approve Revision
                </button>
              </>
            )}
            {currentSyllabus.status === 'APPROVED' && (
              <button
                onClick={() => handleWorkflowAction('publish')}
                disabled={actionLoading}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-green-700 hover:bg-green-800 rounded shadow-sm disabled:opacity-50"
              >
                Publish as Current Syllabus
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Content Area: Tree Toolbar & Tree Nodes */}
      {currentSyllabus && (
        <div className="bg-white rounded-lg border border-gray-200 p-5 space-y-4 shadow-sm">
          {/* Tree Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative w-full sm:w-72">
                <input
                  type="text"
                  placeholder="Search syllabus..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-[#084B7A] focus:border-[#084B7A]"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs font-bold"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Filters */}
              <select
                value={nodeTypeFilter}
                onChange={(e) => setNodeTypeFilter(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-300 rounded-md text-xs text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-[#084B7A]"
              >
                <option value="ALL">All Node Types</option>
                <option value="SUBJECT">SUBJECT</option>
                <option value="SECTION">SECTION</option>
                <option value="UNIT">UNIT</option>
                <option value="TOPIC">TOPIC</option>
                <option value="SUBTOPIC">SUBTOPIC</option>
                <option value="KNOWLEDGE_AREA">KNOWLEDGE_AREA</option>
              </select>

              <select
                value={scopeFilter}
                onChange={(e) => setScopeFilter(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-300 rounded-md text-xs text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-[#084B7A]"
              >
                <option value="ALL">All Scopes</option>
                <option value="GLOBAL">GLOBAL Scope</option>
                <option value="STAGE">STAGE Scoped</option>
                <option value="PAPER">PAPER Scoped</option>
              </select>

              <select
                value={readinessFilter}
                onChange={(e) => setReadinessFilter(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-300 rounded-md text-xs text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-[#084B7A]"
              >
                <option value="ALL">All Readiness</option>
                <option value="BILINGUAL_READY">Bilingual Ready</option>
                <option value="INCOMPLETE">Kannada Missing</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleExpandAll}
                className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded border border-slate-300"
              >
                Expand All
              </button>
              <button
                onClick={handleCollapseAll}
                className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded border border-slate-300"
              >
                Collapse All
              </button>

              {!isReadOnly && canManageSyllabus && (
                <button
                  onClick={() => {
                    setEditingNode(null);
                    setParentNodeId(null);
                    setIsNodeModalOpen(true);
                  }}
                  className="px-3 py-1.5 text-xs font-bold text-white bg-[#084B7A] hover:bg-[#063F69] rounded shadow-sm flex items-center gap-1.5"
                >
                  <span>+</span> Add Root Node
                </button>
              )}
            </div>
          </div>

          {nodes.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">
              No nodes present in this syllabus revision.
              {!isReadOnly && canManageSyllabus && ' Click "+ Add Root Subject Node" to begin building.'}
            </div>
          ) : (
            <div className="space-y-1">
              {rootNodes.map((rootNode) => renderNodeItem(rootNode))}
            </div>
          )}
        </div>
      )}

      {/* Node Form Modal */}
      {isNodeModalOpen && currentSyllabus && (
        <SyllabusNodeFormModal
          isOpen={isNodeModalOpen}
          onClose={() => {
            setIsNodeModalOpen(false);
            setEditingNode(null);
            setParentNodeId(null);
          }}
          onSubmit={handleSaveNode}
          initialData={editingNode}
          parentId={parentNodeId}
          stages={stages}
          papers={papers}
        />
      )}

      {/* Delete Subtree Confirmation Modal */}
      {deleteSubtreeNode && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-red-700">Confirm Subtree Deletion</h3>
            <p className="text-sm text-gray-700">
              You are about to delete node <strong>'{deleteSubtreeNode.code}'</strong> and ALL its recursive descendant nodes. This action cannot be undone.
            </p>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="confirmSubtreeCheck"
                checked={confirmSubtreeCheck}
                onChange={(e) => setConfirmSubtreeCheck(e.target.checked)}
                className="h-4 w-4 text-red-600 rounded"
              />
              <label htmlFor="confirmSubtreeCheck" className="text-xs font-semibold text-gray-800">
                I understand this will delete all child nodes permanently
              </label>
            </div>
            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => {
                  setDeleteSubtreeNode(null);
                  setConfirmSubtreeCheck(false);
                }}
                className="px-4 py-2 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDeleteSubtree}
                disabled={!confirmSubtreeCheck || actionLoading}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded disabled:opacity-50"
              >
                Delete Subtree
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Move Node Modal */}
      {moveTargetNode && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-gray-900">Move Node '{moveTargetNode.code}'</h3>
            <p className="text-sm text-gray-600">
              Select a new parent node for <strong>'{moveTargetNode.nameEn}'</strong>:
            </p>
            <Combobox
              options={moveParentOptions}
              value={selectedParentIdForMove}
              onChange={(val) => setSelectedParentIdForMove(val)}
              placeholder="Select Parent Node..."
            />
            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => {
                  setMoveTargetNode(null);
                  setSelectedParentIdForMove('');
                }}
                className="px-4 py-2 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmMoveNode}
                disabled={actionLoading}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded disabled:opacity-50"
              >
                Move Node
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamSyllabusPage;
