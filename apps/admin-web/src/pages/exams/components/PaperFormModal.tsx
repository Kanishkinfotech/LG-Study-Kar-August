import React, { useState } from 'react';
import { ExamPaper } from '@study-karnataka/shared-types';

interface PaperFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: any) => Promise<void>;
  paper?: ExamPaper | null;
  nextOrder: number;
}

export const PaperFormModal: React.FC<PaperFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  paper,
  nextOrder,
}) => {
  if (!isOpen) return null;

  const [formData, setFormData] = useState({
    code: paper?.code || '',
    assessmentMode: paper?.assessmentMode || 'OBJECTIVE',
    nameEn: paper?.nameEn || '',
    nameKn: paper?.nameKn || '',
    shortNameEn: paper?.shortNameEn || '',
    shortNameKn: paper?.shortNameKn || '',
    descriptionEn: paper?.descriptionEn || '',
    descriptionKn: paper?.descriptionKn || '',
    instructionsEn: paper?.instructionsEn || '',
    instructionsKn: paper?.instructionsKn || '',
    mediumRule: paper?.mediumRule || 'BILINGUAL',
    displayOrder: paper?.displayOrder || nextOrder,
    durationMinutes: paper?.durationMinutes !== undefined && paper?.durationMinutes !== null ? String(paper.durationMinutes) : '120',
    totalQuestions: paper?.totalQuestions !== undefined && paper?.totalQuestions !== null ? String(paper.totalQuestions) : '100',
    questionsToAnswer: paper?.questionsToAnswer !== undefined && paper?.questionsToAnswer !== null ? String(paper.questionsToAnswer) : '100',
    totalMarks: paper?.totalMarks !== undefined && paper?.totalMarks !== null ? String(paper.totalMarks) : '200',
    isQualifying: paper?.isQualifying || false,
    contributesToStageMerit: paper?.contributesToStageMerit !== undefined ? paper.contributesToStageMerit : true,
    qualifyingRuleType: paper?.qualifyingRuleType || 'NONE',
    qualifyingValue: paper?.qualifyingValue !== undefined && paper?.qualifyingValue !== null ? String(paper.qualifyingValue) : '',
    defaultNegativeMarkingType: paper?.defaultNegativeMarkingType || 'NONE',
    defaultNegativeMarkingValue: paper?.defaultNegativeMarkingValue !== undefined && paper?.defaultNegativeMarkingValue !== null ? String(paper.defaultNegativeMarkingValue) : '',
    defaultNegativeFractionNumerator: paper?.defaultNegativeFractionNumerator !== undefined && paper?.defaultNegativeFractionNumerator !== null ? String(paper.defaultNegativeFractionNumerator) : '',
    defaultNegativeFractionDenominator: paper?.defaultNegativeFractionDenominator !== undefined && paper?.defaultNegativeFractionDenominator !== null ? String(paper.defaultNegativeFractionDenominator) : '',
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      await onSave({
        ...formData,
        displayOrder: Number(formData.displayOrder),
        durationMinutes: formData.durationMinutes ? Number(formData.durationMinutes) : null,
        totalQuestions: formData.totalQuestions ? Number(formData.totalQuestions) : null,
        questionsToAnswer: formData.questionsToAnswer ? Number(formData.questionsToAnswer) : null,
        totalMarks: Number(formData.totalMarks),
        qualifyingValue: formData.qualifyingValue ? Number(formData.qualifyingValue) : null,
        defaultNegativeMarkingValue: formData.defaultNegativeMarkingValue ? Number(formData.defaultNegativeMarkingValue) : null,
        defaultNegativeFractionNumerator: formData.defaultNegativeFractionNumerator ? Number(formData.defaultNegativeFractionNumerator) : null,
        defaultNegativeFractionDenominator: formData.defaultNegativeFractionDenominator ? Number(formData.defaultNegativeFractionDenominator) : null,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save paper');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full p-6 my-8 border border-amber-100">
        <div className="flex justify-between items-center pb-4 border-b border-gray-100 mb-4">
          <h3 className="text-xl font-bold text-gray-900">
            {paper ? 'Edit Exam Paper' : 'Add New Exam Paper'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 font-bold text-xl">✕</button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Paper Code *</label>
              <input
                type="text"
                required
                disabled={!!paper}
                placeholder="e.g. GS_PAPER_1"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 font-mono disabled:bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Assessment Mode *</label>
              <select
                value={formData.assessmentMode}
                onChange={(e) => setFormData({ ...formData, assessmentMode: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
              >
                <option value="OBJECTIVE">OBJECTIVE</option>
                <option value="DESCRIPTIVE">DESCRIPTIVE</option>
                <option value="INTERVIEW">INTERVIEW</option>
                <option value="PRACTICAL">PRACTICAL</option>
                <option value="SKILL">SKILL</option>
                <option value="PHYSICAL">PHYSICAL</option>
                <option value="DOCUMENT_VERIFICATION">DOCUMENT_VERIFICATION</option>
                <option value="MEDICAL">MEDICAL</option>
                <option value="OTHER">OTHER</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Medium Rule</label>
              <select
                value={formData.mediumRule}
                onChange={(e) => setFormData({ ...formData, mediumRule: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
              >
                <option value="BILINGUAL">BILINGUAL</option>
                <option value="KANNADA">KANNADA</option>
                <option value="ENGLISH">ENGLISH</option>
                <option value="CANDIDATE_CHOICE">CANDIDATE_CHOICE</option>
                <option value="NOT_APPLICABLE">NOT_APPLICABLE</option>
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
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">English Paper Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. General Studies Paper I"
                value={formData.nameEn}
                onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Kannada Paper Name *</label>
              <input
                type="text"
                required
                placeholder="ಉದಾ. ಸಾಮಾನ್ಯ ಅಧ್ಯಯನ ಪತ್ರಿಕೆ I"
                value={formData.nameKn}
                onChange={(e) => setFormData({ ...formData, nameKn: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Duration (Mins)</label>
              <input
                type="number"
                placeholder="e.g. 120"
                value={formData.durationMinutes}
                onChange={(e) => setFormData({ ...formData, durationMinutes: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Total Questions</label>
              <input
                type="number"
                placeholder="e.g. 100"
                value={formData.totalQuestions}
                onChange={(e) => setFormData({ ...formData, totalQuestions: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Questions to Answer</label>
              <input
                type="number"
                placeholder="e.g. 100"
                value={formData.questionsToAnswer}
                onChange={(e) => setFormData({ ...formData, questionsToAnswer: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Total Marks *</label>
              <input
                type="number"
                required
                step="0.01"
                placeholder="e.g. 200"
                value={formData.totalMarks}
                onChange={(e) => setFormData({ ...formData, totalMarks: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 font-bold"
              />
            </div>
          </div>

          <div className="p-3 bg-red-50 rounded-lg border border-red-200 space-y-3">
            <h4 className="text-xs font-bold text-red-900 uppercase">Default Negative Marking Rules</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Rule Type</label>
                <select
                  value={formData.defaultNegativeMarkingType}
                  onChange={(e) => setFormData({ ...formData, defaultNegativeMarkingType: e.target.value as any })}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs"
                >
                  <option value="NONE">NONE</option>
                  <option value="FIXED_MARKS">FIXED_MARKS</option>
                  <option value="PERCENTAGE_OF_QUESTION_MARKS">PERCENTAGE_OF_QUESTION_MARKS</option>
                  <option value="FRACTION_OF_QUESTION_MARKS">FRACTION_OF_QUESTION_MARKS</option>
                </select>
              </div>

              {(formData.defaultNegativeMarkingType === 'FIXED_MARKS' || formData.defaultNegativeMarkingType === 'PERCENTAGE_OF_QUESTION_MARKS') && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    {formData.defaultNegativeMarkingType === 'FIXED_MARKS' ? 'Marks Deducted' : 'Percentage (%)'}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 0.25 or 25"
                    value={formData.defaultNegativeMarkingValue}
                    onChange={(e) => setFormData({ ...formData, defaultNegativeMarkingValue: e.target.value })}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs"
                  />
                </div>
              )}

              {formData.defaultNegativeMarkingType === 'FRACTION_OF_QUESTION_MARKS' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Numerator</label>
                    <input
                      type="number"
                      placeholder="e.g. 1"
                      value={formData.defaultNegativeFractionNumerator}
                      onChange={(e) => setFormData({ ...formData, defaultNegativeFractionNumerator: e.target.value })}
                      className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Denominator</label>
                    <input
                      type="number"
                      placeholder="e.g. 3"
                      value={formData.defaultNegativeFractionDenominator}
                      onChange={(e) => setFormData({ ...formData, defaultNegativeFractionDenominator: e.target.value })}
                      className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs"
                    />
                  </div>
                </>
              )}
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
              {saving ? 'Saving...' : paper ? 'Update Paper' : 'Create Paper'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
