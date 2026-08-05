import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ExamSyllabus,
  ExamSyllabusNode,
  ExamStage,
  ExamPaper,
} from '@study-karnataka/shared-types';
import { examSyllabusApi, DetailedSyllabusResponse, CreateNodePayload } from '../../services/examSyllabusApi';
import { fetchPatternById, fetchPatterns } from '../../services/examPatternApi';
import { SyllabusNodeFormModal } from '../../components/exams/SyllabusNodeFormModal';

export const ExamSyllabusPage: React.FC = () => {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();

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

  useEffect(() => {
    if (examId) {
      loadSyllabusRevisions();
    }
  }, [examId]);

  useEffect(() => {
    if (examId && selectedSyllabusId) {
      loadSyllabusDetails(selectedSyllabusId);
    }
  }, [examId, selectedSyllabusId]);

  const loadSyllabusRevisions = async () => {
    if (!examId) return;
    try {
      setLoading(true);
      const list = await examSyllabusApi.getSyllabiByExam(examId);
      setSyllabi(list);

      if (list.length > 0) {
        const current = list.find((s) => s.isCurrent) || list[0];
        setSelectedSyllabusId(current.id);
      } else {
        setSelectedSyllabusId('');
        setCurrentSyllabus(null);
        setNodes([]);
      }
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Failed to load syllabus revisions');
    } finally {
      setLoading(false);
    }
  };

  const loadSyllabusDetails = async (syllabusId: string) => {
    if (!examId) return;
    try {
      const data = await examSyllabusApi.getSyllabusById(examId, syllabusId);
      setCurrentSyllabus(data);

      const nodeList = await examSyllabusApi.getNodes(syllabusId);
      setNodes(nodeList);

      // Load Pattern Stages and Papers for scope selects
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
      setErrorMessage(err.response?.data?.message || 'Failed to load syllabus details');
    }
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
        // Need current pattern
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
      setErrorMessage(err.response?.data?.message || 'Failed to create new syllabus revision');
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
      setErrorMessage(err.response?.data?.message || 'Failed to delete node');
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
      setErrorMessage(err.response?.data?.message || 'Failed to delete node subtree');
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
      setErrorMessage(err.response?.data?.message || 'Failed to move node');
    } finally {
      setActionLoading(false);
    }
  };

  // Active / Deactive Toggle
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
      setErrorMessage(err.response?.data?.message || 'Failed to toggle active state');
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

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-500 font-medium">
        Loading exam syllabus details...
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
          {syllabi.length > 0 && (
            <select
              value={selectedSyllabusId}
              onChange={(e) => setSelectedSyllabusId(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm font-semibold bg-white shadow-sm focus:ring-amber-500"
            >
              {syllabi.map((s) => (
                <option key={s.id} value={s.id}>
                  Rev {s.revisionNumber} - {s.status} {s.isCurrent ? '(CURRENT)' : ''} ({s.titleEn})
                </option>
              ))}
            </select>
          )}

          <button
            onClick={handleCreateRevision}
            disabled={actionLoading}
            className="px-4 py-2 text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-md shadow-sm disabled:opacity-50"
          >
            + Create New Revision
          </button>
        </div>
      </div>

      {/* Messages */}
      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm font-medium">
          {errorMessage}
        </div>
      )}
      {successMessage && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-md text-green-700 text-sm font-medium">
          {successMessage}
        </div>
      )}

      {/* Prominent Read-Only Lock Notice Banner */}
      {isReadOnly && (
        <div className="p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-md text-amber-900 shadow-sm flex items-start space-x-3">
          <span className="text-xl">🔒</span>
          <div>
            <h4 className="text-sm font-bold">Published Syllabus Revision — Locked & Read-Only</h4>
            <p className="text-xs mt-1">
              Published and archived syllabus revisions are immutable to guarantee student study material integrity. To make edits, click{' '}
              <button
                onClick={handleCreateRevision}
                className="font-bold underline text-amber-950 hover:text-amber-700"
              >
                "+ Create New Revision"
              </button>{' '}
              above to create the next draft revision.
            </p>
          </div>
        </div>
      )}

      {currentSyllabus && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <span className="text-xs text-gray-500 font-medium">Total Syllabus Nodes</span>
              <p className="text-2xl font-bold text-gray-900 mt-1">{currentSyllabus.totals?.totalNodes || 0}</p>
              <p className="text-xs text-gray-400 mt-1">
                Active: {currentSyllabus.totals?.activeNodes || 0} | Inactive: {currentSyllabus.totals?.inactiveNodes || 0}
              </p>
            </div>

            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <span className="text-xs text-gray-500 font-medium">Root Subjects / Units</span>
              <p className="text-2xl font-bold text-amber-600 mt-1">{currentSyllabus.totals?.rootNodesCount || 0}</p>
              <p className="text-xs text-gray-400 mt-1">Top-level tree roots</p>
            </div>

            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <span className="text-xs text-gray-500 font-medium">Max Tree Depth</span>
              <p className="text-2xl font-bold text-indigo-600 mt-1">{currentSyllabus.totals?.maxTreeDepth || 0} / 8</p>
              <p className="text-xs text-gray-400 mt-1">Hierarchy depth level</p>
            </div>

            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <span className="text-xs text-gray-500 font-medium">Publication Readiness</span>
              <p className="text-lg font-bold text-green-700 mt-1">
                {currentSyllabus.totals?.publicationReadiness || 'INCOMPLETE'}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Bilingual completeness status
              </p>
            </div>
          </div>

          {/* Bilingual Readiness Breakdown */}
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 mb-3">Bilingual Content Completion</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-3 bg-green-50 rounded border border-green-200">
                <span className="text-xs font-semibold text-green-800">Both Complete</span>
                <p className="text-xl font-bold text-green-900 mt-1">{currentSyllabus.totals?.bothCompleteCount || 0}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded border border-blue-200">
                <span className="text-xs font-semibold text-blue-800">English Only</span>
                <p className="text-xl font-bold text-blue-900 mt-1">{currentSyllabus.totals?.englishCompleteCount || 0}</p>
              </div>
              <div className="p-3 bg-purple-50 rounded border border-purple-200">
                <span className="text-xs font-semibold text-purple-800">Kannada Only</span>
                <p className="text-xl font-bold text-purple-900 mt-1">{currentSyllabus.totals?.kannadaCompleteCount || 0}</p>
              </div>
              <div className="p-3 bg-red-50 rounded border border-red-200">
                <span className="text-xs font-semibold text-red-800">Incomplete</span>
                <p className="text-xl font-bold text-red-900 mt-1">{currentSyllabus.totals?.incompleteCount || 0}</p>
              </div>
            </div>
          </div>

          {/* Workflow Action Bar */}
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Status:</span>
              <span
                className={`px-3 py-1 text-xs font-bold rounded-full ${
                  currentSyllabus.status === 'PUBLISHED'
                    ? 'bg-green-100 text-green-800'
                    : currentSyllabus.status === 'APPROVED'
                    ? 'bg-blue-100 text-blue-800'
                    : currentSyllabus.status === 'REVIEW_PENDING'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                {currentSyllabus.status} {currentSyllabus.isCurrent ? '(CURRENT)' : ''}
              </span>
            </div>

            <div className="flex items-center space-x-3">
              {(currentSyllabus.status === 'DRAFT' || currentSyllabus.status === 'CHANGES_REQUESTED') && (
                <button
                  onClick={() => handleWorkflowAction('submit')}
                  disabled={actionLoading}
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded shadow-sm disabled:opacity-50"
                >
                  Submit for Review
                </button>
              )}

              {currentSyllabus.status === 'REVIEW_PENDING' && (
                <>
                  <button
                    onClick={() => handleWorkflowAction('request-changes')}
                    disabled={actionLoading}
                    className="px-4 py-2 text-xs font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded border border-amber-300 disabled:opacity-50"
                  >
                    Request Changes
                  </button>
                  <button
                    onClick={() => handleWorkflowAction('approve')}
                    disabled={actionLoading}
                    className="px-4 py-2 text-xs font-bold text-white bg-green-600 hover:bg-green-700 rounded shadow-sm disabled:opacity-50"
                  >
                    Approve Revision
                  </button>
                </>
              )}

              {currentSyllabus.status === 'APPROVED' && (
                <button
                  onClick={() => handleWorkflowAction('publish')}
                  disabled={actionLoading}
                  className="px-4 py-2 text-xs font-bold text-white bg-green-700 hover:bg-green-800 rounded shadow-sm disabled:opacity-50"
                >
                  Publish Syllabus
                </button>
              )}
            </div>
          </div>

          {/* Tree Builder Section */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-3 w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Filter nodes by code or name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm w-full sm:w-64 focus:ring-amber-500"
                />
                <button
                  onClick={() => setCollapsedNodeIds(new Set())}
                  className="px-3 py-2 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded whitespace-nowrap"
                >
                  Expand All
                </button>
              </div>

              {!isReadOnly && (
                <button
                  onClick={() => {
                    setEditingNode(null);
                    setParentNodeId(null);
                    setIsNodeModalOpen(true);
                  }}
                  className="px-4 py-2 text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-md shadow-sm"
                >
                  + Add Root Subject Node
                </button>
              )}
            </div>

            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 min-h-[300px]">
              {rootNodes.length === 0 ? (
                <div className="text-center py-12 text-gray-500 text-sm">
                  No syllabus nodes found in this revision. Click "+ Add Root Subject Node" to begin.
                </div>
              ) : (
                rootNodes.map((node) => renderNodeItem(node))
              )}
            </div>
          </div>
        </>
      )}

      {/* Node Form Modal */}
      <SyllabusNodeFormModal
        isOpen={isNodeModalOpen}
        onClose={() => setIsNodeModalOpen(false)}
        onSubmit={handleSaveNode}
        initialData={editingNode}
        parentId={parentNodeId}
        stages={stages}
        papers={papers}
      />

      {/* Delete Subtree Confirmation Modal */}
      {deleteSubtreeNode && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-red-600 mb-2">Delete Subtree Confirmation</h3>
            <p className="text-sm text-gray-700 mb-4">
              You are about to delete node <span className="font-mono font-bold">{deleteSubtreeNode.code}</span> and{' '}
              <strong className="text-red-700">ALL of its child nodes recursively</strong>. This action cannot be undone.
            </p>

            <label className="flex items-center space-x-2 mb-6 cursor-pointer">
              <input
                type="checkbox"
                checked={confirmSubtreeCheck}
                onChange={(e) => setConfirmSubtreeCheck(e.target.checked)}
                className="w-4 h-4 text-red-600 rounded border-gray-300 focus:ring-red-500"
              />
              <span className="text-xs font-semibold text-gray-900">
                I explicitly confirm deleting this entire node subtree
              </span>
            </label>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setDeleteSubtreeNode(null);
                  setConfirmSubtreeCheck(false);
                }}
                className="px-4 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDeleteSubtree}
                disabled={!confirmSubtreeCheck || actionLoading}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded disabled:opacity-50"
              >
                {actionLoading ? 'Deleting...' : 'Delete Subtree'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Move Node Modal */}
      {moveTargetNode && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Move Node to New Parent</h3>
            <p className="text-xs text-gray-600 mb-4">
              Move node <span className="font-mono font-bold text-gray-900">{moveTargetNode.code}</span> under a different parent node.
            </p>

            <label className="block text-xs font-semibold text-gray-700 mb-1">Select Target Parent Node</label>
            <select
              value={selectedParentIdForMove}
              onChange={(e) => setSelectedParentIdForMove(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm mb-6 focus:ring-amber-500"
            >
              <option value="">-- Root Level (No Parent) --</option>
              {nodes
                .filter((n) => n.id !== moveTargetNode.id)
                .map((n) => (
                  <option key={n.id} value={n.id}>
                    {'— '.repeat(n.depth - 1)} {n.nameEn} ({n.code})
                  </option>
                ))}
            </select>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setMoveTargetNode(null)}
                className="px-4 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmMoveNode}
                disabled={actionLoading}
                className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded disabled:opacity-50"
              >
                {actionLoading ? 'Moving...' : 'Confirm Move'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
