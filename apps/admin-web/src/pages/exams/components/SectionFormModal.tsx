import React, { useState } from 'react';
import { ExamPaperSection } from '@study-karnataka/shared-types';

interface SectionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: any) => Promise<void>;
  section?: ExamPaperSection | null;
  nextOrder: number;
}

export const SectionFormModal: React.FC<SectionFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  section,
  nextOrder,
}) => {
  if (!isOpen) return null;

  const [formData, setFormData] = useState({
    code: section?.code || '',
    questionFormat: section?.questionFormat || 'MCQ_SINGLE_CORRECT',
    nameEn: section?.nameEn || '',
    nameKn: section?.nameKn || '',
    descriptionEn: section?.descriptionEn || '',
    descriptionKn: section?.descriptionKn || '',
    instructionsEn: section?.instructionsEn || '',
    instructionsKn: section?.instructionsKn || '',
    displayOrder: section?.displayOrder || nextOrder,
    totalQuestions: section?.totalQuestions !== undefined && section?.totalQuestions !== null ? String(section.totalQuestions) : '50',
    questionsToAnswer: section?.questionsToAnswer !== undefined && section?.questionsToAnswer !== null ? String(section.questionsToAnswer) : '50',
    marksPerQuestion: section?.marksPerQuestion !== undefined && section?.marksPerQuestion !== null ? String(section.marksPerQuestion) : '2',
    durationMinutes: section?.durationMinutes !== undefined && section?.durationMinutes !== null ? String(section.durationMinutes) : '',
    negativeMarkingType: section?.negativeMarkingType || '',
    negativeMarkingValue: section?.negativeMarkingValue !== undefined && section?.negativeMarkingValue !== null ? String(section.negativeMarkingValue) : '',
    negativeFractionNumerator: section?.negativeFractionNumerator !== undefined && section?.negativeFractionNumerator !== null ? String(section.negativeFractionNumerator) : '',
    negativeFractionDenominator: section?.negativeFractionDenominator !== undefined && section?.negativeFractionDenominator !== null ? String(section.negativeFractionDenominator) : '',
    isQualifying: section?.isQualifying || false,
    contributesToPaperMerit: section?.contributesToPaperMerit !== undefined ? section.contributesToPaperMerit : true,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculatedMarks = (Number(formData.questionsToAnswer) || 0) * (Number(formData.marksPerQuestion) || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      await onSave({
        ...formData,
        displayOrder: Number(formData.displayOrder),
        totalQuestions: Number(formData.totalQuestions),
        questionsToAnswer: Number(formData.questionsToAnswer),
        marksPerQuestion: Number(formData.marksPerQuestion),
        durationMinutes: formData.durationMinutes ? Number(formData.durationMinutes) : null,
        negativeMarkingType: formData.negativeMarkingType ? formData.negativeMarkingType : null,
        negativeMarkingValue: formData.negativeMarkingValue ? Number(formData.negativeMarkingValue) : null,
        negativeFractionNumerator: formData.negativeFractionNumerator ? Number(formData.negativeFractionNumerator) : null,
        negativeFractionDenominator: formData.negativeFractionDenominator ? Number(formData.negativeFractionDenominator) : null,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save section');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 my-8 border border-amber-100">
        <div className="flex justify-between items-center pb-4 border-b border-gray-100 mb-4">
          <h3 className="text-xl font-bold text-gray-900">
            {section ? 'Edit Paper Section' : 'Add New Paper Section'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 font-bold text-xl">✕</button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Section Code *</label>
              <input
                type="text"
                required
                disabled={!!section}
                placeholder="e.g. SEC_A"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 font-mono disabled:bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Question Format *</label>
              <select
                value={formData.questionFormat}
                onChange={(e) => setFormData({ ...formData, questionFormat: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
              >
                <option value="MCQ_SINGLE_CORRECT">MCQ_SINGLE_CORRECT</option>
                <option value="MCQ_MULTIPLE_CORRECT">MCQ_MULTIPLE_CORRECT</option>
                <option value="TRUE_FALSE">TRUE_FALSE</option>
                <option value="MATCHING">MATCHING</option>
                <option value="SHORT_ANSWER">SHORT_ANSWER</option>
                <option value="LONG_ANSWER">LONG_ANSWER</option>
                <option value="ESSAY">ESSAY</option>
                <option value="CASE_STUDY">CASE_STUDY</option>
                <option value="INTERVIEW">INTERVIEW</option>
                <option value="PRACTICAL">PRACTICAL</option>
                <option value="SKILL">SKILL</option>
                <option value="PHYSICAL">PHYSICAL</option>
                <option value="OTHER">OTHER</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Display Order *</label>
              <input
                type="number"
                required
                min={1}
                value={formData.displayOrder}
                onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">English Section Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Current Affairs & History"
                value={formData.nameEn}
                onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Kannada Section Name *</label>
              <input
                type="text"
                required
                placeholder="ಉದಾ. ಪ್ರಸ್ತುತ ಘಟನೆಗಳು ಮತ್ತು ಇತಿಹಾಸ"
                value={formData.nameKn}
                onChange={(e) => setFormData({ ...formData, nameKn: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200 grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Total Questions *</label>
              <input
                type="number"
                required
                min={1}
                value={formData.totalQuestions}
                onChange={(e) => setFormData({ ...formData, totalQuestions: e.target.value })}
                className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Questions to Answer *</label>
              <input
                type="number"
                required
                min={1}
                value={formData.questionsToAnswer}
                onChange={(e) => setFormData({ ...formData, questionsToAnswer: e.target.value })}
                className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Marks per Question *</label>
              <input
                type="number"
                required
                step="0.01"
                min={0.1}
                value={formData.marksPerQuestion}
                onChange={(e) => setFormData({ ...formData, marksPerQuestion: e.target.value })}
                className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-blue-900 mb-1">Calculated Total Marks</label>
              <input
                type="text"
                readOnly
                disabled
                value={calculatedMarks}
                className="w-full px-3 py-1.5 bg-blue-100 border border-blue-300 rounded-lg text-sm font-bold text-blue-900 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg disabled:opacity-50"
            >
              {saving ? 'Saving...' : section ? 'Update Section' : 'Create Section'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
