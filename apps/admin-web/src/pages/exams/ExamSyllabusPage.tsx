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
import {
  Button,
  Card,
  EmptyState,
  Badge,
  Combobox,
  SearchInput,
  Select,
  LoadingSpinner,
  Skeleton,
  ErrorState,
} from '@study-karnataka/ui';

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

  // Selected Node & Detail Panel State
  const [selectedNode, setSelectedNode] = useState<ExamSyllabusNode | null>(null);
  const [isDetailPanelOpen, setIsDetailPanelOpen] = useState<boolean>(false);

  // Actions Menu State (active dropdown nodeId)
  const [activeMenuNodeId, setActiveMenuNodeId] = useState<string | null>(null);

  // Delete Subtree Modal
  const [deleteSubtreeNode, setDeleteSubtreeNode] = useState<ExamSyllabusNode | null>(null);
  const [confirmSubtreeCheck, setConfirmSubtreeCheck] = useState<boolean>(false);

  // Move Node Modal
  const [moveTargetNode, setMoveTargetNode] = useState<ExamSyllabusNode | null>(null);
  const [selectedParentIdForMove, setSelectedParentIdForMove] = useState<string>('');

  // Tree UI state
  const [collapsedNodeIds, setCollapsedNodeIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [nodeTypeFilter, setNodeTypeFilter] = useState<string>('ALL');
  const [scopeFilter, setScopeFilter] = useState<string>('ALL');
  const [readinessFilter, setReadinessFilter] = useState<string>('ALL');

  const canManageSyllabus = true;
  const canViewExams = true;

  // Close active dropdown menu when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('.node-action-menu-container')) {
        setActiveMenuNodeId(null);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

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
        if (cycles.some((c) => c.id === examId)) {
          sessionStorage.setItem('last_selected_exam_id', examId);
        }
      } else {
        const rememberedId = sessionStorage.getItem('last_selected_exam_id');
        if (rememberedId && cycles.some((c) => c.id === rememberedId)) {
          navigate(`/exams/syllabus?examId=${rememberedId}`, { replace: true });
        } else if (cycles.length === 1) {
          sessionStorage.setItem('last_selected_exam_id', cycles[0].id);
          navigate(`/exams/syllabus?examId=${cycles[0].id}`, { replace: true });
        }
      }
    });

    return () => {
      isMounted = false;
    };
  }, [examId, loadExamCycles, navigate]);

  // Load pattern summary
  useEffect(() => {
    if (!examId) return;
    fetchPatterns(examId)
      .then((pats) => {
        if (pats && pats.length > 0) {
          const cur = pats.find((p: any) => p.isCurrent) || pats[0];
          setPatternSummary(`Revision ${cur.revisionNumber} (${cur.status})`);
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

  const handleWorkflowAction = async (action: 'submit' | 'request-changes' | 'approve' | 'publish') => {
    if (!examId || !currentSyllabus) return;
    try {
      setActionLoading(true);
      setErrorMessage(null);
      let updated: ExamSyllabus;

      if (action === 'submit') {
        updated = await examSyllabusApi.submitReview(examId, currentSyllabus.id);
        setSuccessMessage('Submitted syllabus revision for review.');
      } else if (action === 'request-changes') {
        updated = await examSyllabusApi.requestChanges(examId, currentSyllabus.id);
        setSuccessMessage('Requested changes on syllabus revision.');
      } else if (action === 'approve') {
        updated = await examSyllabusApi.approveSyllabus(examId, currentSyllabus.id);
        setSuccessMessage('Approved syllabus revision.');
      } else {
        updated = await examSyllabusApi.publishSyllabus(examId, currentSyllabus.id);
        setSuccessMessage('Published syllabus revision as active current syllabus.');
      }

      await loadSyllabusRevisions();
      if (updated) setSelectedSyllabusId(updated.id);
    } catch (err: any) {
      setErrorMessage(err.message || err.response?.data?.message || `Failed to ${action} syllabus revision`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveNode = async (payload: CreateNodePayload) => {
    if (!selectedSyllabusId) return;
    try {
      setActionLoading(true);
      setErrorMessage(null);

      if (editingNode) {
        await examSyllabusApi.updateNode(selectedSyllabusId, editingNode.id, payload);
        setSuccessMessage(`Updated node '${payload.nameEn}'`);
      } else {
        await examSyllabusApi.createNode(selectedSyllabusId, payload);
        setSuccessMessage(`Created node '${payload.nameEn}'`);
      }

      await loadSyllabusDetails(selectedSyllabusId);
      setIsNodeModalOpen(false);
      setEditingNode(null);
      setParentNodeId(null);
    } catch (err: any) {
      setErrorMessage(err.message || err.response?.data?.message || 'Failed to save syllabus node');
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteNode = async (node: ExamSyllabusNode) => {
    if (!selectedSyllabusId) return;
    if (!window.confirm(`Are you sure you want to delete node '${node.nameEn}'?`)) return;

    try {
      setActionLoading(true);
      setErrorMessage(null);
      await examSyllabusApi.deleteNode(selectedSyllabusId, node.id);
      setSuccessMessage(`Deleted node '${node.nameEn}'`);
      await loadSyllabusDetails(selectedSyllabusId);
      if (selectedNode?.id === node.id) {
        setSelectedNode(null);
        setIsDetailPanelOpen(false);
      }
    } catch (err: any) {
      setErrorMessage(err.message || err.response?.data?.message || 'Failed to delete node');
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmDeleteSubtree = async () => {
    if (!deleteSubtreeNode || !selectedSyllabusId) return;
    try {
      setActionLoading(true);
      setErrorMessage(null);
      await examSyllabusApi.deleteSubtree(selectedSyllabusId, deleteSubtreeNode.id);
      setSuccessMessage(`Deleted node '${deleteSubtreeNode.nameEn}' and all child subtrees.`);
      await loadSyllabusDetails(selectedSyllabusId);
      if (selectedNode?.id === deleteSubtreeNode.id) {
        setSelectedNode(null);
        setIsDetailPanelOpen(false);
      }
      setDeleteSubtreeNode(null);
      setConfirmSubtreeCheck(false);
    } catch (err: any) {
      setErrorMessage(err.message || err.response?.data?.message || 'Failed to delete subtree');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleActive = async (node: ExamSyllabusNode) => {
    if (!selectedSyllabusId) return;
    try {
      setActionLoading(true);
      setErrorMessage(null);
      if (node.isActive) {
        await examSyllabusApi.deactivateNode(selectedSyllabusId, node.id);
      } else {
        await examSyllabusApi.activateNode(selectedSyllabusId, node.id);
      }
      setSuccessMessage(`Set '${node.nameEn}' status to ${!node.isActive ? 'Active' : 'Inactive'}`);
      await loadSyllabusDetails(selectedSyllabusId);
    } catch (err: any) {
      setErrorMessage(err.message || err.response?.data?.message || 'Failed to update node status');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMoveReorder = async (node: ExamSyllabusNode, direction: 'up' | 'down') => {
    if (!selectedSyllabusId) return;
    const siblingNodes = nodes.filter((n) => n.parentId === node.parentId);
    siblingNodes.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

    const currentIndex = siblingNodes.findIndex((n) => n.id === node.id);
    if (currentIndex === -1) return;

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= siblingNodes.length) return;

    const targetNode = siblingNodes[targetIndex];
    try {
      setActionLoading(true);
      await examSyllabusApi.updateNode(selectedSyllabusId, node.id, { displayOrder: targetNode.displayOrder });
      await examSyllabusApi.updateNode(selectedSyllabusId, targetNode.id, { displayOrder: node.displayOrder });
      await loadSyllabusDetails(selectedSyllabusId);
    } catch (err: any) {
      setErrorMessage('Failed to reorder nodes');
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmMoveNode = async () => {
    if (!moveTargetNode || !selectedSyllabusId) return;
    const newParentId = selectedParentIdForMove || null;

    try {
      setActionLoading(true);
      setErrorMessage(null);
      await examSyllabusApi.moveNode(selectedSyllabusId, moveTargetNode.id, newParentId);
      setSuccessMessage(`Moved node '${moveTargetNode.nameEn}' to new parent.`);
      await loadSyllabusDetails(selectedSyllabusId);
      setMoveTargetNode(null);
      setSelectedParentIdForMove('');
    } catch (err: any) {
      setErrorMessage(err.message || err.response?.data?.message || 'Failed to move node');
    } finally {
      setActionLoading(false);
    }
  };

  // Expand / Collapse Helpers
  const handleToggleExpand = (nodeId: string) => {
    setCollapsedNodeIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  const handleExpandAll = () => setCollapsedNodeIds(new Set());

  const handleCollapseAll = () => {
    const parentIds = new Set(nodes.filter((n) => nodes.some((child) => child.parentId === n.id)).map((n) => n.id));
    setCollapsedNodeIds(parentIds);
  };

  // Calculated Syllabus Metrics
  const syllabusMetrics = useMemo(() => {
    const total = nodes.length;
    const subjects = nodes.filter((n) => n.nodeType === 'SUBJECT').length;
    const bilingualReady = nodes.filter((n) => n.nameEn?.trim() && n.nameKn?.trim()).length;
    const incomplete = total - bilingualReady;
    return { total, subjects, bilingualReady, incomplete };
  }, [nodes]);

  // Options for Combobox & Move parent select
  const cycleComboboxOptions = useMemo(() => {
    return allCycles.map((c) => ({
      value: c.id,
      label: `${c.titleEn} (${c.cycleYear})`,
      subtitle: `${c.cycleCode} · ${c.status}`,
    }));
  }, [allCycles]);

  const syllabusComboboxOptions = useMemo(() => {
    return syllabi.map((s) => ({
      value: s.id,
      label: `Revision ${s.revisionNumber} (${s.status})`,
      subtitle: s.isCurrent ? 'Current Published' : undefined,
    }));
  }, [syllabi]);

  const moveParentOptions = useMemo(() => {
    const options = [{ value: '', label: '-- Root Subject (Top Level) --' }];
    if (!moveTargetNode) return options;

    const isDescendant = (candidateId: string, targetId: string): boolean => {
      let curr = nodes.find((n) => n.id === candidateId);
      while (curr && curr.parentId) {
        if (curr.parentId === targetId) return true;
        curr = nodes.find((n) => n.id === curr!.parentId);
      }
      return false;
    };

    nodes.forEach((n) => {
      if (n.id !== moveTargetNode.id && !isDescendant(n.id, moveTargetNode.id)) {
        options.push({
          value: n.id,
          label: `${'— '.repeat(n.depth)}${n.nameEn} (${n.nodeType})`,
        });
      }
    });
    return options;
  }, [nodes, moveTargetNode]);

  const selectedExam = useMemo(() => {
    return allCycles.find((c) => c.id === examId);
  }, [allCycles, examId]);

  const parentSyllabusNode = useMemo(() => {
    if (!parentNodeId) return null;
    return nodes.find((n) => n.id === parentNodeId) || null;
  }, [nodes, parentNodeId]);

  const isReadOnly = currentSyllabus ? currentSyllabus.status === 'PUBLISHED' : false;

  // Node Type Label Formatter
  const getNodeTypeLabel = (type: string) => {
    switch (type) {
      case 'SUBJECT': return 'Subject';
      case 'SECTION': return 'Section';
      case 'UNIT': return 'Unit';
      case 'TOPIC': return 'Topic';
      case 'SUBTOPIC': return 'Subtopic';
      case 'KNOWLEDGE_AREA': return 'Knowledge Area';
      case 'THEME': return 'Theme';
      default: return type;
    }
  };

  // Scope Label Formatter
  const getScopeLabel = (scope?: string) => {
    switch (scope) {
      case 'STAGE': return 'Stage Scope';
      case 'PAPER': return 'Paper Scope';
      case 'GLOBAL':
      default:
        return 'Global';
    }
  };

  // Filter & Search Logic
  const filteredNodes = useMemo(() => {
    return nodes.filter((node) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesSelf =
          node.nameEn.toLowerCase().includes(q) ||
          node.nameKn.toLowerCase().includes(q) ||
          node.code.toLowerCase().includes(q);
        if (!matchesSelf) return false;
      }

      if (nodeTypeFilter !== 'ALL' && node.nodeType !== nodeTypeFilter) return false;
      if (scopeFilter !== 'ALL' && (node.scopeType || 'GLOBAL') !== scopeFilter) return false;
      if (readinessFilter !== 'ALL') {
        const isBilingual = Boolean(node.nameEn?.trim() && node.nameKn?.trim());
        if (readinessFilter === 'BILINGUAL_READY' && !isBilingual) return false;
        if (readinessFilter === 'INCOMPLETE' && isBilingual) return false;
      }

      return true;
    });
  }, [nodes, searchQuery, nodeTypeFilter, scopeFilter, readinessFilter]);

  // Render Single Node Card Row
  const renderNodeItem = (node: ExamSyllabusNode) => {
    const children = filteredNodes.filter((n) => n.parentId === node.id);
    const hasChildren = children.length > 0;
    const isCollapsed = collapsedNodeIds.has(node.id);
    const isSelected = selectedNode?.id === node.id;
    const isMenuOpen = activeMenuNodeId === node.id;
    const isBilingual = Boolean(node.nameEn?.trim() && node.nameKn?.trim());

    // Indentation capping for responsive desktop/mobile tree
    const indentPx = Math.min(node.depth * 24, 96);

    return (
      <div key={node.id} className="w-full">
        {/* Node Card Row */}
        <div
          onClick={() => {
            setSelectedNode(node);
            setIsDetailPanelOpen(true);
          }}
          style={{ paddingLeft: `${indentPx + 12}px` }}
          className={`group relative flex flex-col sm:flex-row sm:items-center justify-between p-3.5 mb-1.5 rounded-xl border transition-all cursor-pointer ${
            isSelected
              ? 'bg-[#EAF3F9] border-[#084B7A] border-l-4 shadow-2xs'
              : 'bg-white hover:bg-[#F4F8FB] border-[#DCE6EE]'
          }`}
        >
          {/* Left Title & Metadata */}
          <div className="flex items-start space-x-3 flex-1 min-w-0 pr-2">
            {/* Expand / Collapse Chevron Button */}
            {hasChildren ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleExpand(node.id);
                }}
                className="mt-0.5 w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 flex items-center justify-center text-slate-600 text-xs font-bold transition-colors shrink-0"
                title={isCollapsed ? 'Expand Children' : 'Collapse Children'}
              >
                {isCollapsed ? '▶' : '▼'}
              </button>
            ) : (
              <div className="w-8 shrink-0 flex justify-center pt-2">
                <span className="w-2 h-2 rounded-full bg-slate-300"></span>
              </div>
            )}

            {/* Bilingual Title Block (English & Kannada Separated) */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="text-base font-semibold text-[#111827] tracking-tight leading-snug truncate">
                  {node.nameEn}
                </h4>
              </div>

              <p
                style={{ fontFamily: "'Noto Sans Kannada', sans-serif" }}
                className="text-sm font-medium text-[#64748B] mt-0.5 leading-snug truncate"
              >
                {node.nameKn}
              </p>

              {/* Compact Badges Row */}
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                {/* Node Type Badge */}
                <span className="px-2.5 py-0.5 text-[11px] font-semibold bg-[#EAF3F9] text-[#084B7A] rounded-full border border-[#084B7A]/20">
                  {getNodeTypeLabel(node.nodeType)}
                </span>

                {/* Scope Badge */}
                <span className="px-2.5 py-0.5 text-[11px] font-medium bg-slate-100 text-slate-700 rounded-full border border-slate-200">
                  {getScopeLabel(node.scopeType)}
                </span>

                {/* Readiness Badge */}
                {isBilingual ? (
                  <span className="px-2.5 py-0.5 text-[11px] font-semibold bg-[#ECFDF5] text-[#047857] rounded-full border border-emerald-200">
                    ✓ Bilingual Ready
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 text-[11px] font-semibold bg-amber-50 text-amber-700 rounded-full border border-amber-200">
                    ⚠ Kannada Missing
                  </span>
                )}

                {/* Separate Child Count Badge */}
                {hasChildren && (
                  <span className="px-2.5 py-0.5 text-[11px] font-medium bg-slate-100 text-slate-600 rounded-full border border-slate-200">
                    {children.length} {children.length === 1 ? 'child' : 'children'}
                  </span>
                )}

                {/* Active Status Badge */}
                {!node.isActive && (
                  <span className="px-2.5 py-0.5 text-[11px] font-medium bg-slate-200 text-slate-700 rounded-full">
                    Inactive
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions & Action Menu */}
          <div className="flex items-center space-x-2 mt-2 sm:mt-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
            {!isReadOnly && canManageSyllabus && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingNode(null);
                  setParentNodeId(node.id);
                  setIsNodeModalOpen(true);
                }}
                className="px-3 py-1 text-xs font-semibold text-[#084B7A] bg-[#EAF3F9] hover:bg-sky-100 rounded-lg border border-sky-200 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity"
                title="Add Child Node"
              >
                + Add Child
              </button>
            )}

            {/* Context Action Menu (Dropdown) */}
            <div className="relative node-action-menu-container">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMenuNodeId(isMenuOpen ? null : node.id);
                }}
                className="w-8 h-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 focus:outline-none text-sm font-bold flex items-center justify-center border border-transparent hover:border-slate-200 transition-colors"
                title="Node Actions"
              >
                ⋯
              </button>

              {isMenuOpen && (
                <div className="absolute right-0 top-9 w-52 bg-white rounded-xl shadow-lg border border-[#DCE6EE] z-30 py-1.5 text-xs font-medium text-slate-700">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedNode(node);
                      setIsDetailPanelOpen(true);
                      setActiveMenuNodeId(null);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <span>👁️</span> View Details
                  </button>

                  {!isReadOnly && canManageSyllabus && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingNode(null);
                          setParentNodeId(node.id);
                          setIsNodeModalOpen(true);
                          setActiveMenuNodeId(null);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-sky-50 text-[#084B7A] flex items-center gap-2 font-semibold"
                      >
                        <span>➕</span> Add Child Node
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingNode(node);
                          setParentNodeId(node.parentId || null);
                          setIsNodeModalOpen(true);
                          setActiveMenuNodeId(null);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <span>✏️</span> Edit Node
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setMoveTargetNode(node);
                          setSelectedParentIdForMove(node.parentId || '');
                          setActiveMenuNodeId(null);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <span>↕️</span> Move Node
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveReorder(node, 'up');
                          setActiveMenuNodeId(null);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <span>⬆️</span> Move Up
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveReorder(node, 'down');
                          setActiveMenuNodeId(null);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <span>⬇️</span> Move Down
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleActive(node);
                          setActiveMenuNodeId(null);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <span>{node.isActive ? '⚪ Deactivate' : '🟢 Activate'}</span>
                      </button>

                      <div className="border-t border-slate-100 my-1"></div>

                      {hasChildren ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteSubtreeNode(node);
                            setConfirmSubtreeCheck(false);
                            setActiveMenuNodeId(null);
                          }}
                          className="w-full text-left px-3.5 py-2 hover:bg-red-50 text-red-700 flex items-center gap-2 font-semibold"
                        >
                          <span>🗑️</span> Delete Subtree
                        </button>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteNode(node);
                            setActiveMenuNodeId(null);
                          }}
                          className="w-full text-left px-3.5 py-2 hover:bg-red-50 text-red-600 flex items-center gap-2"
                        >
                          <span>🗑️</span> Delete Node
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tree Connectors & Children */}
        {!isCollapsed && hasChildren && (
          <div className="mt-1 border-l-2 border-[#DCE6EE] ml-3.5 pl-1.5 space-y-1">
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
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7 pb-20 space-y-6">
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
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7 pb-20 space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h1 className="text-2xl font-bold text-[#111827]">Exam Syllabus Tree & Bilingual Management</h1>
            <p className="text-xs text-[#64748B] font-medium mt-1">
              Manage hierarchical syllabus trees, bilingual structure, scope and syllabus revisions.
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
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7 pb-20 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-[#111827]">Exam Syllabus Tree & Bilingual Management</h1>
            <p className="text-xs text-[#64748B] font-medium mt-1">
              Manage hierarchical syllabus trees, bilingual structure, scope and syllabus revisions.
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
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7 pb-20 space-y-6">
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
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7 pb-20 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <Button variant="secondary" size="sm" onClick={() => navigate('/exams')}>
            ← Back to Exams List
          </Button>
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
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7 pb-20 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <Button variant="secondary" size="sm" onClick={() => navigate(`/exams/${examId}`)} style={{ marginBottom: '8px' }}>
              ← Back to Exam Details
            </Button>
            <h1 className="text-2xl font-bold text-[#111827]">Exam Syllabus Tree</h1>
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

        {/* Exam Context Card */}
        {selectedExam && (
          <Card style={{ padding: '20px 24px', backgroundColor: '#FFFFFF', borderColor: '#DCE6EE' }}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#111827]">{selectedExam.titleEn}</h2>
                <p style={{ fontFamily: "'Noto Sans Kannada', sans-serif" }} className="text-xs text-[#64748B] mt-0.5">
                  {selectedExam.titleKn}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs">
                <div className="bg-[#F7F9FC] px-3 py-1.5 rounded-xl border border-[#DCE6EE]">
                  <span className="text-[#64748B] block text-[10px] uppercase font-bold">Programme</span>
                  <span className="font-semibold text-[#111827]">
                    {selectedExam.programme?.authority?.code || '—'} / {selectedExam.programme?.code || '—'}
                  </span>
                </div>
                <div className="bg-[#F7F9FC] px-3 py-1.5 rounded-xl border border-[#DCE6EE]">
                  <span className="text-[#64748B] block text-[10px] uppercase font-bold">Cycle Year</span>
                  <span className="font-semibold text-[#111827]">{selectedExam.cycleYear}</span>
                </div>
                <div className="bg-[#F7F9FC] px-3 py-1.5 rounded-xl border border-[#DCE6EE]">
                  <span className="text-[#64748B] block text-[10px] uppercase font-bold">Pattern</span>
                  <span className="font-semibold text-[#111827]">{patternSummary}</span>
                </div>
                <div className="bg-[#F7F9FC] px-3 py-1.5 rounded-xl border border-[#DCE6EE]">
                  <span className="text-[#64748B] block text-[10px] uppercase font-bold">Syllabus</span>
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
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7 pb-20 space-y-6 bg-[#F7F9FC]">
      {/* Top Header & Navigation (Section 4) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <Button variant="secondary" size="sm" onClick={() => navigate(`/exams/${examId}`)} style={{ marginBottom: '8px' }}>
            ← Back to Exam Details
          </Button>
          <h1 className="text-2xl font-bold text-[#111827] tracking-tight">
            Exam Syllabus Tree & Bilingual Management
          </h1>
          <p className="text-xs text-[#64748B] font-medium mt-1">
            Manage hierarchical syllabus trees, bilingual structure, scope and syllabus revisions.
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
              variant="primary"
              onClick={handleCreateRevision}
              disabled={actionLoading}
              isLoading={actionLoading}
            >
              + Create New Revision
            </Button>
          )}
        </div>
      </div>

      {/* Exam Summary Card (Section 5 & 13) */}
      {selectedExam && (
        <Card style={{ padding: '20px 24px', backgroundColor: '#FFFFFF', borderColor: '#DCE6EE' }}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-[#111827]">{selectedExam.titleEn}</h2>
                <Badge
                  label={selectedExam.status === 'PUBLISHED' ? 'Current Cycle' : 'Draft Cycle'}
                  variant={selectedExam.status === 'PUBLISHED' ? 'success' : 'neutral'}
                />
              </div>
              <p style={{ fontFamily: "'Noto Sans Kannada', sans-serif" }} className="text-xs text-[#64748B] font-medium mt-0.5">
                {selectedExam.titleKn}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <div className="bg-[#F7F9FC] px-3.5 py-2 rounded-xl border border-[#DCE6EE]">
                <span className="text-[#64748B] block text-[10px] font-bold uppercase">Programme</span>
                <span className="font-semibold text-[#111827]">
                  {selectedExam.programme?.authority?.code || '—'} / {selectedExam.programme?.code || '—'}
                </span>
              </div>
              <div className="bg-[#F7F9FC] px-3.5 py-2 rounded-xl border border-[#DCE6EE]">
                <span className="text-[#64748B] block text-[10px] font-bold uppercase">Cycle Year</span>
                <span className="font-semibold text-[#111827]">{selectedExam.cycleYear}</span>
              </div>
              <div className="bg-[#F7F9FC] px-3.5 py-2 rounded-xl border border-[#DCE6EE]">
                <span className="text-[#64748B] block text-[10px] font-bold uppercase">Pattern</span>
                <span className="font-semibold text-[#111827]">{patternSummary}</span>
              </div>
              <div className="bg-[#F7F9FC] px-3.5 py-2 rounded-xl border border-[#DCE6EE]">
                <span className="text-[#64748B] block text-[10px] font-bold uppercase">Syllabus</span>
                <span className="font-semibold text-[#084B7A]">
                  Revision {currentSyllabus?.revisionNumber || '—'} · {currentSyllabus?.status}
                </span>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Messages */}
      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium flex justify-between items-center">
          <span>{errorMessage}</span>
          <button onClick={() => setErrorMessage(null)} className="text-xs font-bold text-red-700 ml-4">✕</button>
        </div>
      )}
      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm font-medium flex justify-between items-center">
          <span>{successMessage}</span>
          <button onClick={() => setSuccessMessage(null)} className="text-xs font-bold text-emerald-800 ml-4">✕</button>
        </div>
      )}

      {/* Read-Only Notice for Published */}
      {isReadOnly && (
        <div className="p-4 bg-[#EAF3F9] border border-[#084B7A]/20 rounded-xl text-[#084B7A] text-sm font-medium flex items-center justify-between">
          <div>
            <strong>Syllabus Status: {currentSyllabus?.status}</strong> — This revision is immutable. To make changes, click "+ Create New Revision".
          </div>
          {canManageSyllabus && (
            <Button variant="secondary" size="sm" onClick={handleCreateRevision} disabled={actionLoading}>
              Clone to New Draft Revision
            </Button>
          )}
        </div>
      )}

      {/* Revision Summary Header Card with Real Calculated Metrics (Section 6 & 12) */}
      {currentSyllabus && (
        <Card style={{ padding: '18px 24px', backgroundColor: '#FFFFFF', borderColor: '#DCE6EE' }}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center space-x-2">
                <span className="text-lg font-bold text-[#111827]">
                  Revision {currentSyllabus.revisionNumber}
                </span>
                <Badge
                  variant={currentSyllabus.status === 'PUBLISHED' ? 'success' : currentSyllabus.status === 'APPROVED' ? 'info' : 'warning'}
                  label={currentSyllabus.status}
                />
                {currentSyllabus.isCurrent && (
                  <Badge variant="success" label="CURRENT PUBLISHED" />
                )}
              </div>

              {/* Metrics Badges */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium border-l border-slate-200 pl-4">
                <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full border border-slate-200">
                  <strong>{syllabusMetrics.total}</strong> Nodes
                </span>
                <span className="px-3 py-1 bg-[#EAF3F9] text-[#084B7A] rounded-full border border-[#084B7A]/20">
                  <strong>{syllabusMetrics.subjects}</strong> Subjects
                </span>
                <span className="px-3 py-1 bg-[#ECFDF5] text-[#047857] rounded-full border border-emerald-200">
                  Bilingual Ready: <strong>{syllabusMetrics.bilingualReady}</strong>
                </span>
                {syllabusMetrics.incomplete > 0 && (
                  <span className="px-3 py-1 bg-amber-50 text-amber-700 rounded-full border border-amber-200">
                    Incomplete: <strong>{syllabusMetrics.incomplete}</strong>
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {currentSyllabus.status === 'DRAFT' && canManageSyllabus && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleWorkflowAction('submit')}
                  disabled={actionLoading}
                >
                  Submit for Review
                </Button>
              )}
              {currentSyllabus.status === 'REVIEW_PENDING' && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleWorkflowAction('request-changes')}
                    disabled={actionLoading}
                  >
                    Request Changes
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleWorkflowAction('approve')}
                    disabled={actionLoading}
                  >
                    Approve Revision
                  </Button>
                </>
              )}
              {currentSyllabus.status === 'APPROVED' && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleWorkflowAction('publish')}
                  disabled={actionLoading}
                >
                  Publish as Current Syllabus
                </Button>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Main Syllabus Content Card (Tree Toolbar & Tree Nodes) */}
      {currentSyllabus && (
        <Card style={{ padding: '24px', backgroundColor: '#FFFFFF', borderColor: '#DCE6EE', borderRadius: '16px' }}>
          <div className="space-y-5">
            {/* Tree Toolbar Card (Section 7 & 11) */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#DCE6EE]">
              <div className="flex flex-wrap items-center gap-3 flex-1">
                <div className="w-full sm:w-72">
                  <SearchInput
                    placeholder="Search syllabus..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {/* Filter Selects using Shared Components */}
                <div className="w-40">
                  <Select
                    value={nodeTypeFilter}
                    onChange={(e) => setNodeTypeFilter(e.target.value)}
                    options={[
                      { label: 'All Node Types', value: 'ALL' },
                      { label: 'Subject', value: 'SUBJECT' },
                      { label: 'Section', value: 'SECTION' },
                      { label: 'Unit', value: 'UNIT' },
                      { label: 'Topic', value: 'TOPIC' },
                      { label: 'Subtopic', value: 'SUBTOPIC' },
                      { label: 'Knowledge Area', value: 'KNOWLEDGE_AREA' },
                    ]}
                    style={{ height: '44px' }}
                  />
                </div>

                <div className="w-36">
                  <Select
                    value={scopeFilter}
                    onChange={(e) => setScopeFilter(e.target.value)}
                    options={[
                      { label: 'All Scopes', value: 'ALL' },
                      { label: 'Global', value: 'GLOBAL' },
                      { label: 'Stage Scope', value: 'STAGE' },
                      { label: 'Paper Scope', value: 'PAPER' },
                    ]}
                    style={{ height: '44px' }}
                  />
                </div>

                <div className="w-40">
                  <Select
                    value={readinessFilter}
                    onChange={(e) => setReadinessFilter(e.target.value)}
                    options={[
                      { label: 'All Readiness', value: 'ALL' },
                      { label: 'Bilingual Ready', value: 'BILINGUAL_READY' },
                      { label: 'Kannada Missing', value: 'INCOMPLETE' },
                    ]}
                    style={{ height: '44px' }}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Button variant="secondary" size="sm" onClick={handleExpandAll}>
                  Expand All
                </Button>
                <Button variant="secondary" size="sm" onClick={handleCollapseAll}>
                  Collapse All
                </Button>

                {!isReadOnly && canManageSyllabus && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setEditingNode(null);
                      setParentNodeId(null);
                      setIsNodeModalOpen(true);
                    }}
                  >
                    + Add Root Node
                  </Button>
                )}
              </div>
            </div>

            {/* Tree Display Area & Selected Node Right Drawer Panel */}
            <div className="flex flex-col lg:flex-row gap-6 relative">
              <div className="flex-1 space-y-1">
                {nodes.length === 0 ? (
                  <div className="p-12 text-center text-slate-500 text-sm">
                    No nodes present in this syllabus revision.
                    {!isReadOnly && canManageSyllabus && ' Click "+ Add Root Node" to begin building.'}
                  </div>
                ) : rootNodes.length === 0 ? (
                  <div className="p-12 text-center text-slate-500 text-sm">
                    No syllabus nodes match the active search/filters.
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setNodeTypeFilter('ALL');
                        setScopeFilter('ALL');
                        setReadinessFilter('ALL');
                      }}
                      className="block mx-auto mt-2 text-xs font-bold text-[#084B7A] underline"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {rootNodes.map((rootNode) => renderNodeItem(rootNode))}
                  </div>
                )}
              </div>

              {/* Selected Node Details Right Drawer / Panel (Section 10 & 23) */}
              {isDetailPanelOpen && selectedNode && (
                <div className="w-full lg:w-88 bg-[#F7F9FC] border border-[#DCE6EE] rounded-2xl p-5 space-y-4 h-fit sticky top-4 shadow-xs flex flex-col">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <span className="text-xs font-bold text-[#084B7A] bg-[#EAF3F9] px-2.5 py-1 rounded-full">
                      Node Details Inspector
                    </span>
                    <button
                      onClick={() => setIsDetailPanelOpen(false)}
                      className="text-slate-400 hover:text-slate-700 font-bold text-sm"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="space-y-3.5 text-xs text-slate-700">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        English Title
                      </label>
                      <span className="text-base font-bold text-[#111827] block mt-0.5">
                        {selectedNode.nameEn}
                      </span>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Kannada Title
                      </label>
                      <span
                        style={{ fontFamily: "'Noto Sans Kannada', sans-serif" }}
                        className="text-sm font-medium text-[#64748B] block mt-0.5"
                      >
                        {selectedNode.nameKn}
                      </span>
                    </div>

                    <div className="pt-3 border-t border-slate-200 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 font-medium">Internal Code:</span>
                        <span className="font-mono font-semibold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200 text-[11px]">
                          {selectedNode.code}
                        </span>
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 font-medium">Node Type:</span>
                        <span className="font-semibold text-[#084B7A]">{getNodeTypeLabel(selectedNode.nodeType)}</span>
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 font-medium">Scope:</span>
                        <span className="font-semibold text-slate-800">{getScopeLabel(selectedNode.scopeType)}</span>
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 font-medium">Depth Level:</span>
                        <span className="font-semibold text-slate-800">Depth {selectedNode.depth}</span>
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 font-medium">Display Order:</span>
                        <span className="font-semibold text-slate-800">{selectedNode.displayOrder}</span>
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 font-medium">Readiness:</span>
                        <span className="font-semibold text-[#047857]">
                          {Boolean(selectedNode.nameEn?.trim() && selectedNode.nameKn?.trim())
                            ? '✓ Bilingual Ready'
                            : '⚠ Kannada Missing'}
                        </span>
                      </div>
                    </div>

                    {(selectedNode.descriptionEn || selectedNode.descriptionKn) && (
                      <div className="pt-3 border-t border-slate-200 space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Descriptions
                        </label>
                        {selectedNode.descriptionEn && (
                          <p className="text-xs text-slate-700 italic bg-white p-2.5 rounded-xl border border-slate-200">
                            {selectedNode.descriptionEn}
                          </p>
                        )}
                        {selectedNode.descriptionKn && (
                          <p
                            style={{ fontFamily: "'Noto Sans Kannada', sans-serif" }}
                            className="text-xs text-slate-600 italic bg-white p-2.5 rounded-xl border border-slate-200"
                          >
                            {selectedNode.descriptionKn}
                          </p>
                        )}
                      </div>
                    )}

                    {!isReadOnly && canManageSyllabus && (
                      <div className="pt-3 border-t border-slate-200 flex flex-col gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            setEditingNode(null);
                            setParentNodeId(selectedNode.id);
                            setIsNodeModalOpen(true);
                          }}
                        >
                          + Add Child Node
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setEditingNode(selectedNode);
                            setParentNodeId(selectedNode.parentId || null);
                            setIsNodeModalOpen(true);
                          }}
                        >
                          Edit Node Details
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Node Form Drawer */}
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
          parentNode={parentSyllabusNode}
          stages={stages}
          papers={papers}
        />
      )}

      {/* Delete Subtree Confirmation Modal */}
      {deleteSubtreeNode && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-xl border border-[#DCE6EE]">
            <h3 className="text-lg font-bold text-red-700">Confirm Subtree Deletion</h3>
            <p className="text-sm text-slate-700">
              You are about to delete node <strong>'{deleteSubtreeNode.nameEn}'</strong> and ALL its recursive descendant nodes. This action cannot be undone.
            </p>
            <div className="flex items-center space-x-2 pt-2">
              <input
                type="checkbox"
                id="confirmSubtreeCheck"
                checked={confirmSubtreeCheck}
                onChange={(e) => setConfirmSubtreeCheck(e.target.checked)}
                className="h-4 w-4 text-red-600 rounded"
              />
              <label htmlFor="confirmSubtreeCheck" className="text-xs font-semibold text-slate-800">
                I understand this will delete all child nodes permanently
              </label>
            </div>
            <div className="flex justify-end space-x-3 pt-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setDeleteSubtreeNode(null);
                  setConfirmSubtreeCheck(false);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={handleConfirmDeleteSubtree}
                disabled={!confirmSubtreeCheck || actionLoading}
              >
                Delete Subtree
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Move Node Modal */}
      {moveTargetNode && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-xl border border-[#DCE6EE]">
            <h3 className="text-lg font-bold text-[#111827]">Move Node '{moveTargetNode.nameEn}'</h3>
            <p className="text-sm text-slate-600">
              Select a new parent node for <strong>'{moveTargetNode.nameEn}'</strong>:
            </p>
            <Combobox
              options={moveParentOptions}
              value={selectedParentIdForMove}
              onChange={(val) => setSelectedParentIdForMove(val)}
              placeholder="Select Parent Node..."
            />
            <div className="flex justify-end space-x-3 pt-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setMoveTargetNode(null);
                  setSelectedParentIdForMove('');
                }}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleConfirmMoveNode}
                disabled={actionLoading}
              >
                Move Node
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamSyllabusPage;
