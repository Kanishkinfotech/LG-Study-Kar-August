import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ExamSyllabus,
  ExamSyllabusNode,
  ExamCycle,
  ExamSyllabusNodeType,
  ExamSyllabusScopeType,
} from '@study-karnataka/shared-types';
import { examSyllabusApi, DetailedSyllabusResponse, CreateNodePayload } from '../../services/examSyllabusApi';
import { fetchPatterns } from '../../services/examPatternApi';
import { fetchExams } from '../../services/examApi';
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
  FormField,
  Input,
  Textarea,
  Switch,
  PageHeader,
} from '@study-karnataka/ui';
import {
  Save,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Info,
  Edit,
} from 'lucide-react';
import './ExamSyllabusPage.css';

export const ExamSyllabusPage: React.FC = () => {
  const { examId: routeExamId } = useParams<{ examId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const examId = routeExamId || searchParams.get('examId') || '';

  // All Exam Cycles for selector
  const [allCycles, setAllCycles] = useState<ExamCycle[]>([]);
  const [cyclesLoading, setCyclesLoading] = useState<boolean>(true);

  // Syllabus state
  const [syllabi, setSyllabi] = useState<ExamSyllabus[]>([]);
  const [selectedSyllabusId, setSelectedSyllabusId] = useState<string>('');
  const [currentSyllabus, setCurrentSyllabus] = useState<DetailedSyllabusResponse | null>(null);
  const [nodes, setNodes] = useState<ExamSyllabusNode[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // 3-Dots Active Menu State
  const [activeMenuNodeId, setActiveMenuNodeId] = useState<string | null>(null);

  // Selected Node State for Right-Side Inspector Form Panel
  const [selectedNode, setSelectedNode] = useState<ExamSyllabusNode | null>(null);
  const [isCreatingNewNode, setIsCreatingNewNode] = useState<boolean>(false);

  // Essential Inspector Form State
  const [formParentId, setFormParentId] = useState<string | null>(null);
  const [formCode, setFormCode] = useState('');
  const [formNodeType, setFormNodeType] = useState<ExamSyllabusNodeType>('SUBJECT');
  const [formScopeType, setFormScopeType] = useState<ExamSyllabusScopeType>('GLOBAL');
  const [formNameEn, setFormNameEn] = useState('');
  const [formNameKn, setFormNameKn] = useState('');
  const [formShortNameEn, setFormShortNameEn] = useState('');
  const [formShortNameKn, setFormShortNameKn] = useState('');
  const [formDescriptionEn, setFormDescriptionEn] = useState('');
  const [formDescriptionKn, setFormDescriptionKn] = useState('');
  const [formDisplayOrder, setFormDisplayOrder] = useState<number>(1);
  const [formIsActive, setFormIsActive] = useState<boolean>(true);

  // Tree UI state
  const [collapsedNodeIds, setCollapsedNodeIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [nodeTypeFilter, setNodeTypeFilter] = useState<string>('ALL');
  const [scopeFilter, setScopeFilter] = useState<string>('ALL');
  const [readinessFilter, setReadinessFilter] = useState<string>('ALL');

  const canManageSyllabus = true;

  // Close 3-dots dropdown menu on outside click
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

  // Load Syllabus Revisions
  const loadSyllabusRevisions = useCallback(async () => {
    if (!examId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const list = (await examSyllabusApi.getSyllabiByExam(examId)) as ExamSyllabus[];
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
      const sortedNodes = (nodeList || []).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
      setNodes(sortedNodes);

      if (sortedNodes.length > 0) {
        populateInspectorForm(sortedNodes[0]);
      } else {
        resetInspectorForm(null);
      }
    } catch (err: any) {
      setErrorMessage(err.message || err.response?.data?.message || 'Failed to load syllabus details');
    }
  };

  const handleSyllabusSelect = async (syllabusId: string) => {
    setSelectedSyllabusId(syllabusId);
    await loadSyllabusDetails(syllabusId);
  };

  // Populate Right-Side Inspector Form when a node is selected
  const populateInspectorForm = (node: ExamSyllabusNode) => {
    setSelectedNode(node);
    setIsCreatingNewNode(false);
    setActiveMenuNodeId(null);

    setFormParentId(node.parentId || null);
    setFormCode(node.code);
    setFormNodeType(node.nodeType);
    setFormScopeType(node.scopeType || 'GLOBAL');
    setFormNameEn(node.nameEn);
    setFormNameKn(node.nameKn);
    setFormShortNameEn(node.shortNameEn || '');
    setFormShortNameKn(node.shortNameKn || '');
    setFormDescriptionEn(node.descriptionEn || '');
    setFormDescriptionKn(node.descriptionKn || '');
    setFormDisplayOrder(node.displayOrder || 1);
    setFormIsActive(node.isActive);
  };

  // Reset Right-Side Inspector Form to create a new Root or Child node
  const resetInspectorForm = (parentId: string | null = null) => {
    setSelectedNode(null);
    setIsCreatingNewNode(true);
    setActiveMenuNodeId(null);

    const parent = parentId ? nodes.find((n) => n.id === parentId) : null;
    const defaultType: ExamSyllabusNodeType = parent ? 'SECTION' : 'SUBJECT';

    setFormParentId(parentId);
    setFormCode('');
    setFormNodeType(defaultType);
    setFormScopeType('GLOBAL');
    setFormNameEn('');
    setFormNameKn('');
    setFormShortNameEn('');
    setFormShortNameKn('');
    setFormDescriptionEn('');
    setFormDescriptionKn('');
    setFormDisplayOrder(1);
    setFormIsActive(true);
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

  const handleSaveInspectorNode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSyllabusId) return;

    if (!formNameEn.trim()) {
      setErrorMessage('English Node Title is required.');
      return;
    }
    if (!formNameKn.trim()) {
      setErrorMessage('Kannada Node Title is required.');
      return;
    }

    try {
      setActionLoading(true);
      setErrorMessage(null);

      const generatedCode = formCode.trim()
        ? formCode.trim().toUpperCase().replace(/\s+/g, '_')
        : formNameEn.toUpperCase().replace(/[^A-Z0-9]+/g, '_').slice(0, 30);

      const payload: CreateNodePayload = {
        parentId: formParentId,
        code: generatedCode,
        nodeType: formNodeType,
        scopeType: formScopeType,
        nameEn: formNameEn.trim(),
        nameKn: formNameKn.trim(),
        shortNameEn: formShortNameEn.trim() || undefined,
        shortNameKn: formShortNameKn.trim() || undefined,
        descriptionEn: formDescriptionEn.trim() || undefined,
        descriptionKn: formDescriptionKn.trim() || undefined,
        displayOrder: formDisplayOrder,
        isActive: formIsActive,
      };

      if (selectedNode && !isCreatingNewNode) {
        await examSyllabusApi.updateNode(selectedSyllabusId, selectedNode.id, payload);
        setSuccessMessage(`Updated node '${payload.nameEn}'`);
      } else {
        await examSyllabusApi.createNode(selectedSyllabusId, payload);
        setSuccessMessage(`Created node '${payload.nameEn}'`);
      }

      await loadSyllabusDetails(selectedSyllabusId);
    } catch (err: any) {
      setErrorMessage(err.message || err.response?.data?.message || 'Failed to save node');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteNodeById = async (targetNode: ExamSyllabusNode) => {
    if (!selectedSyllabusId) return;
    setActiveMenuNodeId(null);
    if (!window.confirm(`Are you sure you want to delete node '${targetNode.nameEn}'?`)) return;

    try {
      setActionLoading(true);
      setErrorMessage(null);
      await examSyllabusApi.deleteNode(selectedSyllabusId, targetNode.id);
      setSuccessMessage(`Deleted node '${targetNode.nameEn}'`);
      await loadSyllabusDetails(selectedSyllabusId);
    } catch (err: any) {
      setErrorMessage(err.message || err.response?.data?.message || 'Failed to delete node');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMoveNodeById = async (targetNode: ExamSyllabusNode, direction: 'up' | 'down') => {
    if (!selectedSyllabusId) return;
    setActiveMenuNodeId(null);

    const siblingNodes = nodes.filter((n) => n.parentId === targetNode.parentId);
    siblingNodes.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

    const currentIndex = siblingNodes.findIndex((n) => n.id === targetNode.id);
    if (currentIndex === -1) return;

    const swapIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (swapIndex < 0 || swapIndex >= siblingNodes.length) return;

    const siblingToSwap = siblingNodes[swapIndex];
    try {
      setActionLoading(true);
      await examSyllabusApi.updateNode(selectedSyllabusId, targetNode.id, { displayOrder: siblingToSwap.displayOrder });
      await examSyllabusApi.updateNode(selectedSyllabusId, siblingToSwap.id, { displayOrder: targetNode.displayOrder });
      await loadSyllabusDetails(selectedSyllabusId);
    } catch (err: any) {
      setErrorMessage('Failed to reorder node');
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

  // Calculate Auto-Number Map e.g. "1.", "1.1", "1.1.1", "1.4.1.1"
  const nodeNumberMap = useMemo(() => {
    const map = new Map<string, string>();

    const assignNumbers = (parentId: string | null, prefix: string) => {
      const children = nodes.filter((n) => n.parentId === parentId);
      children.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

      children.forEach((child, idx) => {
        const numStr = prefix ? `${prefix}.${idx + 1}` : `${idx + 1}`;
        map.set(child.id, numStr);
        assignNumbers(child.id, numStr);
      });
    };

    assignNumbers(null, '');
    return map;
  }, [nodes]);

  // Maximum Depth Level
  const maxDepthLevel = useMemo(() => {
    if (nodes.length === 0) return 0;
    return Math.max(...nodes.map((n) => n.depth)) + 1;
  }, [nodes]);

  // Calculated Syllabus Metrics
  const syllabusMetrics = useMemo(() => {
    const total = nodes.length;
    const subjects = nodes.filter((n) => n.nodeType === 'SUBJECT').length;
    const bilingualReady = nodes.filter((n) => n.nameEn?.trim() && n.nameKn?.trim()).length;
    const incomplete = total - bilingualReady;
    return { total, subjects, bilingualReady, incomplete };
  }, [nodes]);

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

  const selectedExam = useMemo(() => {
    return allCycles.find((c) => c.id === examId);
  }, [allCycles, examId]);

  const parentNodeForForm = useMemo(() => {
    if (!formParentId) return null;
    return nodes.find((n) => n.id === formParentId) || null;
  }, [nodes, formParentId]);

  const getNodeTypeDotColor = (type: string) => {
    switch (type) {
      case 'SUBJECT': return '#2563EB';
      case 'SECTION': return '#059669';
      case 'UNIT': return '#D97706';
      case 'TOPIC': return '#7C3AED';
      case 'SUBTOPIC': return '#DB2777';
      case 'KNOWLEDGE_AREA': default: return '#64748B';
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

  // Render Waterfall Tree Row Item with Working Interactive 3-Dots Context Menu
  const renderWaterfallNodeItem = (node: ExamSyllabusNode) => {
    const children = filteredNodes.filter((n) => n.parentId === node.id);
    const hasChildren = children.length > 0;
    const isCollapsed = collapsedNodeIds.has(node.id);
    const isSelected = selectedNode?.id === node.id && !isCreatingNewNode;
    const isMenuOpen = activeMenuNodeId === node.id;
    const autoNumber = nodeNumberMap.get(node.id) || `${node.displayOrder}`;

    const indentPx = Math.min(node.depth * 18, 72);

    return (
      <div key={node.id} style={{ width: '100%' }}>
        <div
          onClick={() => populateInspectorForm(node)}
          style={{ paddingLeft: `${indentPx + 10}px` }}
          className={`waterfall-tree-node-row ${isSelected ? 'selected' : ''}`}
        >
          <div className="waterfall-tree-node-left">
            {hasChildren ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleExpand(node.id);
                }}
                className="waterfall-node-chevron"
                title={isCollapsed ? 'Expand Children' : 'Collapse Children'}
              >
                {isCollapsed ? '▶' : '▼'}
              </button>
            ) : (
              <div style={{ width: '24px', display: 'inline-flex', justifyContent: 'center' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: getNodeTypeDotColor(node.nodeType) }}></span>
              </div>
            )}

            <span className="waterfall-node-number">{autoNumber}.</span>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="waterfall-node-title-en">{node.nameEn}</div>
              <div className="waterfall-node-title-kn">{node.nameKn}</div>
            </div>
          </div>

          <div className="waterfall-node-right">
            {hasChildren && (
              <span className="waterfall-child-count-badge">
                {children.length}
              </span>
            )}

            {/* Interactive 3 Dots Context Menu */}
            <div className="node-action-menu-container" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setActiveMenuNodeId(isMenuOpen ? null : node.id)}
                className="waterfall-node-menu-btn"
                title="Node Action Menu"
              >
                ⋮
              </button>

              {isMenuOpen && (
                <div className="tree-action-dropdown">
                  <button
                    type="button"
                    onClick={() => populateInspectorForm(node)}
                    className="tree-action-dropdown-item"
                  >
                    <Edit size={13} color="#084B7A" />
                    <span>Edit Details</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => resetInspectorForm(node.id)}
                    className="tree-action-dropdown-item"
                  >
                    <Plus size={13} color="#059669" />
                    <span>Add Child Node</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleMoveNodeById(node, 'up')}
                    className="tree-action-dropdown-item"
                  >
                    <ArrowUp size={13} />
                    <span>Move Up</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleMoveNodeById(node, 'down')}
                    className="tree-action-dropdown-item"
                  >
                    <ArrowDown size={13} />
                    <span>Move Down</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteNodeById(node)}
                    className="tree-action-dropdown-item danger"
                  >
                    <Trash2 size={13} />
                    <span>Delete Node</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {!isCollapsed && hasChildren && (
          <div style={{ marginTop: '2px', borderLeft: '1.5px dashed #CBD5E1', marginLeft: `${indentPx + 18}px`, paddingLeft: '4px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {children.map((child) => renderWaterfallNodeItem(child))}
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
            <LoadingSpinner size="lg" />
            <div style={{ margin: '16px auto 0' }}>
              <Skeleton width="240px" height="24px" />
            </div>
          </Card>
        </div>
      );
    }

    return (
      <div className="syllabus-page">
        <PageHeader
          title="Add / Edit Syllabus"
          subtitle="Manage hierarchical syllabus waterfall structure, bilingual details, and node properties."
          breadcrumbItems={[
            { label: 'Dashboard', href: '/' },
            { label: 'Syllabus Builder', href: '/exams/syllabus' },
            { label: 'Add / Edit Syllabus' },
          ]}
          actions={
            <div style={{ width: '280px' }}>
              <Combobox
                options={cycleComboboxOptions}
                value=""
                onChange={(val) => {
                  if (val) navigate(`/exams/syllabus?examId=${val}`);
                }}
                placeholder="Select Exam Cycle..."
              />
            </div>
          }
        />

        <Card style={{ padding: '40px', textAlign: 'center' }}>
          <EmptyState
            title="Select an Exam Cycle"
            description="Please select an Exam Cycle from the dropdown above to manage its bilingual Syllabus tree."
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
          <LoadingSpinner size="lg" />
          <div style={{ marginTop: '16px', color: '#64748B', fontSize: '14px' }}>Loading Syllabus Waterfall Tree...</div>
        </Card>
      </div>
    );
  }

  const rootNodes = filteredNodes.filter((n) => !n.parentId);

  return (
    <div className="syllabus-page">
      {/* Target Image Top Header & Breadcrumbs */}
      <PageHeader
        title="Add / Edit Syllabus"
        subtitle="Manage hierarchical syllabus waterfall structure, bilingual details, and node properties."
        breadcrumbItems={[
          { label: 'Dashboard', href: '/' },
          { label: 'Syllabus Builder', href: '/exams/syllabus' },
          { label: 'Add / Edit Syllabus' },
        ]}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Button variant="outline" size="sm" onClick={() => navigate('/exams')}>
              ← Back to List
            </Button>
            {canManageSyllabus && (
              <Button variant="primary" size="sm" onClick={handleSaveInspectorNode} disabled={actionLoading}>
                Save Syllabus
              </Button>
            )}
          </div>
        }
      />

      {/* Exam & Revision Toolbar Card */}
      {selectedExam && (
        <div className="syllabus-context-card">
          <div className="syllabus-context-flex">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#111827', margin: 0 }}>{selectedExam.titleEn}</h2>
                <Badge label={selectedExam.status} variant={selectedExam.status === 'PUBLISHED' ? 'success' : 'neutral'} />
              </div>
              <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', fontFamily: "'Noto Sans Kannada', sans-serif" }}>
                {selectedExam.titleKn}
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '220px' }}>
                <Combobox
                  options={cycleComboboxOptions}
                  value={examId}
                  onChange={(val) => {
                    if (val) navigate(`/exams/syllabus?examId=${val}`);
                  }}
                  placeholder="Switch Exam..."
                />
              </div>

              {syllabi.length > 0 && (
                <div style={{ width: '200px' }}>
                  <Combobox
                    options={syllabusComboboxOptions}
                    value={selectedSyllabusId}
                    onChange={(val) => handleSyllabusSelect(val)}
                    searchable={false}
                  />
                </div>
              )}

              {canManageSyllabus && (
                <Button variant="secondary" size="sm" onClick={handleCreateRevision} disabled={actionLoading}>
                  + Create New Revision
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Notifications */}
      {errorMessage && (
        <div style={{ padding: '12px 16px', backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: '10px', color: '#B91C1C', fontSize: '13px', fontWeight: 500, marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{errorMessage}</span>
          <button onClick={() => setErrorMessage(null)} style={{ background: 'none', border: 'none', color: '#B91C1C', cursor: 'pointer', fontWeight: 700 }}>✕</button>
        </div>
      )}
      {successMessage && (
        <div style={{ padding: '12px 16px', backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: '10px', color: '#047857', fontSize: '13px', fontWeight: 500, marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{successMessage}</span>
          <button onClick={() => setSuccessMessage(null)} style={{ background: 'none', border: 'none', color: '#047857', cursor: 'pointer', fontWeight: 700 }}>✕</button>
        </div>
      )}

      {/* Revision Metrics Header */}
      {currentSyllabus && (
        <div className="revision-header-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '16px', fontWeight: 700, color: '#111827' }}>
              Revision {currentSyllabus.revisionNumber}
            </span>
            <Badge label={currentSyllabus.status} variant={currentSyllabus.status === 'PUBLISHED' ? 'success' : 'warning'} />
            {currentSyllabus.isCurrent && <Badge label="CURRENT" variant="success" />}

            <div className="revision-metrics-group">
              <span className="metric-pill-neutral">Total Nodes: <strong>{syllabusMetrics.total}</strong></span>
              <span className="metric-pill-blue">Subjects: <strong>{syllabusMetrics.subjects}</strong></span>
              <span className="metric-pill-green">Bilingual Ready: <strong>{syllabusMetrics.bilingualReady}</strong></span>
            </div>
          </div>

          <div>
            {currentSyllabus.status === 'DRAFT' && canManageSyllabus && (
              <Button variant="primary" size="sm" onClick={() => handleWorkflowAction('submit')} disabled={actionLoading}>
                Submit for Review
              </Button>
            )}
            {currentSyllabus.status === 'APPROVED' && (
              <Button variant="primary" size="sm" onClick={() => handleWorkflowAction('publish')} disabled={actionLoading}>
                Publish Revision
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Target Image 2-Column Split Workspace */}
      {currentSyllabus && (
        <div className="syllabus-waterfall-split-grid">

          {/* LEFT COLUMN: Syllabus Structure (Waterfall) Panel */}
          <div className="waterfall-tree-panel">
            <div className="waterfall-panel-header">
              <div className="waterfall-panel-title">
                <span>Syllabus Structure (Waterfall)</span>
                <Info size={15} color="#64748B" />
              </div>
            </div>

            {/* Waterfall Tree Toolbar */}
            <div className="waterfall-tree-action-bar">
              <Button
                variant="outline"
                size="sm"
                onClick={() => resetInspectorForm(null)}
                leftIcon={<Plus size={14} color="#084B7A" />}
              >
                Root Node
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => resetInspectorForm(selectedNode?.id || null)}
                disabled={!selectedNode}
                leftIcon={<Plus size={14} color="#084B7A" />}
              >
                Child Node
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => selectedNode && handleDeleteNodeById(selectedNode)}
                disabled={!selectedNode}
                leftIcon={<Trash2 size={14} color="#DC2626" />}
              >
                Delete
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => selectedNode && handleMoveNodeById(selectedNode, 'up')}
                disabled={!selectedNode}
                leftIcon={<ArrowUp size={14} />}
              >
                Up
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => selectedNode && handleMoveNodeById(selectedNode, 'down')}
                disabled={!selectedNode}
                leftIcon={<ArrowDown size={14} />}
              >
                Down
              </Button>
            </div>

            {/* Tree Search & Filters */}
            <div className="waterfall-tree-search-bar">
              <div style={{ flex: 1 }}>
                <SearchInput
                  placeholder="Search syllabus tree..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div style={{ width: '130px' }}>
                <Select
                  value={nodeTypeFilter}
                  onChange={(e) => setNodeTypeFilter(e.target.value)}
                  options={[
                    { label: 'All Types', value: 'ALL' },
                    { label: 'Subject', value: 'SUBJECT' },
                    { label: 'Section', value: 'SECTION' },
                    { label: 'Unit', value: 'UNIT' },
                    { label: 'Topic', value: 'TOPIC' },
                    { label: 'Sub Topic', value: 'SUBTOPIC' },
                    { label: 'Micro Topic', value: 'KNOWLEDGE_AREA' },
                  ]}
                  style={{ height: '38px' }}
                />
              </div>
              <div style={{ width: '120px' }}>
                <Select
                  value={scopeFilter}
                  onChange={(e) => setScopeFilter(e.target.value)}
                  options={[
                    { label: 'All Scopes', value: 'ALL' },
                    { label: 'Global', value: 'GLOBAL' },
                    { label: 'Stage', value: 'STAGE' },
                    { label: 'Paper', value: 'PAPER' },
                  ]}
                  style={{ height: '38px' }}
                />
              </div>
              <div style={{ width: '130px' }}>
                <Select
                  value={readinessFilter}
                  onChange={(e) => setReadinessFilter(e.target.value)}
                  options={[
                    { label: 'All Readiness', value: 'ALL' },
                    { label: 'Bilingual Ready', value: 'BILINGUAL_READY' },
                    { label: 'Incomplete', value: 'INCOMPLETE' },
                  ]}
                  style={{ height: '38px' }}
                />
              </div>
            </div>

            {/* Waterfall Tree Nodes List Container */}
            <div className="waterfall-tree-container">
              {nodes.length === 0 ? (
                <div style={{ padding: '32px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                  No nodes present in this syllabus revision.
                  <button
                    onClick={() => resetInspectorForm(null)}
                    style={{ display: 'block', margin: '8px auto 0', fontSize: '12px', fontWeight: 700, color: '#084B7A', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    + Add First Root Node
                  </button>
                </div>
              ) : rootNodes.length === 0 ? (
                <div style={{ padding: '32px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                  No nodes match search filters.
                </div>
              ) : (
                rootNodes.map((rootNode) => renderWaterfallNodeItem(rootNode))
              )}
            </div>

            {/* Node Type Color Legend Bar */}
            <div className="waterfall-legend-bar">
              <span className="legend-dot-item">
                <span className="legend-dot" style={{ backgroundColor: '#2563EB' }}></span> Subject
              </span>
              <span className="legend-dot-item">
                <span className="legend-dot" style={{ backgroundColor: '#059669' }}></span> Section
              </span>
              <span className="legend-dot-item">
                <span className="legend-dot" style={{ backgroundColor: '#D97706' }}></span> Unit
              </span>
              <span className="legend-dot-item">
                <span className="legend-dot" style={{ backgroundColor: '#7C3AED' }}></span> Topic
              </span>
              <span className="legend-dot-item">
                <span className="legend-dot" style={{ backgroundColor: '#DB2777' }}></span> Sub Topic
              </span>
              <span className="legend-dot-item">
                <span className="legend-dot" style={{ backgroundColor: '#64748B' }}></span> Micro Topic
              </span>
            </div>

            {/* Tree Footer Stats & Toggle Button */}
            <div className="waterfall-tree-footer-stats">
              <div>
                Total Nodes: <strong>{nodes.length}</strong> | Max Level: <strong>{maxDepthLevel}</strong>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <Button variant="ghost" size="sm" onClick={handleExpandAll}>
                  Expand
                </Button>
                <Button variant="ghost" size="sm" onClick={handleCollapseAll}>
                  Collapse
                </Button>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Node Details Inspector & Form Panel (Essential Fields Only) */}
          <div className="node-details-inspector-panel">
            <div className="inspector-header">
              <div className="inspector-title-group">
                <h3 className="inspector-title">Node Details</h3>
                <Badge
                  label={`Level ${isCreatingNewNode ? (parentNodeForForm ? parentNodeForForm.depth + 2 : 1) : (selectedNode ? selectedNode.depth + 1 : 1)}`}
                  variant="info"
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Badge
                  label={formIsActive ? 'Active' : 'Inactive'}
                  variant={formIsActive ? 'success' : 'neutral'}
                />
                {isCreatingNewNode && (
                  <Button variant="ghost" size="sm" onClick={() => selectedNode && populateInspectorForm(selectedNode)}>
                    Cancel New
                  </Button>
                )}
              </div>
            </div>

            <form onSubmit={handleSaveInspectorNode} className="inspector-form-grid">
              {/* Parent Node & Display Order */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
                <FormField label="Parent Node">
                  <Input
                    value={parentNodeForForm ? `${nodeNumberMap.get(parentNodeForForm.id) || ''}. ${parentNodeForForm.nameEn}` : 'None (Top Level Root)'}
                    disabled
                    style={{ height: '38px', backgroundColor: '#F8FAFC' }}
                  />
                </FormField>

                <FormField label="Display Order">
                  <Input
                    type="number"
                    min={1}
                    value={formDisplayOrder}
                    onChange={(e) => setFormDisplayOrder(parseInt(e.target.value) || 1)}
                    style={{ height: '38px' }}
                  />
                </FormField>
              </div>

              {/* Node Type, Auto Code / Number & English Title */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr', gap: '12px' }}>
                <FormField label="Node Type *" required>
                  <Select
                    value={formNodeType}
                    onChange={(e) => setFormNodeType(e.target.value as ExamSyllabusNodeType)}
                    options={[
                      { label: 'Subject', value: 'SUBJECT' },
                      { label: 'Section', value: 'SECTION' },
                      { label: 'Unit', value: 'UNIT' },
                      { label: 'Topic', value: 'TOPIC' },
                      { label: 'Sub Topic', value: 'SUBTOPIC' },
                      { label: 'Micro Topic', value: 'KNOWLEDGE_AREA' },
                    ]}
                    style={{ height: '38px' }}
                  />
                </FormField>

                <FormField label="Auto Code 🔒">
                  <Input
                    value={formCode || 'AUTO_CODE'}
                    onChange={(e) => setFormCode(e.target.value.toUpperCase().replace(/\s+/g, '_'))}
                    placeholder="AUTO_CODE"
                    style={{ height: '38px', fontFamily: 'monospace', fontSize: '12px' }}
                  />
                </FormField>

                <FormField label="Custom Title (English) *" required>
                  <Input
                    value={formNameEn}
                    onChange={(e) => setFormNameEn(e.target.value)}
                    placeholder="e.g. Fundamental Rights"
                    required
                    style={{ height: '38px' }}
                  />
                </FormField>
              </div>

              {/* Title (Kannada) & Short Title (English) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <FormField label="Title (Kannada) *" required>
                  <Input
                    value={formNameKn}
                    onChange={(e) => setFormNameKn(e.target.value)}
                    placeholder="ಉದಾ. ಮೂಲಭೂತ ಹಕ್ಕುಗಳು"
                    required
                    style={{ height: '38px', fontFamily: "'Noto Sans Kannada', sans-serif" }}
                  />
                </FormField>

                <FormField label="Short Title (English)">
                  <Input
                    value={formShortNameEn}
                    onChange={(e) => setFormShortNameEn(e.target.value)}
                    placeholder="e.g. Fundamental Rights"
                    style={{ height: '38px' }}
                  />
                </FormField>
              </div>

              {/* Description (English) */}
              <FormField label="Description (English)">
                <Textarea
                  value={formDescriptionEn}
                  onChange={(e) => setFormDescriptionEn(e.target.value)}
                  rows={3}
                  placeholder="Fundamental Rights are the basic rights guaranteed by the Constitution to ensure individual liberty, equality and dignity."
                  style={{ minHeight: '70px', fontSize: '13px' }}
                />
              </FormField>

              {/* Description (Kannada) */}
              <FormField label="Description (Kannada)">
                <Textarea
                  value={formDescriptionKn}
                  onChange={(e) => setFormDescriptionKn(e.target.value)}
                  rows={3}
                  placeholder="ವ್ಯಕ್ತಿಗತ ಸ್ವಾತಂತ್ರ್ಯ, ಸಮಾನತೆ ಮತ್ತು ಗೌರವವನ್ನು ಖಾತ್ರಿಪಡಿಸಲು ಸಂವಿಧಾನವು ಪ್ರಜೆಗಳಿಗೆ ಒದಗಿಸಿರುವ ಮೂಲಭೂತ ಹಕ್ಕುಗಳು..."
                  style={{ minHeight: '70px', fontSize: '13px', fontFamily: "'Noto Sans Kannada', sans-serif" }}
                />
              </FormField>

              {/* Scope & Active Switch */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', alignItems: 'center' }}>
                <FormField label="Scope Type">
                  <Select
                    value={formScopeType}
                    onChange={(e) => setFormScopeType(e.target.value as ExamSyllabusScopeType)}
                    options={[
                      { label: 'Global (Entire Exam)', value: 'GLOBAL' },
                      { label: 'Stage Scope', value: 'STAGE' },
                      { label: 'Paper Scope', value: 'PAPER' },
                    ]}
                    style={{ height: '38px' }}
                  />
                </FormField>

                <div style={{ paddingTop: '16px' }}>
                  <Switch
                    checked={formIsActive}
                    onChange={(val) => setFormIsActive(val)}
                    label="Active Status"
                  />
                </div>
              </div>

              {/* Linked Resource Summary Cards */}
              <div style={{ marginTop: '4px' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '6px' }}>
                  Linked Resources & Content Metadata
                </div>
                <div className="linked-resources-grid">
                  <div className="resource-card-summary">
                    <span className="resource-card-label">Study Notes</span>
                    <span className="resource-card-value">📄 24 Linked</span>
                  </div>
                  <div className="resource-card-summary">
                    <span className="resource-card-label">MCQs</span>
                    <span className="resource-card-value">📊 156 Linked</span>
                  </div>
                  <div className="resource-card-summary">
                    <span className="resource-card-label">PYQs</span>
                    <span className="resource-card-value">📑 48 Linked</span>
                  </div>
                  <div className="resource-card-summary">
                    <span className="resource-card-label">Bilingual</span>
                    <span className="resource-card-value" style={{ color: '#047857' }}>✓ Ready</span>
                  </div>
                </div>
              </div>

              {/* Bottom Action Buttons */}
              <div className="inspector-footer-actions">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => resetInspectorForm(null)}
                >
                  ✕ Clear / New Root
                </Button>

                <div style={{ display: 'flex', gap: '8px' }}>
                  {selectedNode && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => resetInspectorForm(selectedNode.id)}
                    >
                      + Add Child Node
                    </Button>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    isLoading={actionLoading}
                    disabled={actionLoading}
                    leftIcon={<Save size={14} />}
                  >
                    {isCreatingNewNode ? '+ Create Node' : 'Save Node'}
                  </Button>
                </div>
              </div>
            </form>
          </div>

        </div>
      )}
    </div>
  );
};

export default ExamSyllabusPage;
