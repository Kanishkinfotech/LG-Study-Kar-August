import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
import { Button, Card, EmptyState, Badge } from '@study-karnataka/ui';

export const ExamSyllabusPage: React.FC = () => {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();

  // All Exam Cycles for selector
  const [allCycles, setAllCycles] = useState<ExamCycle[]>([]);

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

  // Permission Check
  const adminUserRaw = localStorage.getItem('admin_user');
  const adminUser = adminUserRaw ? JSON.parse(adminUserRaw) : null;
  const userPermissions: string[] = adminUser?.permissions || [];
  const userRoles: string[] = adminUser?.roles || [];
  const canManageSyllabus =
    userRoles.includes('Super Admin') ||
    userPermissions.includes('exams.syllabus.manage') ||
    userPermissions.includes('exams.create');

  // Load Exam Cycles list
  const loadExamCycles = useCallback(async () => {
    try {
      const cycles = await fetchExams();
      setAllCycles(cycles || []);
    } catch (err) {
      console.error('Failed to load exam cycles list:', err);
    }
  }, []);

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
    loadExamCycles();
  }, [loadExamCycles]);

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
  const filteredNodes = nodes.filter(
    (n) =>
      n.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.nameKn.includes(searchQuery)
  );

  const toggleCollapse = (id: string) => {
    setCollapsedNodeIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const renderNodeItem = (node: ExamSyllabusNode) => {
    const children = nodes.filter((n) => n.parentId === node.id);
    const hasChildren = children.length > 0;
    const isCollapsed = collapsedNodeIds.has(node.id);

    return (
      <div key={node.id} className="mb-2">
        <div
          className={`flex items-center justify-between p-3 rounded-lg border ${
            !node.isActive ? 'bg-gray-100 border-gray-300 opacity-60' : 'bg-white border-gray-200 shadow-sm hover:border-amber-400'
          }`}
          style={{ marginLeft: `${(node.depth - 1) * 24}px` }}
        >
          <div className="flex items-center space-x-3 flex-1 overflow-hidden">
            {hasChildren ? (
              <button
                onClick={() => toggleCollapse(node.id)}
                className="text-gray-500 hover:text-gray-700 focus:outline-none font-bold text-sm w-5"
              >
                {isCollapsed ? '►' : '▼'}
              </button>
            ) : (
              <span className="w-5 text-gray-300 text-center text-xs">•</span>
            )}

            <span className="px-2 py-0.5 text-xs font-mono font-semibold bg-gray-100 text-gray-800 rounded border border-gray-300">
              {node.code}
            </span>

            <span className="px-2 py-0.5 text-xs font-semibold bg-amber-100 text-amber-800 rounded">
              {node.nodeType}
            </span>

            {node.scopeType === 'STAGE' && (
              <span className="px-2 py-0.5 text-xs font-semibold bg-blue-100 text-blue-800 rounded">
                STAGE
              </span>
            )}
            {node.scopeType === 'PAPER' && (
              <span className="px-2 py-0.5 text-xs font-semibold bg-purple-100 text-purple-800 rounded">
                PAPER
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
                  className="px-2 py-1 text-xs font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 rounded border border-amber-200"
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
                  className="px-2 py-1 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    setMoveTargetNode(node);
                    setSelectedParentIdForMove(node.parentId || '');
                  }}
                  className="px-2 py-1 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded"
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
                  className={`px-2 py-1 text-xs font-medium rounded ${
                    node.isActive ? 'text-green-700 bg-green-50' : 'text-gray-500 bg-gray-100'
                  }`}
                >
                  {node.isActive ? 'Active' : 'Inactive'}
                </button>
              </>
            )}
          </div>
        </div>

        {!isCollapsed && hasChildren && (
          <div className="mt-1">{children.map((child) => renderNodeItem(child))}</div>
        )}
      </div>
    );
  };

  // 1. NO EXAM CYCLE SELECTED (Route /exams/syllabus)
  if (!examId) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Exam Syllabus Tree & Bilingual Management</h1>
            <p className="text-xs text-gray-500">
              Manage hierarchical syllabus trees, subjects, units, topics, and bilingual readiness
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) navigate(`/exams/${e.target.value}/syllabus`);
              }}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm font-semibold bg-white shadow-sm focus:ring-amber-500"
            >
              <option value="">-- Select Exam Cycle --</option>
              {allCycles.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.titleEn} ({c.cycleYear})
                </option>
              ))}
            </select>
          </div>
        </div>

        <Card style={{ padding: '40px', textAlign: 'center' }}>
          <EmptyState
            title="No Exam Cycle Selected"
            description="Please select an Exam Cycle from the dropdown above or navigate from an Exam details page to view or manage its Syllabus structure."
          />
        </Card>
      </div>
    );
  }

  // 2. LOADING STATE
  if (loading) {
    return (
      <div className="p-8 text-center text-gray-500 font-medium space-y-2">
        <div className="animate-spin inline-block w-6 h-6 border-2 border-amber-600 border-t-transparent rounded-full mb-2"></div>
        <div>Loading exam syllabus details...</div>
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
            className="text-xs font-semibold text-amber-600 hover:text-amber-700 mb-1 inline-block"
          >
            &larr; Back to Exams List
          </button>
          <select
            value={examId || ''}
            onChange={(e) => {
              if (e.target.value) navigate(`/exams/${e.target.value}/syllabus`);
            }}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm font-semibold bg-white shadow-sm"
          >
            <option value="">-- Switch Exam Cycle --</option>
            {allCycles.map((c) => (
              <option key={c.id} value={c.id}>
                {c.titleEn} ({c.cycleYear})
              </option>
            ))}
          </select>
        </div>

        <Card style={{ padding: '32px', textAlign: 'center' }}>
          <div className="text-red-600 font-semibold text-lg mb-2">Failed to Load Exam Syllabus</div>
          <div className="text-gray-600 text-sm mb-6">{errorMessage}</div>
          <Button variant="primary" onClick={loadSyllabusRevisions}>
            Retry Request
          </Button>
        </Card>
      </div>
    );
  }

  // 4. NO SYLLABUS FOUND STATE
  if (!loading && syllabi.length === 0) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-4">
          <div>
            <button
              onClick={() => navigate(`/exams/${examId}`)}
              className="text-xs font-semibold text-amber-600 hover:text-amber-700 mb-1 inline-block"
            >
              &larr; Back to Exam Details
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Exam Syllabus Tree</h1>
          </div>

          <div className="flex items-center space-x-3">
            <select
              value={examId || ''}
              onChange={(e) => {
                if (e.target.value) navigate(`/exams/${e.target.value}/syllabus`);
              }}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm font-semibold bg-white shadow-sm"
            >
              <option value="">-- Switch Exam Cycle --</option>
              {allCycles.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.titleEn} ({c.cycleYear})
                </option>
              ))}
            </select>
          </div>
        </div>

        <Card style={{ padding: '40px', textAlign: 'center' }}>
          <EmptyState
            title="No Syllabus Found"
            description="No Syllabus structure or revision has been created for this Exam Cycle yet."
            actionLabel={canManageSyllabus ? "+ Create Initial Syllabus" : undefined}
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
            className="text-xs font-semibold text-amber-600 hover:text-amber-700 mb-1 inline-block"
          >
            &larr; Back to Exam Details
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Exam Syllabus Tree & Bilingual Management</h1>
          <p className="text-xs text-gray-500">
            Manage hierarchical syllabus trees, subjects, units, topics, and bilingual readiness
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={examId || ''}
            onChange={(e) => {
              if (e.target.value) navigate(`/exams/${e.target.value}/syllabus`);
            }}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm font-semibold bg-white shadow-sm"
          >
            {allCycles.map((c) => (
              <option key={c.id} value={c.id}>
                {c.titleEn} ({c.cycleYear})
              </option>
            ))}
          </select>

          {syllabi.length > 0 && (
            <select
              value={selectedSyllabusId}
              onChange={(e) => handleSyllabusSelect(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm font-semibold bg-white shadow-sm focus:ring-amber-500"
            >
              {syllabi.map((s) => (
                <option key={s.id} value={s.id}>
                  Rev {s.revisionNumber} - {s.status} {s.isCurrent ? '(CURRENT)' : ''} ({s.titleEn})
                </option>
              ))}
            </select>
          )}

          {canManageSyllabus && (
            <button
              onClick={handleCreateRevision}
              disabled={actionLoading}
              className="px-4 py-2 text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-md shadow-sm disabled:opacity-50"
            >
              + Create New Revision
            </button>
          )}
        </div>
      </div>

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
            {currentSyllabus.status === 'REVIEW_PENDING' && (userRoles.includes('Super Admin') || userPermissions.includes('exams.syllabus.manage')) && (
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
            {currentSyllabus.status === 'APPROVED' && userRoles.includes('Super Admin') && (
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
        <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-3 border-b border-gray-100">
            <input
              type="text"
              placeholder="Search syllabus nodes by code, English or Kannada name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-96 px-3 py-1.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
            />

            {!isReadOnly && canManageSyllabus && (
              <button
                onClick={() => {
                  setEditingNode(null);
                  setParentNodeId(null);
                  setIsNodeModalOpen(true);
                }}
                className="px-3 py-1.5 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded shadow-sm"
              >
                + Add Root Subject Node
              </button>
            )}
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
            <select
              value={selectedParentIdForMove}
              onChange={(e) => setSelectedParentIdForMove(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded text-sm bg-white"
            >
              <option value="">-- Set as Root Node (No Parent) --</option>
              {nodes
                .filter((n) => n.id !== moveTargetNode.id)
                .map((n) => (
                  <option key={n.id} value={n.id}>
                    [{n.code}] {n.nameEn} (Depth {n.depth})
                  </option>
                ))}
            </select>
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
