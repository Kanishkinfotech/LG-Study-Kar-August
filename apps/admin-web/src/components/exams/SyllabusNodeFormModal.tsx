import React, { useState, useEffect } from 'react';
import {
  ExamSyllabusNode,
  ExamSyllabusNodeType,
  ExamSyllabusScopeType,
  ExamStage,
  ExamPaper,
} from '@study-karnataka/shared-types';
import { CreateNodePayload } from '../../services/examSyllabusApi';

interface SyllabusNodeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateNodePayload) => Promise<void>;
  initialData?: ExamSyllabusNode | null;
  parentId?: string | null;
  stages?: ExamStage[];
  papers?: ExamPaper[];
  isSubmitting?: boolean;
}

export const SyllabusNodeFormModal: React.FC<SyllabusNodeFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  parentId,
  stages = [],
  papers = [],
  isSubmitting = false,
}) => {
  const [code, setCode] = useState('');
  const [nodeType, setNodeType] = useState<ExamSyllabusNodeType>('SUBJECT');
  const [scopeType, setScopeType] = useState<ExamSyllabusScopeType>('GLOBAL');
  const [examStageId, setExamStageId] = useState<string>('');
  const [examPaperId, setExamPaperId] = useState<string>('');
  const [nameEn, setNameEn] = useState('');
  const [nameKn, setNameKn] = useState('');
  const [shortNameEn, setShortNameEn] = useState('');
  const [shortNameKn, setShortNameKn] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionKn, setDescriptionKn] = useState('');
  const [officialTextEn, setOfficialTextEn] = useState('');
  const [officialTextKn, setOfficialTextKn] = useState('');
  const [sourceReference, setSourceReference] = useState('');
  const [displayOrder, setDisplayOrder] = useState<number>(1);
  const [isActive, setIsActive] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setCode(initialData.code);
      setNodeType(initialData.nodeType);
      setScopeType(initialData.scopeType || 'GLOBAL');
      setExamStageId(initialData.examStageId || '');
      setExamPaperId(initialData.examPaperId || '');
      setNameEn(initialData.nameEn);
      setNameKn(initialData.nameKn);
      setShortNameEn(initialData.shortNameEn || '');
      setShortNameKn(initialData.shortNameKn || '');
      setDescriptionEn(initialData.descriptionEn || '');
      setDescriptionKn(initialData.descriptionKn || '');
      setOfficialTextEn(initialData.officialTextEn || '');
      setOfficialTextKn(initialData.officialTextKn || '');
      setSourceReference(initialData.sourceReference || '');
      setDisplayOrder(initialData.displayOrder || 1);
      setIsActive(initialData.isActive);
    } else {
      setCode('');
      setNodeType(parentId ? 'UNIT' : 'SUBJECT');
      setScopeType('GLOBAL');
      setExamStageId('');
      setExamPaperId('');
      setNameEn('');
      setNameKn('');
      setShortNameEn('');
      setShortNameKn('');
      setDescriptionEn('');
      setDescriptionKn('');
      setOfficialTextEn('');
      setOfficialTextKn('');
      setSourceReference('');
      setDisplayOrder(1);
      setIsActive(true);
    }
    setErrorMessage(null);
  }, [initialData, parentId, isOpen]);

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Automatically sanitize code input by replacing spaces with underscores
    const sanitized = e.target.value.toUpperCase().replace(/\s+/g, '_');
    setCode(sanitized);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!code.trim()) {
      setErrorMessage('Node Code is required.');
      return;
    }
    if (!nameEn.trim()) {
      setErrorMessage('English Node Name is required.');
      return;
    }
    if (!nameKn.trim()) {
      setErrorMessage('Kannada Node Name is required.');
      return;
    }

    try {
      const payload: CreateNodePayload = {
        parentId: initialData ? initialData.parentId : parentId || null,
        code: code.trim().toUpperCase().replace(/\s+/g, '_'),
        nodeType,
        scopeType,
        examStageId: scopeType === 'STAGE' ? examStageId || null : null,
        examPaperId: scopeType === 'PAPER' ? examPaperId || null : null,
        nameEn: nameEn.trim(),
        nameKn: nameKn.trim(),
        shortNameEn: shortNameEn.trim() || undefined,
        shortNameKn: shortNameKn.trim() || undefined,
        descriptionEn: descriptionEn.trim() || undefined,
        descriptionKn: descriptionKn.trim() || undefined,
        officialTextEn: officialTextEn.trim() || undefined,
        officialTextKn: officialTextKn.trim() || undefined,
        sourceReference: sourceReference.trim() || undefined,
        displayOrder,
        isActive,
      };

      await onSubmit(payload);
      onClose();
    } catch (err: any) {
      let msg = err.response?.data?.message || err.message || 'Failed to save node';
      if (typeof msg === 'object') {
        msg = JSON.stringify(msg);
      }
      setErrorMessage(msg);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center pb-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">
            {initialData ? 'Edit Syllabus Node' : parentId ? 'Add Child Syllabus Node' : 'Add Root Subject Node'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 font-bold text-xl"
          >
            &times;
          </button>
        </div>

        {errorMessage && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Node Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={code}
                onChange={handleCodeChange}
                placeholder="e.g. HIST_KAR_MODERN"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono text-sm"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Spaces automatically convert to underscores (_)</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Node Type <span className="text-red-500">*</span>
              </label>
              <select
                value={nodeType}
                onChange={(e) => setNodeType(e.target.value as ExamSyllabusNodeType)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
              >
                <option value="SUBJECT">SUBJECT</option>
                <option value="SECTION">SECTION</option>
                <option value="UNIT">UNIT</option>
                <option value="TOPIC">TOPIC</option>
                <option value="SUBTOPIC">SUBTOPIC</option>
                <option value="KNOWLEDGE_AREA">KNOWLEDGE_AREA</option>
                <option value="THEME">THEME</option>
                <option value="OTHER">OTHER</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Scope Type <span className="text-red-500">*</span>
              </label>
              <select
                value={scopeType}
                onChange={(e) => setScopeType(e.target.value as ExamSyllabusScopeType)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
              >
                <option value="GLOBAL">GLOBAL (Entire Exam)</option>
                <option value="STAGE">STAGE (Specific Stage)</option>
                <option value="PAPER">PAPER (Specific Paper)</option>
              </select>
            </div>

            {scopeType === 'STAGE' && (
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Target Exam Stage <span className="text-red-500">*</span>
                </label>
                <select
                  value={examStageId}
                  onChange={(e) => setExamStageId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
                  required
                >
                  <option value="">-- Select Stage --</option>
                  {stages.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.nameEn} ({st.code})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {scopeType === 'PAPER' && (
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Target Exam Paper <span className="text-red-500">*</span>
                </label>
                <select
                  value={examPaperId}
                  onChange={(e) => setExamPaperId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
                  required
                >
                  <option value="">-- Select Paper --</option>
                  {papers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nameEn} ({p.code})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="border-t border-gray-200 pt-4">
            <h3 className="text-sm font-bold text-gray-900 mb-2">Bilingual Names & Titles</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  English Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  placeholder="e.g. Modern History of Karnataka"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Kannada Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={nameKn}
                  onChange={(e) => setNameKn(e.target.value)}
                  placeholder="ಉದಾ. ಕರ್ನಾಟಕದ ಆಧುನಿಕ ಇತಿಹಾಸ"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  English Short Name (Optional)
                </label>
                <input
                  type="text"
                  value={shortNameEn}
                  onChange={(e) => setShortNameEn(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Kannada Short Name (Optional)
                </label>
                <input
                  type="text"
                  value={shortNameKn}
                  onChange={(e) => setShortNameKn(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <h3 className="text-sm font-bold text-gray-900 mb-2">Descriptions & Official Text</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">English Description</label>
                <textarea
                  rows={2}
                  value={descriptionEn}
                  onChange={(e) => setDescriptionEn(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Kannada Description</label>
                <textarea
                  rows={2}
                  value={descriptionKn}
                  onChange={(e) => setDescriptionKn(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">English Official Text</label>
                <textarea
                  rows={2}
                  value={officialTextEn}
                  onChange={(e) => setOfficialTextEn(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Kannada Official Text</label>
                <textarea
                  rows={2}
                  value={officialTextKn}
                  onChange={(e) => setOfficialTextKn(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-gray-200 pt-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Source Reference</label>
              <input
                type="text"
                value={sourceReference}
                onChange={(e) => setSourceReference(e.target.value)}
                placeholder="e.g. KPSC 2026 Notification Section 4.2"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Display Order</label>
              <input
                type="number"
                min={1}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(parseInt(e.target.value) || 1)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
              />
            </div>

            <div className="flex items-center pt-5">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 text-amber-600 rounded border-gray-300 focus:ring-amber-500"
                />
                <span className="text-sm font-semibold text-gray-700">Active Status</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-amber-600 border border-transparent rounded-md hover:bg-amber-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : initialData ? 'Update Node' : 'Create Node'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
