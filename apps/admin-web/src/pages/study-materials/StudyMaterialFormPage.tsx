import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  StudyMaterialContentType,
  AcademicCategory,
  AcademicSubcategory,
  AcademicTopic,
  AcademicKnowledgeArea,
} from '@study-karnataka/shared-types';
import { StudyMaterialApi } from '../../api/study-materials.api';
import { AcademicTaxonomyApi } from '../../api/academic-taxonomy.api';
import {
  ArrowLeft,
  Save,
  AlertCircle,
  Globe,
  Layers,
} from 'lucide-react';

export const StudyMaterialFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { studyMaterialId } = useParams<{ studyMaterialId?: string }>();
  const isEditing = Boolean(studyMaterialId);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [code, setCode] = useState('');
  const [contentType, setContentType] = useState<StudyMaterialContentType>('ARTICLE');

  // Initial English Locale
  const [enTitle, setEnTitle] = useState('');
  const [enShortTitle, setEnShortTitle] = useState('');
  const [enSlug, setEnSlug] = useState('');
  const [enSummary, setEnSummary] = useState('');

  // Initial Kannada Locale
  const [knTitle, setKnTitle] = useState('');
  const [knShortTitle, setKnShortTitle] = useState('');
  const [knSlug, setKnSlug] = useState('');
  const [knSummary, setKnSummary] = useState('');

  // Taxonomy Mapping
  const [categoryId, setCategoryId] = useState('');
  const [subcategoryId, setSubcategoryId] = useState('');
  const [topicId, setTopicId] = useState('');
  const [knowledgeAreaId, setKnowledgeAreaId] = useState('');

  // Taxonomy options
  const [categories, setCategories] = useState<AcademicCategory[]>([]);
  const [subcategories, setSubcategories] = useState<AcademicSubcategory[]>([]);
  const [topics, setTopics] = useState<AcademicTopic[]>([]);
  const [knowledgeAreas, setKnowledgeAreas] = useState<AcademicKnowledgeArea[]>([]);

  useEffect(() => {
    AcademicTaxonomyApi.getCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    if (categoryId) {
      AcademicTaxonomyApi.getSubcategories(categoryId).then(setSubcategories).catch(console.error);
    } else {
      setSubcategories([]);
    }
    setSubcategoryId('');
    setTopicId('');
    setKnowledgeAreaId('');
  }, [categoryId]);

  useEffect(() => {
    if (subcategoryId) {
      AcademicTaxonomyApi.getTopics(subcategoryId).then(setTopics).catch(console.error);
    } else {
      setTopics([]);
    }
    setTopicId('');
    setKnowledgeAreaId('');
  }, [subcategoryId]);

  useEffect(() => {
    if (topicId) {
      AcademicTaxonomyApi.getKnowledgeAreas(topicId).then(setKnowledgeAreas).catch(console.error);
    } else {
      setKnowledgeAreas([]);
    }
    setKnowledgeAreaId('');
  }, [topicId]);

  useEffect(() => {
    if (isEditing && studyMaterialId) {
      setIsLoading(true);
      StudyMaterialApi.getStudyMaterialById(studyMaterialId)
        .then((detail) => {
          setCode(detail.code);
          setContentType(detail.contentType);
          if (detail.englishLocale) {
            setEnTitle(detail.englishLocale.title);
            setEnShortTitle(detail.englishLocale.shortTitle || '');
            setEnSlug(detail.englishLocale.slug);
            setEnSummary(detail.englishLocale.summary || '');
          }
          if (detail.kannadaLocale) {
            setKnTitle(detail.kannadaLocale.title);
            setKnShortTitle(detail.kannadaLocale.shortTitle || '');
            setKnSlug(detail.kannadaLocale.slug);
            setKnSummary(detail.kannadaLocale.summary || '');
          }
          if (detail.primaryMapping) {
            setCategoryId(detail.primaryMapping.categoryId);
            setSubcategoryId(detail.primaryMapping.subcategoryId);
            setTopicId(detail.primaryMapping.topicId);
            setKnowledgeAreaId(detail.primaryMapping.knowledgeAreaId || '');
          }
        })
        .catch((err) => setError(err.message))
        .finally(() => setIsLoading(false));
    }
  }, [isEditing, studyMaterialId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (isEditing && studyMaterialId) {
        await StudyMaterialApi.updateStudyMaterial(studyMaterialId, { code, contentType });
        if (enTitle) {
          await StudyMaterialApi.saveLocale(studyMaterialId, 'en', {
            title: enTitle,
            shortTitle: enShortTitle || undefined,
            slug: enSlug || enTitle.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, ''),
            summary: enSummary || undefined,
          });
        }
        if (knTitle) {
          await StudyMaterialApi.saveLocale(studyMaterialId, 'kn', {
            title: knTitle,
            shortTitle: knShortTitle || undefined,
            slug: knSlug || knTitle.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, ''),
            summary: knSummary || undefined,
          });
        }
        if (categoryId && subcategoryId && topicId) {
          await StudyMaterialApi.addTaxonomyMapping(studyMaterialId, {
            categoryId,
            subcategoryId,
            topicId,
            knowledgeAreaId: knowledgeAreaId || undefined,
            isPrimary: true,
          });
        }
        navigate(`/study-materials/${studyMaterialId}`);
      } else {
        const payload: any = {
          code: code.toUpperCase().trim().replace(/[\s-]+/g, '_'),
          contentType,
        };

        if (enTitle) {
          payload.initialEnglishLocale = {
            title: enTitle,
            shortTitle: enShortTitle || undefined,
            slug: enSlug || enTitle.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, ''),
            summary: enSummary || undefined,
          };
        }

        if (knTitle) {
          payload.initialKannadaLocale = {
            title: knTitle,
            shortTitle: knShortTitle || undefined,
            slug: knSlug || knTitle.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, ''),
            summary: knSummary || undefined,
          };
        }

        if (categoryId && subcategoryId && topicId) {
          payload.taxonomyMapping = {
            categoryId,
            subcategoryId,
            topicId,
            knowledgeAreaId: knowledgeAreaId || undefined,
            isPrimary: true,
          };
        }

        const created = await StudyMaterialApi.createStudyMaterial(payload);
        navigate(`/study-materials/${created.id}`);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save study material');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      {/* Back & Title */}
      <div className="flex items-center space-x-3">
        <button
          onClick={() => navigate('/study-materials')}
          className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {isEditing ? 'Edit Study Material' : 'Add Study Material Record'}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Define canonical identity, initial English/Kannada draft locales, and taxonomy mappings.
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center space-x-2 rounded-lg bg-red-50 p-4 text-sm text-red-800 dark:bg-red-900/30 dark:text-red-300">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Canonical Record Identity */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 space-y-4">
          <h2 className="text-base font-bold text-gray-900 dark:text-white border-b pb-2 dark:border-gray-700">
            1. Canonical Record Identity
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                Study Material Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g. SM_HIST_KAR_001"
                className="mt-1 block w-full rounded-md border border-gray-300 p-2 font-mono text-xs shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                Content Type <span className="text-red-500">*</span>
              </label>
              <select
                value={contentType}
                onChange={(e) => setContentType(e.target.value as any)}
                className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="ARTICLE">Article</option>
                <option value="STUDY_NOTE">Study Note</option>
                <option value="LESSON">Lesson</option>
                <option value="CHAPTER">Chapter</option>
                <option value="GUIDE">Guide</option>
                <option value="REFERENCE">Reference</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: English Draft Locale */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 space-y-4">
          <div className="flex items-center space-x-2 border-b pb-2 dark:border-gray-700">
            <Globe className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-bold text-gray-900 dark:text-white">2. English Draft Locale</h2>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">English Title</label>
              <input
                type="text"
                value={enTitle}
                onChange={(e) => setEnTitle(e.target.value)}
                placeholder="e.g. Karnataka Unification Movement (1947–1973)"
                className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">English Short Title</label>
                <input
                  type="text"
                  value={enShortTitle}
                  onChange={(e) => setEnShortTitle(e.target.value)}
                  placeholder="e.g. Unification Movement"
                  className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-xs shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">English URL Slug</label>
                <input
                  type="text"
                  value={enSlug}
                  onChange={(e) => setEnSlug(e.target.value)}
                  placeholder="karnataka-unification-movement"
                  className="mt-1 block w-full rounded-md border border-gray-300 p-2 font-mono text-xs shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">English Summary</label>
              <textarea
                value={enSummary}
                onChange={(e) => setEnSummary(e.target.value)}
                rows={2}
                placeholder="Brief summary of this study note..."
                className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-xs shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Kannada Draft Locale */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 space-y-4">
          <div className="flex items-center space-x-2 border-b pb-2 dark:border-gray-700">
            <Globe className="h-5 w-5 text-purple-600" />
            <h2 className="text-base font-bold text-gray-900 dark:text-white">3. Kannada Draft Locale</h2>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">Kannada Title</label>
              <input
                type="text"
                value={knTitle}
                onChange={(e) => setKnTitle(e.target.value)}
                placeholder="e.g. ಕರ್ನಾಟಕ ಏಕೀಕರಣ ಚಳುವಳಿ (1947-1973)"
                className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">Kannada Short Title</label>
                <input
                  type="text"
                  value={knShortTitle}
                  onChange={(e) => setKnShortTitle(e.target.value)}
                  placeholder="e.g. ಏಕೀಕರಣ ಚಳುವಳಿ"
                  className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-xs shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">Kannada URL Slug</label>
                <input
                  type="text"
                  value={knSlug}
                  onChange={(e) => setKnSlug(e.target.value)}
                  placeholder="ಕರ್ನಾಟಕ-ಏಕೀಕರಣ-ಚಳುವಳಿ"
                  className="mt-1 block w-full rounded-md border border-gray-300 p-2 font-mono text-xs shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">Kannada Summary</label>
              <textarea
                value={knSummary}
                onChange={(e) => setKnSummary(e.target.value)}
                rows={2}
                placeholder="ಕನ್ನಡದಲ್ಲಿ ಸಂಕ್ಷಿಪ್ತ ವಿವರಣೆ..."
                className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-xs shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Primary Taxonomy Mapping */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 space-y-4">
          <div className="flex items-center space-x-2 border-b pb-2 dark:border-gray-700">
            <Layers className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-bold text-gray-900 dark:text-white">4. Primary Taxonomy Mapping</h2>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="">-- Select Category --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn} ({c.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">Subcategory</label>
              <select
                value={subcategoryId}
                disabled={!categoryId}
                onChange={(e) => setSubcategoryId(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="">-- Select Subcategory --</option>
                {subcategories.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameEn} ({s.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">Topic</label>
              <select
                value={topicId}
                disabled={!subcategoryId}
                onChange={(e) => setTopicId(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="">-- Select Topic --</option>
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nameEn} ({t.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                Knowledge Area (Optional)
              </label>
              <select
                value={knowledgeAreaId}
                disabled={!topicId}
                onChange={(e) => setKnowledgeAreaId(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="">-- Select Knowledge Area --</option>
                {knowledgeAreas.map((ka) => (
                  <option key={ka.id} value={ka.id}>
                    {ka.nameEn} ({ka.code})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate('/study-materials')}
            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading || !code}
            className="inline-flex items-center space-x-2 rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 shadow-sm"
          >
            <Save className="h-4 w-4" />
            <span>{isLoading ? 'Saving...' : 'Save Record'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
