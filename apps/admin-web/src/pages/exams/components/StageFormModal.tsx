import React, { useState } from 'react';
import { ExamStage } from '@study-karnataka/shared-types';

interface StageFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: any) => Promise<void>;
  stage?: ExamStage | null;
  nextOrder: number;
}

export const StageFormModal: React.FC<StageFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  stage,
  nextOrder,
}) => {
  if (!isOpen) return null;

  const [formData, setFormData] = useState({
    code: stage?.code || '',
    stageType: stage?.stageType || 'PRELIMINARY',
    nameEn: stage?.nameEn || '',
    nameKn: stage?.nameKn || '',
    shortNameEn: stage?.shortNameEn || '',
    shortNameKn: stage?.shortNameKn || '',
    descriptionEn: stage?.descriptionEn || '',
    descriptionKn: stage?.descriptionKn || '',
    instructionsEn: stage?.instructionsEn || '',
    instructionsKn: stage?.instructionsKn || '',
    displayOrder: stage?.displayOrder || nextOrder,
    isQualifying: stage?.isQualifying || false,
    contributesToFinalMerit: stage?.contributesToFinalMerit !== undefined ? stage.contributesToFinalMerit : true,
    qualificationRuleType: stage?.qualificationRuleType || 'NONE',
    qualificationValue: stage?.qualificationValue !== undefined && stage?.qualificationValue !== null ? String(stage.qualificationValue) : '',
    qualificationRuleEn: stage?.qualificationRuleEn || '',
    qualificationRuleKn: stage?.qualificationRuleKn || '',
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
        qualificationValue: formData.qualificationValue ? Number(formData.qualificationValue) : null,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save stage');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 my-8 border border-amber-100">
        <div className="flex justify-between items-center pb-4 border-b border-gray-100 mb-4">
          <h3 className="text-xl font-bold text-gray-900">
            {stage ? 'Edit Exam Stage' : 'Add New Exam Stage'}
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
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Stage Code *</label>
              <input
                type="text"
                required
                disabled={!!stage}
                placeholder="e.g. PRELIMS"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 font-mono disabled:bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Stage Type *</label>
              <select
                value={formData.stageType}
                onChange={(e) => setFormData({ ...formData, stageType: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
              >
                <option value="PRELIMINARY">PRELIMINARY</option>
                <option value="MAIN">MAIN</option>
                <option value="INTERVIEW">INTERVIEW</option>
                <option value="PHYSICAL_TEST">PHYSICAL_TEST</option>
                <option value="SKILL_TEST">SKILL_TEST</option>
                <option value="PRACTICAL_TEST">PRACTICAL_TEST</option>
                <option value="DOCUMENT_VERIFICATION">DOCUMENT_VERIFICATION</option>
                <option value="MEDICAL_TEST">MEDICAL_TEST</option>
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
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">English Stage Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Preliminary Examination"
                value={formData.nameEn}
                onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Kannada Stage Name *</label>
              <input
                type="text"
                required
                placeholder="ಉದಾ. ಪೂರ್ವಭಾವಿ ಪರೀಕ್ಷೆ"
                value={formData.nameKn}
                onChange={(e) => setFormData({ ...formData, nameKn: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Short Name (English)</label>
              <input
                type="text"
                placeholder="e.g. Prelims"
                value={formData.shortNameEn}
                onChange={(e) => setFormData({ ...formData, shortNameEn: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Short Name (Kannada)</label>
              <input
                type="text"
                placeholder="ಉದಾ. ಪ್ರಿಲಿಮ್ಸ್"
                value={formData.shortNameKn}
                onChange={(e) => setFormData({ ...formData, shortNameKn: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 space-y-3">
            <h4 className="text-xs font-bold text-amber-900 uppercase">Qualifying & Merit Rules</h4>
            <div className="flex flex-wrap gap-4 text-sm text-gray-700">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isQualifying}
                  onChange={(e) => setFormData({ ...formData, isQualifying: e.target.checked })}
                  className="rounded text-red-600 focus:ring-red-500"
                />
                Is Qualifying Stage
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.contributesToFinalMerit}
                  onChange={(e) => setFormData({ ...formData, contributesToFinalMerit: e.target.checked })}
                  className="rounded text-red-600 focus:ring-red-500"
                />
                Contributes to Final Merit
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Qualification Rule Type</label>
                <select
                  value={formData.qualificationRuleType}
                  onChange={(e) => setFormData({ ...formData, qualificationRuleType: e.target.value as any })}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs"
                >
                  <option value="NONE">NONE</option>
                  <option value="AGGREGATE_MARKS">AGGREGATE_MARKS</option>
                  <option value="AGGREGATE_PERCENTAGE">AGGREGATE_PERCENTAGE</option>
                  <option value="ALL_QUALIFYING_PAPERS">ALL_QUALIFYING_PAPERS</option>
                  <option value="CUSTOM">CUSTOM</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Qualification Value</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="e.g. 35"
                  value={formData.qualificationValue}
                  onChange={(e) => setFormData({ ...formData, qualificationValue: e.target.value })}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs"
                />
              </div>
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
              {saving ? 'Saving...' : stage ? 'Update Stage' : 'Create Stage'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
