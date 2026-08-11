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
import './ExamSyllabusPage.css';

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
      <div key={node.id} style={{ width: '100%' }}>
        {/* Node Card Row */}
        <div
          onClick={() => {
            setSelectedNode(node);
            setIsDetailPanelOpen(true);
          }}
          style={{ paddingLeft: `${indentPx + 16}px` }}
          className={`tree-node-card-row ${isSelected ? 'selected' : ''}`}
        >
          {/* Left Title & Metadata */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flex: 1, minWidth: 0, paddingRight: '12px' }}>
            {/* Expand / Collapse Chevron Button */}
            {hasChildren ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleExpand(node.id);
                }}
                className="tree-node-chevron-btn"
                title={isCollapsed ? 'Expand Children' : 'Collapse Children'}
              >
                {isCollapsed ? '▶' : '▼'}
              </button>
            ) : (
              <div style={{ width: '32px', display: 'flex', justifyContent: 'center', paddingTop: '10px', flexShrink: 0 }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#CBD5E1', display: 'inline-block' }}></span>
              </div>
            )}

            {/* Bilingual Title Block (English & Kannada Separated) */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="tree-node-english-name">
                {node.nameEn}
              </div>

              <div className="tree-node-kannada-name">
                {node.nameKn}
              </div>

              {/* Compact Badges Row */}
              <div className="tree-node-badge-row">
                <span className="badge-type">
                  {getNodeTypeLabel(node.nodeType)}
                </span>

                <span className="badge-scope">
                  {getScopeLabel(node.scopeType)}
                </span>

                {isBilingual ? (
                  <span className="badge-ready-green">
                    ✓ Bilingual Ready
                  </span>
                ) : (
                  <span className="badge-ready-amber">
                    ⚠ Kannada Missing
                  </span>
                )}

                {hasChildren && (
                  <span className="badge-children-count">
                    {children.length} {children.length === 1 ? 'child' : 'children'}
                  </span>
                )}

                {!node.isActive && (
                  <span style={{ padding: '2px 8px', fontSize: '11px', fontWeight: 500, backgroundColor: '#E2E8F0', color: '#475569', borderRadius: '9999px' }}>
                    Inactive
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions & Action Menu */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #F1F5F9', flexShrink: 0 }}>
            {!isReadOnly && canManageSyllabus && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingNode(null);
                  setParentNodeId(node.id);
                  setIsNodeModalOpen(true);
                }}
                className="quick-add-child-btn"
                title="Add Child Node"
              >
                + Add Child
              </button>
            )}

            {/* Context Action Menu (Dropdown) */}
            <div className="node-action-menu-container" style={{ position: 'relative' }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMenuNodeId(isMenuOpen ? null : node.id);
                }}
                className="tree-action-menu-btn"
                title="Node Actions"
              >
                ⋯
              </button>

              {isMenuOpen && (
                <div className="tree-action-dropdown">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedNode(node);
                      setIsDetailPanelOpen(true);
                      setActiveMenuNodeId(null);
                    }}
                    className="tree-action-dropdown-item"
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
                        className="tree-action-dropdown-item"
                        style={{ color: '#084B7A', fontWeight: 600 }}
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
                        className="tree-action-dropdown-item"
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
                        className="tree-action-dropdown-item"
                      >
                        <span>↕️</span> Move Node
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveReorder(node, 'up');
                          setActiveMenuNodeId(null);
                        }}
                        className="tree-action-dropdown-item"
                      >
                        <span>⬆️</span> Move Up
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveReorder(node, 'down');
                          setActiveMenuNodeId(null);
                        }}
                        className="tree-action-dropdown-item"
                      >
                        <span>⬇️</span> Move Down
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleActive(node);
                          setActiveMenuNodeId(null);
                        }}
                        className="tree-action-dropdown-item"
                      >
                        <span>{node.isActive ? '⚪ Deactivate' : '🟢 Activate'}</span>
                      </button>

                      <div style={{ borderTop: '1px solid #F1F5F9', margin: '4px 0' }}></div>

                      {hasChildren ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteSubtreeNode(node);
                            setConfirmSubtreeCheck(false);
                            setActiveMenuNodeId(null);
                          }}
                          className="tree-action-dropdown-item danger"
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
                          className="tree-action-dropdown-item danger"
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
          <div style={{ marginTop: '4px', borderLeft: '2px solid #DCE6EE', marginLeft: '14px', paddingLeft: '6px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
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
        <div className="syllabus-page">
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
        <div className="syllabus-page">
          <div className="syllabus-page-header">
            <div>
              <h1 className="syllabus-title">Exam Syllabus Tree & Bilingual Management</h1>
              <p className="syllabus-subtitle">
                Manage hierarchical syllabus trees, bilingual structure, scope and syllabus revisions.
              </p>
            </div>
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
      <div className="syllabus-page">
        <div className="syllabus-page-header">
          <div>
            <h1 className="syllabus-title">Exam Syllabus Tree & Bilingual Management</h1>
            <p className="syllabus-subtitle">
              Manage hierarchical syllabus trees, bilingual structure, scope and syllabus revisions.
            </p>
          </div>

          <div style={{ width: '100%', maxWidth: '320px' }}>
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
      <div className="syllabus-page">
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
      <div className="syllabus-page">
        <div className="syllabus-page-header">
          <Button variant="secondary" size="sm" onClick={() => navigate('/exams')}>
            ← Back to Exams List
          </Button>
          <div style={{ width: '280px' }}>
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
      <div className="syllabus-page">
        <div className="syllabus-page-header">
          <div>
            <Button variant="secondary" size="sm" onClick={() => navigate(`/exams/${examId}`)} style={{ marginBottom: '8px' }}>
              ← Back to Exam Details
            </Button>
            <h1 className="syllabus-title">Exam Syllabus Tree</h1>
          </div>

          <div style={{ width: '100%', maxWidth: '320px' }}>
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
          <div className="syllabus-context-card">
            <div className="syllabus-context-flex">
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', margin: 0 }}>{selectedExam.titleEn}</h2>
                <div style={{ fontSize: '13px', fontWeight: 500, color: '#64748B', marginTop: '2px', fontFamily: "'Noto Sans Kannada', sans-serif" }}>
                  {selectedExam.titleKn}
                </div>
              </div>

              <div className="syllabus-meta-grid">
                <div className="syllabus-meta-pill">
                  <span className="syllabus-meta-label">Programme</span>
                  <span className="syllabus-meta-value">
                    {selectedExam.programme?.authority?.code || '—'} / {selectedExam.programme?.code || '—'}
                  </span>
                </div>
                <div className="syllabus-meta-pill">
                  <span className="syllabus-meta-label">Cycle Year</span>
                  <span className="syllabus-meta-value">{selectedExam.cycleYear}</span>
                </div>
                <div className="syllabus-meta-pill">
                  <span className="syllabus-meta-label">Pattern</span>
                  <span className="syllabus-meta-value">{patternSummary}</span>
                </div>
                <div className="syllabus-meta-pill">
                  <span className="syllabus-meta-label">Syllabus</span>
                  <span className="syllabus-meta-value" style={{ color: '#B45309' }}>None</span>
                </div>
              </div>
            </div>
          </div>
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
    <div className="syllabus-page">
      {/* Top Header & Navigation (Section 4) */}
      <div className="syllabus-page-header">
        <div>
          <Button variant="secondary" size="sm" onClick={() => navigate(`/exams/${examId}`)} style={{ marginBottom: '8px' }}>
            ← Back to Exam Details
          </Button>
          <h1 className="syllabus-title">
            Exam Syllabus Tree & Bilingual Management
          </h1>
          <p className="syllabus-subtitle">
            Manage hierarchical syllabus trees, bilingual structure, scope and syllabus revisions.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '240px' }}>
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
            <div style={{ width: '240px' }}>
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

      {/* Exam Context Summary Card (Section 5 & 13) */}
      {selectedExam && (
        <div className="syllabus-context-card">
          <div className="syllabus-context-flex">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', margin: 0 }}>{selectedExam.titleEn}</h2>
                <Badge
                  label={selectedExam.status === 'PUBLISHED' ? 'Current Cycle' : 'Draft Cycle'}
                  variant={selectedExam.status === 'PUBLISHED' ? 'success' : 'neutral'}
                />
              </div>
              <div style={{ fontSize: '13px', fontWeight: 500, color: '#64748B', marginTop: '2px', fontFamily: "'Noto Sans Kannada', sans-serif" }}>
                {selectedExam.titleKn}
              </div>
            </div>

            <div className="syllabus-meta-grid">
              <div className="syllabus-meta-pill">
                <span className="syllabus-meta-label">Programme</span>
                <span className="syllabus-meta-value">
                  {selectedExam.programme?.authority?.code || '—'} / {selectedExam.programme?.code || '—'}
                </span>
              </div>
              <div className="syllabus-meta-pill">
                <span className="syllabus-meta-label">Cycle Year</span>
                <span className="syllabus-meta-value">{selectedExam.cycleYear}</span>
              </div>
              <div className="syllabus-meta-pill">
                <span className="syllabus-meta-label">Pattern</span>
                <span className="syllabus-meta-value">{patternSummary}</span>
              </div>
              <div className="syllabus-meta-pill">
                <span className="syllabus-meta-label">Syllabus</span>
                <span className="syllabus-meta-value" style={{ color: '#084B7A' }}>
                  Revision {currentSyllabus?.revisionNumber || '—'} · {currentSyllabus?.status}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      {errorMessage && (
        <div style={{ padding: '14px 18px', backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: '12px', color: '#B91C1C', fontSize: '14px', fontWeight: 500, marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{errorMessage}</span>
          <button onClick={() => setErrorMessage(null)} style={{ background: 'none', border: 'none', color: '#B91C1C', fontWeight: 700, cursor: 'pointer' }}>✕</button>
        </div>
      )}
      {successMessage && (
        <div style={{ padding: '14px 18px', backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: '12px', color: '#047857', fontSize: '14px', fontWeight: 500, marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{successMessage}</span>
          <button onClick={() => setSuccessMessage(null)} style={{ background: 'none', border: 'none', color: '#047857', fontWeight: 700, cursor: 'pointer' }}>✕</button>
        </div>
      )}

      {/* Read-Only Notice for Published */}
      {isReadOnly && (
        <div style={{ padding: '14px 18px', backgroundColor: '#EAF3F9', border: '1px solid rgba(8, 75, 122, 0.2)', borderRadius: '12px', color: '#084B7A', fontSize: '14px', fontWeight: 500, marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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

      {/* Revision Summary Header Card with Real Calculated Metrics (Section 6 & 14) */}
      {currentSyllabus && (
        <div className="revision-header-card">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '18px', fontWeight: 700, color: '#111827' }}>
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
            <div className="revision-metrics-group">
              <span className="metric-pill-neutral">
                <strong>{syllabusMetrics.total}</strong> Nodes
              </span>
              <span className="metric-pill-blue">
                <strong>{syllabusMetrics.subjects}</strong> Subjects
              </span>
              <span className="metric-pill-green">
                Bilingual Ready: <strong>{syllabusMetrics.bilingualReady}</strong>
              </span>
              {syllabusMetrics.incomplete > 0 && (
                <span className="metric-pill-amber">
                  Incomplete: <strong>{syllabusMetrics.incomplete}</strong>
                </span>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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
      )}

      {/* Main Syllabus Content Card (Tree Toolbar & Tree Nodes) */}
      {currentSyllabus && (
        <div className="tree-card-wrapper">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Tree Toolbar Card (Section 7 & 13) */}
            <div className="tree-toolbar-card">
              <div className="tree-toolbar-filters">
                <div style={{ width: '260px' }}>
                  <SearchInput
                    placeholder="Search syllabus..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {/* Filter Selects using Shared Components */}
                <div style={{ width: '160px' }}>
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

                <div style={{ width: '140px' }}>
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

                <div style={{ width: '160px' }}>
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

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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

            {/* Tree Display Area & Selected Node Right Inspector */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', position: 'relative' }}>
                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {nodes.length === 0 ? (
                    <div style={{ padding: '48px', textAlign: 'center', color: '#64748B', fontSize: '14px' }}>
                      No nodes present in this syllabus revision.
                      {!isReadOnly && canManageSyllabus && ' Click "+ Add Root Node" to begin building.'}
                    </div>
                  ) : rootNodes.length === 0 ? (
                    <div style={{ padding: '48px', textAlign: 'center', color: '#64748B', fontSize: '14px' }}>
                      No syllabus nodes match the active search/filters.
                      <button
                        onClick={() => {
                          setSearchQuery('');
                          setNodeTypeFilter('ALL');
                          setScopeFilter('ALL');
                          setReadinessFilter('ALL');
                        }}
                        style={{ display: 'block', margin: '8px auto 0', fontSize: '12px', fontWeight: 700, color: '#084B7A', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer' }}
                      >
                        Reset Filters
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {rootNodes.map((rootNode) => renderNodeItem(rootNode))}
                    </div>
                  )}
                </div>

                {/* Selected Node Details Right Inspector Panel (Section 10) */}
                {isDetailPanelOpen && selectedNode && (
                  <div className="node-inspector-drawer">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #DCE6EE', marginBottom: '14px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#084B7A', backgroundColor: '#EAF3F9', padding: '4px 10px', borderRadius: '9999px' }}>
                        Node Details Inspector
                      </span>
                      <button
                        onClick={() => setIsDetailPanelOpen(false)}
                        style={{ background: 'none', border: 'none', color: '#94A3B8', fontSize: '14px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        ✕
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13px', color: '#334155' }}>
                      <div>
                        <div style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          English Title
                        </div>
                        <div style={{ fontSize: '16px', fontWeight: 700, color: '#111827', marginTop: '2px' }}>
                          {selectedNode.nameEn}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Kannada Title
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: 500, color: '#64748B', marginTop: '2px', fontFamily: "'Noto Sans Kannada', sans-serif" }}>
                          {selectedNode.nameKn}
                        </div>
                      </div>

                      <div style={{ paddingTop: '12px', borderTop: '1px solid #DCE6EE', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ color: '#64748B', fontWeight: 500 }}>Internal Code:</span>
                          <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#111827', backgroundColor: '#FFFFFF', padding: '2px 6px', borderRadius: '4px', border: '1px solid #CBD5E1', fontSize: '11px' }}>
                            {selectedNode.code}
                          </span>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ color: '#64748B', fontWeight: 500 }}>Node Type:</span>
                          <span style={{ fontWeight: 600, color: '#084B7A' }}>{getNodeTypeLabel(selectedNode.nodeType)}</span>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ color: '#64748B', fontWeight: 500 }}>Scope:</span>
                          <span style={{ fontWeight: 600, color: '#111827' }}>{getScopeLabel(selectedNode.scopeType)}</span>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ color: '#64748B', fontWeight: 500 }}>Depth Level:</span>
                          <span style={{ fontWeight: 600, color: '#111827' }}>Depth {selectedNode.depth}</span>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ color: '#64748B', fontWeight: 500 }}>Display Order:</span>
                          <span style={{ fontWeight: 600, color: '#111827' }}>{selectedNode.displayOrder}</span>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ color: '#64748B', fontWeight: 500 }}>Readiness:</span>
                          <span style={{ fontWeight: 600, color: '#047857' }}>
                            {Boolean(selectedNode.nameEn?.trim() && selectedNode.nameKn?.trim())
                              ? '✓ Bilingual Ready'
                              : '⚠ Kannada Missing'}
                          </span>
                        </div>
                      </div>

                      {(selectedNode.descriptionEn || selectedNode.descriptionKn) && (
                        <div style={{ paddingTop: '12px', borderTop: '1px solid #DCE6EE', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <div style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            Descriptions
                          </div>
                          {selectedNode.descriptionEn && (
                            <div style={{ fontSize: '12px', fontStyle: 'italic', color: '#334155', backgroundColor: '#FFFFFF', padding: '10px', borderRadius: '8px', border: '1px solid #DCE6EE' }}>
                              {selectedNode.descriptionEn}
                            </div>
                          )}
                          {selectedNode.descriptionKn && (
                            <div style={{ fontSize: '12px', fontStyle: 'italic', color: '#475569', backgroundColor: '#FFFFFF', padding: '10px', borderRadius: '8px', border: '1px solid #DCE6EE', fontFamily: "'Noto Sans Kannada', sans-serif" }}>
                              {selectedNode.descriptionKn}
                            </div>
                          )}
                        </div>
                      )}

                      {!isReadOnly && canManageSyllabus && (
                        <div style={{ paddingTop: '12px', borderTop: '1px solid #DCE6EE', display: 'flex', flexDirection: 'column', gap: '8px' }}>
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
          </div>
        </div>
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
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '16px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '24px', maxWidth: '440px', width: '100%', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', border: '1px solid #DCE6EE' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#B91C1C', margin: 0 }}>Confirm Subtree Deletion</h3>
            <p style={{ fontSize: '14px', color: '#334155', margin: 0 }}>
              You are about to delete node <strong>'{deleteSubtreeNode.nameEn}'</strong> and ALL its recursive descendant nodes. This action cannot be undone.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '8px' }}>
              <input
                type="checkbox"
                id="confirmSubtreeCheck"
                checked={confirmSubtreeCheck}
                onChange={(e) => setConfirmSubtreeCheck(e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: '#DC2626' }}
              />
              <label htmlFor="confirmSubtreeCheck" style={{ fontSize: '12px', fontWeight: 600, color: '#111827', cursor: 'pointer' }}>
                I understand this will delete all child nodes permanently
              </label>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '8px' }}>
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
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '16px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '24px', maxWidth: '440px', width: '100%', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', border: '1px solid #DCE6EE' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', margin: 0 }}>Move Node '{moveTargetNode.nameEn}'</h3>
            <p style={{ fontSize: '14px', color: '#475569', margin: 0 }}>
              Select a new parent node for <strong>'{moveTargetNode.nameEn}'</strong>:
            </p>
            <Combobox
              options={moveParentOptions}
              value={selectedParentIdForMove}
              onChange={(val) => setSelectedParentIdForMove(val)}
              placeholder="Select Parent Node..."
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '8px' }}>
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
