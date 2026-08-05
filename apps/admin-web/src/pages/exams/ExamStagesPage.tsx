import React, { useState, useEffect } from 'react';
import { fetchExams } from '../../services/examApi';
import { fetchPatterns, reorderStages, deleteDraftStage, createStage, updateStage } from '../../services/examPatternApi';
import { ExamCycle, ExamPattern, ExamStage } from '@study-karnataka/shared-types';
import { StageFormModal } from './components/StageFormModal';

export const ExamStagesPage: React.FC = () => {
  const [exams, setExams] = useState<ExamCycle[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string>('');
  const [patterns, setPatterns] = useState<ExamPattern[]>([]);
  const [selectedPatternId, setSelectedPatternId] = useState<string>('');
  const [selectedPattern, setSelectedPattern] = useState<ExamPattern | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingStage, setEditingStage] = useState<ExamStage | null>(null);

  useEffect(() => {
    loadExams();
  }, []);

  const loadExams = async () => {
    try {
      setLoading(true);
      const data = await fetchExams();
      setExams(data);
      if (data.length > 0) {
        setSelectedExamId(data[0].id);
        loadPatterns(data[0].id);
      } else {
        setLoading(false);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load exams');
      setLoading(false);
    }
  };

  const loadPatterns = async (examId: string) => {
    try {
      setLoading(true);
      const data = await fetchPatterns(examId);
      setPatterns(data);
      if (data.length > 0) {
        const currentOrLatest = data.find((p) => p.isCurrent) || data[0];
        setSelectedPatternId(currentOrLatest.id);
        setSelectedPattern(currentOrLatest);
      } else {
        setSelectedPatternId('');
        setSelectedPattern(null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load patterns');
    } finally {
      setLoading(false);
    }
  };

  const handleExamChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const examId = e.target.value;
    setSelectedExamId(examId);
    loadPatterns(examId);
  };

  const handlePatternChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const pId = e.target.value;
    setSelectedPatternId(pId);
    const found = patterns.find((p) => p.id === pId) || null;
    setSelectedPattern(found);
  };

  const handleMoveStage = async (index: number, direction: 'UP' | 'DOWN') => {
    if (!selectedPattern || !selectedPattern.stages) return;
    const stages = [...selectedPattern.stages];
    const targetIndex = direction === 'UP' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= stages.length) return;

    const temp = stages[index];
    stages[index] = stages[targetIndex];
    stages[targetIndex] = temp;

    const orderedIds = stages.map((s) => s.id);
    try {
      await reorderStages(selectedExamId, selectedPattern.id, orderedIds);
      loadPatterns(selectedExamId);
    } catch (err: any) {
      alert(err.message || 'Failed to reorder stages');
    }
  };

  const handleDeleteStage = async (stageId: string) => {
    if (!selectedPattern) return;
    if (!confirm('Are you sure you want to delete this draft stage?')) return;
    try {
      await deleteDraftStage(selectedExamId, selectedPattern.id, stageId);
      loadPatterns(selectedExamId);
    } catch (err: any) {
      alert(err.message || 'Failed to delete stage');
    }
  };

  const handleSaveStage = async (payload: any) => {
    if (!selectedPattern) return;
    if (editingStage) {
      await updateStage(selectedExamId, selectedPattern.id, editingStage.id, payload);
    } else {
      await createStage(selectedExamId, selectedPattern.id, payload);
    }
    loadPatterns(selectedExamId);
  };

  const stages = selectedPattern?.stages || [];
  const isPublished = selectedPattern?.status === 'PUBLISHED';

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Exam Stages</h1>
          <p className="text-sm text-gray-600">Configure academic stages (Prelims, Mains, Interview) for exam patterns</p>
        </div>

        {selectedPattern && !isPublished && (
          <button
            onClick={() => {
              setEditingStage(null);
              setIsModalOpen(true);
            }}
            className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm flex items-center gap-2 self-start md:self-auto"
          >
            <span>+ Add Stage</span>
          </button>
        )}
      </div>

      {/* Selectors */}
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
                Revision {p.revisionNumber} ({p.status}) {p.isCurrent ? '★ Current' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500">Loading Exam Stages...</div>
      ) : error ? (
        <div className="p-4 bg-red-50 text-red-700 rounded-lg">{error}</div>
      ) : !selectedPattern ? (
        <div className="bg-white p-12 rounded-xl text-center shadow-sm border border-gray-100">
          <div className="text-4xl mb-3">📝</div>
          <h3 className="text-lg font-bold text-gray-800 mb-1">No Exam Pattern Found</h3>
          <p className="text-sm text-gray-500 mb-4">Create an initial Exam Pattern revision to start configuring Stages.</p>
          <a
            href={selectedExamId ? `/exams/${selectedExamId}/pattern` : '/exams/pattern'}
            className="inline-block px-4 py-2 bg-red-600 text-white font-semibold text-sm rounded-lg hover:bg-red-700"
          >
            Create Exam Pattern
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-white rounded-xl shadow-sm border border-amber-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-amber-50/50">
              <div>
                <span className="text-xs font-bold uppercase text-red-700 tracking-wider">Pattern Revision {selectedPattern.revisionNumber}</span>
                <h3 className="text-base font-bold text-gray-900">{selectedPattern.titleEn}</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                  selectedPattern.status === 'PUBLISHED' ? 'bg-green-100 text-green-800' :
                  selectedPattern.status === 'APPROVED' ? 'bg-blue-100 text-blue-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {selectedPattern.status}
                </span>
                {selectedPattern.isCurrent && (
                  <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                    Current Active
                  </span>
                )}
              </div>
            </div>

            {stages.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                No stages added yet to Revision {selectedPattern.revisionNumber}.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-600 font-semibold border-b border-gray-200">
                      <th className="py-3 px-4 w-16">Order</th>
                      <th className="py-3 px-4">Code</th>
                      <th className="py-3 px-4">English Name</th>
                      <th className="py-3 px-4">Kannada Name</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4 text-center">Papers</th>
                      <th className="py-3 px-4 text-center">Merit</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {stages.map((stage, idx) => (
                      <tr key={stage.id} className="hover:bg-gray-50/80">
                        <td className="py-3 px-4 font-bold text-gray-500">{stage.displayOrder}</td>
                        <td className="py-3 px-4 font-mono font-semibold text-gray-900">{stage.code}</td>
                        <td className="py-3 px-4 font-medium text-gray-900">{stage.nameEn}</td>
                        <td className="py-3 px-4 text-gray-800">{stage.nameKn}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 text-xs font-semibold bg-gray-100 text-gray-700 rounded">
                            {stage.stageType}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center font-semibold text-gray-700">
                          {stage.papers?.length || 0}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {stage.contributesToFinalMerit ? (
                            <span className="text-green-600 font-bold">Yes</span>
                          ) : (
                            <span className="text-gray-400">Qualifying only</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          {!isPublished && (
                            <>
                              <button
                                disabled={idx === 0}
                                onClick={() => handleMoveStage(idx, 'UP')}
                                className="p-1 text-gray-500 hover:text-gray-900 disabled:opacity-30"
                                title="Move Up"
                              >
                                ▲
                              </button>
                              <button
                                disabled={idx === stages.length - 1}
                                onClick={() => handleMoveStage(idx, 'DOWN')}
                                className="p-1 text-gray-500 hover:text-gray-900 disabled:opacity-30"
                                title="Move Down"
                              >
                                ▼
                              </button>
                              <button
                                onClick={() => {
                                  setEditingStage(stage);
                                  setIsModalOpen(true);
                                }}
                                className="px-2 py-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteStage(stage.id)}
                                className="px-2 py-1 text-xs font-semibold text-red-600 hover:text-red-800"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Stage Form Modal */}
      <StageFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveStage}
        stage={editingStage}
        nextOrder={stages.length + 1}
      />
    </div>
  );
};
