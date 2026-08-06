import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  StudyMaterialDetail,
  AcademicCategory,
  AcademicSubcategory,
  AcademicTopic,
  AcademicKnowledgeArea,
} from '@study-karnataka/shared-types';
import { StudyMaterialApi } from '../../api/study-materials.api';
import { AcademicTaxonomyApi } from '../../api/academic-taxonomy.api';
import {
  ArrowLeft,
  Edit2,
  Archive,
  RotateCcw,
  Trash2,
  Globe,
  CheckCircle,
  AlertCircle,
  Layers,
  Plus,
  History,
  Star,
} from 'lucide-react';

export const StudyMaterialDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { studyMaterialId } = useParams<{ studyMaterialId: string }>();

  const [detail, setDetail] = useState<StudyMaterialDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add Mapping Drawer State
  const [isAddMappingOpen, setIsAddMappingOpen] = useState(false);
  const [mappingCategory, setMappingCategory] = useState('');
  const [mappingSubcategory, setMappingSubcategory] = useState('');
  const [mappingTopic, setMappingTopic] = useState('');
  const [mappingKnowledgeArea, setMappingKnowledgeArea] = useState('');

  const [categories, setCategories] = useState<AcademicCategory[]>([]);
  const [subcategories, setSubcategories] = useState<AcademicSubcategory[]>([]);
  const [topics, setTopics] = useState<AcademicTopic[]>([]);
  const [knowledgeAreas, setKnowledgeAreas] = useState<AcademicKnowledgeArea[]>([]);

  const loadDetail = async () => {
    if (!studyMaterialId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await StudyMaterialApi.getStudyMaterialById(studyMaterialId);
      setDetail(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load study material detail');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
    AcademicTaxonomyApi.getCategories().then(setCategories).catch(console.error);
  }, [studyMaterialId]);

  useEffect(() => {
    if (mappingCategory) {
      AcademicTaxonomyApi.getSubcategories(mappingCategory).then(setSubcategories).catch(console.error);
    } else setSubcategories([]);
  }, [mappingCategory]);

  useEffect(() => {
    if (mappingSubcategory) {
      AcademicTaxonomyApi.getTopics(mappingSubcategory).then(setTopics).catch(console.error);
    } else setTopics([]);
  }, [mappingSubcategory]);

  useEffect(() => {
    if (mappingTopic) {
      AcademicTaxonomyApi.getKnowledgeAreas(mappingTopic).then(setKnowledgeAreas).catch(console.error);
    } else setKnowledgeAreas([]);
  }, [mappingTopic]);

  const handleArchiveToggle = async () => {
    if (!detail) return;
    try {
      if (detail.recordStatus === 'ACTIVE') {
        await StudyMaterialApi.archiveStudyMaterial(detail.id);
      } else {
        await StudyMaterialApi.restoreStudyMaterial(detail.id);
      }
      loadDetail();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteDraft = async () => {
    if (!detail) return;
    if (!window.confirm(`Delete draft study material '${detail.code}'?`)) return;
    try {
      await StudyMaterialApi.deleteDraftStudyMaterial(detail.id);
      navigate('/study-materials');
    } catch (err: any) {
      alert(err.message || 'Cannot delete draft study material');
    }
  };

  const handleAddMapping = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    try {
      await StudyMaterialApi.addTaxonomyMapping(detail.id, {
        categoryId: mappingCategory,
        subcategoryId: mappingSubcategory,
        topicId: mappingTopic,
        knowledgeAreaId: mappingKnowledgeArea || undefined,
        isPrimary: false,
      });
      setIsAddMappingOpen(false);
      loadDetail();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleMakePrimary = async (mappingId: string) => {
    if (!detail) return;
    try {
      await StudyMaterialApi.makePrimaryTaxonomyMapping(detail.id, mappingId);
      loadDetail();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteMapping = async (mappingId: string) => {
    if (!detail) return;
    if (!window.confirm('Remove this taxonomy mapping?')) return;
    try {
      await StudyMaterialApi.deleteTaxonomyMapping(detail.id, mappingId);
      loadDetail();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (isLoading) {
    return <div className="p-12 text-center text-gray-500">Loading study material details...</div>;
  }

  if (error || !detail) {
    return (
      <div className="p-6">
        <div className="flex items-center space-x-2 rounded-lg bg-red-50 p-4 text-red-800">
          <AlertCircle className="h-5 w-5" />
          <span>{error || 'Study Material not found'}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/study-materials')}
            className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-bold font-mono text-indigo-600 dark:text-indigo-400">{detail.code}</h1>
              <span className="rounded bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                {detail.contentType}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  detail.recordStatus === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                }`}
              >
                {detail.recordStatus}
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Version {detail.version} • Created {new Date(detail.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate(`/study-materials/${detail.id}/edit`)}
            className="inline-flex items-center space-x-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
          >
            <Edit2 className="h-4 w-4" />
            <span>Edit Record</span>
          </button>

          <button
            onClick={handleArchiveToggle}
            className="inline-flex items-center space-x-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
          >
            {detail.recordStatus === 'ACTIVE' ? <Archive className="h-4 w-4" /> : <RotateCcw className="h-4 w-4" />}
            <span>{detail.recordStatus === 'ACTIVE' ? 'Archive' : 'Restore'}</span>
          </button>

          <button
            onClick={handleDeleteDraft}
            className="inline-flex items-center space-x-1.5 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 dark:border-red-800 dark:bg-red-900/30 dark:text-red-300"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete Draft</span>
          </button>
        </div>
      </div>

      {/* Diagnostics Card */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center justify-between border-b pb-4 dark:border-gray-700">
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white">Foundation Readiness Diagnostics</h2>
            <p className="text-xs text-gray-500">
              Evaluates canonical completeness, bilingual locale presence, and taxonomy structural integrity.
            </p>
          </div>

          <div className="text-right">
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
                detail.foundationReadiness === 'BOTH_LANGUAGES_READY'
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'
                  : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300'
              }`}
            >
              {detail.foundationReadiness === 'BOTH_LANGUAGES_READY' ? (
                <CheckCircle className="mr-1.5 h-4 w-4" />
              ) : (
                <AlertCircle className="mr-1.5 h-4 w-4" />
              )}
              {detail.foundationReadiness}
            </span>
          </div>
        </div>

        {detail.readinessDetails?.missingFields?.length > 0 && (
          <div className="mt-4 rounded-lg bg-yellow-50 p-4 dark:bg-yellow-900/30">
            <div className="flex items-center space-x-2 text-sm font-semibold text-yellow-800 dark:text-yellow-300">
              <AlertCircle className="h-4 w-4" />
              <span>Missing Requirements to Reach Both Languages Ready Status:</span>
            </div>
            <ul className="mt-2 list-disc pl-5 text-xs text-yellow-700 dark:text-yellow-200 space-y-1">
              {detail.readinessDetails.missingFields.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Side-by-Side Locales View */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* English Locale */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 space-y-4">
          <div className="flex items-center justify-between border-b pb-3 dark:border-gray-700">
            <div className="flex items-center space-x-2">
              <Globe className="h-5 w-5 text-blue-600" />
              <h3 className="font-bold text-gray-900 dark:text-white">English Draft Locale</h3>
            </div>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                detail.englishLocale ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-500'
              }`}
            >
              {detail.englishLocale ? 'Draft Available' : 'Missing'}
            </span>
          </div>

          {detail.englishLocale ? (
            <div className="space-y-3 text-sm">
              <div>
                <label className="text-xs font-semibold text-gray-500">Title</label>
                <div className="font-semibold text-gray-900 dark:text-white">{detail.englishLocale.title}</div>
              </div>

              {detail.englishLocale.shortTitle && (
                <div>
                  <label className="text-xs font-semibold text-gray-500">Short Title</label>
                  <div className="text-gray-700 dark:text-gray-300">{detail.englishLocale.shortTitle}</div>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-gray-500">URL Slug</label>
                <div className="font-mono text-xs text-indigo-600">{detail.englishLocale.slug}</div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500">Summary</label>
                <p className="text-xs text-gray-600 dark:text-gray-300">{detail.englishLocale.summary || 'No summary provided'}</p>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center text-sm text-gray-500">English locale draft not created yet.</div>
          )}
        </div>

        {/* Kannada Locale */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 space-y-4">
          <div className="flex items-center justify-between border-b pb-3 dark:border-gray-700">
            <div className="flex items-center space-x-2">
              <Globe className="h-5 w-5 text-purple-600" />
              <h3 className="font-bold text-gray-900 dark:text-white">Kannada Draft Locale</h3>
            </div>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                detail.kannadaLocale ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-500'
              }`}
            >
              {detail.kannadaLocale ? 'Draft Available' : 'Missing'}
            </span>
          </div>

          {detail.kannadaLocale ? (
            <div className="space-y-3 text-sm">
              <div>
                <label className="text-xs font-semibold text-gray-500">Title</label>
                <div className="font-semibold text-gray-900 dark:text-white">{detail.kannadaLocale.title}</div>
              </div>

              {detail.kannadaLocale.shortTitle && (
                <div>
                  <label className="text-xs font-semibold text-gray-500">Short Title</label>
                  <div className="text-gray-700 dark:text-gray-300">{detail.kannadaLocale.shortTitle}</div>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-gray-500">URL Slug</label>
                <div className="font-mono text-xs text-purple-600">{detail.kannadaLocale.slug}</div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500">Summary</label>
                <p className="text-xs text-gray-600 dark:text-gray-300">{detail.kannadaLocale.summary || 'No summary provided'}</p>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center text-sm text-gray-500">Kannada locale draft not created yet.</div>
          )}
        </div>
      </div>

      {/* Taxonomy Mappings */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 space-y-4">
        <div className="flex items-center justify-between border-b pb-3 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            <Layers className="h-5 w-5 text-indigo-600" />
            <h3 className="font-bold text-gray-900 dark:text-white">Taxonomy Mappings</h3>
          </div>

          <button
            onClick={() => setIsAddMappingOpen(true)}
            className="inline-flex items-center space-x-1 rounded bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Secondary Mapping</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-xs dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr>
                <th className="px-4 py-2 text-left font-medium text-gray-500">Category</th>
                <th className="px-4 py-2 text-left font-medium text-gray-500">Subcategory</th>
                <th className="px-4 py-2 text-left font-medium text-gray-500">Topic</th>
                <th className="px-4 py-2 text-left font-medium text-gray-500">Knowledge Area</th>
                <th className="px-4 py-2 text-left font-medium text-gray-500">Primary</th>
                <th className="px-4 py-2 text-right font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {detail.taxonomyMappings?.map((map) => (
                <tr key={map.id}>
                  <td className="px-4 py-2.5 font-medium text-gray-900 dark:text-white">{map.category?.nameEn}</td>
                  <td className="px-4 py-2.5 text-gray-700 dark:text-gray-300">{map.subcategory?.nameEn}</td>
                  <td className="px-4 py-2.5 text-gray-700 dark:text-gray-300">{map.topic?.nameEn}</td>
                  <td className="px-4 py-2.5 text-gray-500">{map.knowledgeArea?.nameEn || '—'}</td>
                  <td className="px-4 py-2.5">
                    {map.isPrimary ? (
                      <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        <Star className="mr-1 h-3 w-3 fill-amber-500 text-amber-500" /> Primary
                      </span>
                    ) : (
                      <span className="text-[10px] text-gray-400">Secondary</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-right space-x-2">
                    {!map.isPrimary && (
                      <button
                        onClick={() => handleMakePrimary(map.id)}
                        className="text-indigo-600 hover:underline text-[10px] font-semibold"
                      >
                        Make Primary
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteMapping(map.id)}
                      className="text-red-500 hover:text-red-700 text-[10px]"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit History */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 space-y-4">
        <div className="flex items-center space-x-2 border-b pb-3 dark:border-gray-700">
          <History className="h-5 w-5 text-gray-600 dark:text-gray-300" />
          <h3 className="font-bold text-gray-900 dark:text-white">Audit Trail History</h3>
        </div>

        <div className="space-y-2">
          {detail.auditLogs && detail.auditLogs.length > 0 ? (
            detail.auditLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between rounded-lg border bg-gray-50 p-3 text-xs dark:bg-gray-750 dark:border-gray-700">
                <div>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">{log.action}</span>
                  {log.reason && <span className="ml-2 italic text-gray-500">— "{log.reason}"</span>}
                </div>
                <div className="text-gray-400">
                  {new Date(log.createdAt).toLocaleString()}
                </div>
              </div>
            ))
          ) : (
            <div className="text-xs text-gray-500">No audit log entries recorded.</div>
          )}
        </div>
      </div>

      {/* Add Mapping Drawer / Modal */}
      {isAddMappingOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Add Secondary Taxonomy Mapping</h3>

            <form onSubmit={handleAddMapping} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">Category *</label>
                <select
                  required
                  value={mappingCategory}
                  onChange={(e) => setMappingCategory(e.target.value)}
                  className="mt-1 block w-full rounded border p-2 text-sm dark:bg-gray-700 dark:text-white"
                >
                  <option value="">-- Select Category --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">Subcategory *</label>
                <select
                  required
                  disabled={!mappingCategory}
                  value={mappingSubcategory}
                  onChange={(e) => setMappingSubcategory(e.target.value)}
                  className="mt-1 block w-full rounded border p-2 text-sm dark:bg-gray-700 dark:text-white"
                >
                  <option value="">-- Select Subcategory --</option>
                  {subcategories.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">Topic *</label>
                <select
                  required
                  disabled={!mappingSubcategory}
                  value={mappingTopic}
                  onChange={(e) => setMappingTopic(e.target.value)}
                  className="mt-1 block w-full rounded border p-2 text-sm dark:bg-gray-700 dark:text-white"
                >
                  <option value="">-- Select Topic --</option>
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">Knowledge Area</label>
                <select
                  disabled={!mappingTopic}
                  value={mappingKnowledgeArea}
                  onChange={(e) => setMappingKnowledgeArea(e.target.value)}
                  className="mt-1 block w-full rounded border p-2 text-sm dark:bg-gray-700 dark:text-white"
                >
                  <option value="">-- Optional Knowledge Area --</option>
                  {knowledgeAreas.map((ka) => (
                    <option key={ka.id} value={ka.id}>
                      {ka.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddMappingOpen(false)}
                  className="rounded border px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button type="submit" className="rounded bg-indigo-600 px-4 py-2 text-sm text-white">
                  Add Mapping
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
