import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  StudyMaterialContentType,
  AcademicCategory,
  AcademicSubcategory,
  AcademicTopic,
  AcademicKnowledgeArea,
} from '@study-karnataka/shared-types';
import {
  PageHeader,
  Card,
  Button,
  FormField,
  Input,
  Select,
  Textarea,
  ErrorState,
  LoadingSpinner,
} from '@study-karnataka/ui';
import { StudyMaterialApi } from '../../api/study-materials.api';
import { AcademicTaxonomyApi } from '../../api/academic-taxonomy.api';
import { ArrowLeft, Save, Globe, Layers, CheckCircle, AlertCircle } from 'lucide-react';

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

  // Readiness Calculation Preview
  const isEnReady = Boolean(enTitle.trim() && (enSlug.trim() || enTitle.trim()));
  const isKnReady = Boolean(knTitle.trim() && (knSlug.trim() || knTitle.trim()));
  const isBothReady = isEnReady && isKnReady;

  return (
    <div style={{ padding: '24px', backgroundColor: '#F7F8FC', minHeight: '100vh', fontFamily: 'Inter, sans-serif', maxWidth: '960px', margin: '0 auto' }}>
      {/* Page Header */}
      <PageHeader
        title={isEditing ? 'Edit Study Material' : 'Add Study Material Record'}
        subtitle="Define canonical identity, bilingual English and Kannada draft locales, and academic taxonomy mappings."
        actions={
          <Button variant="outline" leftIcon={<ArrowLeft size={16} />} onClick={() => navigate('/study-materials')}>
            Back to List
          </Button>
        }
      />

      {error && (
        <div style={{ marginBottom: '24px' }}>
          <ErrorState title="Unable to Save Study Material" message={error} />
        </div>
      )}

      {isLoading && !code ? (
        <Card style={{ padding: '48px', textAlign: 'center', backgroundColor: '#FFFFFF', borderRadius: '16px' }}>
          <LoadingSpinner size="lg" />
          <p style={{ marginTop: '16px', color: '#64748B', fontSize: '14px' }}>Loading record data...</p>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Section 1: Canonical Record Identity */}
          <Card style={{ padding: '24px', borderRadius: '16px', border: '1px solid #E6EAF0' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#111827', margin: '0 0 16px 0', borderBottom: '1px solid #E6EAF0', paddingBottom: '10px' }}>
              1. Canonical Record Identity
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <FormField label="Study Material Code" required helperText="Upper-snake-case identifier (e.g. SM_HIST_KAR_001)">
                <Input
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. SM_HIST_KAR_001"
                />
              </FormField>

              <FormField label="Content Type" required>
                <Select
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value as any)}
                  options={[
                    { label: 'Article', value: 'ARTICLE' },
                    { label: 'Study Note', value: 'STUDY_NOTE' },
                    { label: 'Lesson', value: 'LESSON' },
                    { label: 'Chapter', value: 'CHAPTER' },
                    { label: 'Guide', value: 'GUIDE' },
                    { label: 'Reference', value: 'REFERENCE' },
                  ]}
                />
              </FormField>
            </div>
          </Card>

          {/* Section 2: English Draft Locale */}
          <Card style={{ padding: '24px', borderRadius: '16px', border: '1px solid #E6EAF0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', borderBottom: '1px solid #E6EAF0', paddingBottom: '10px' }}>
              <Globe size={18} color="#2563EB" />
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#111827', margin: 0 }}>
                2. English Draft Locale
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <FormField label="English Title">
                <Input
                  value={enTitle}
                  onChange={(e) => setEnTitle(e.target.value)}
                  placeholder="e.g. Karnataka Unification Movement (1947–1973)"
                />
              </FormField>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <FormField label="English Short Title">
                  <Input
                    value={enShortTitle}
                    onChange={(e) => setEnShortTitle(e.target.value)}
                    placeholder="e.g. Unification Movement"
                  />
                </FormField>

                <FormField label="English URL Slug">
                  <Input
                    value={enSlug}
                    onChange={(e) => setEnSlug(e.target.value)}
                    placeholder="karnataka-unification-movement"
                  />
                </FormField>
              </div>

              <FormField label="English Summary">
                <Textarea
                  value={enSummary}
                  onChange={(e) => setEnSummary(e.target.value)}
                  placeholder="Brief summary of this study note..."
                />
              </FormField>
            </div>
          </Card>

          {/* Section 3: Kannada Draft Locale */}
          <Card style={{ padding: '24px', borderRadius: '16px', border: '1px solid #E6EAF0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', borderBottom: '1px solid #E6EAF0', paddingBottom: '10px' }}>
              <Globe size={18} color="#7C3AED" />
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#111827', margin: 0 }}>
                3. Kannada Draft Locale
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <FormField label="Kannada Title">
                <Input
                  value={knTitle}
                  onChange={(e) => setKnTitle(e.target.value)}
                  placeholder="e.g. ಕರ್ನಾಟಕ ಏಕೀಕರಣ ಚಳುವಳಿ (1947-1973)"
                />
              </FormField>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <FormField label="Kannada Short Title">
                  <Input
                    value={knShortTitle}
                    onChange={(e) => setKnShortTitle(e.target.value)}
                    placeholder="e.g. ಏಕೀಕರಣ ಚಳುವಳಿ"
                  />
                </FormField>

                <FormField label="Kannada URL Slug">
                  <Input
                    value={knSlug}
                    onChange={(e) => setKnSlug(e.target.value)}
                    placeholder="ಕರ್ನಾಟಕ-ಏಕೀಕರಣ-ಚಳುವಳಿ"
                  />
                </FormField>
              </div>

              <FormField label="Kannada Summary">
                <Textarea
                  value={knSummary}
                  onChange={(e) => setKnSummary(e.target.value)}
                  placeholder="ಕನ್ನಡದಲ್ಲಿ ಸಂಕ್ಷಿಪ್ತ ವಿವರಣೆ..."
                />
              </FormField>
            </div>
          </Card>

          {/* Section 4: Primary Academic Taxonomy */}
          <Card style={{ padding: '24px', borderRadius: '16px', border: '1px solid #E6EAF0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', borderBottom: '1px solid #E6EAF0', paddingBottom: '10px' }}>
              <Layers size={18} color="#EF2323" />
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#111827', margin: 0 }}>
                4. Primary Academic Taxonomy Mapping
              </h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <FormField label="Category">
                <Select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  options={[
                    { label: '-- Select Category --', value: '' },
                    ...categories.map((c) => ({ label: `${c.nameEn} (${c.code})`, value: c.id })),
                  ]}
                />
              </FormField>

              <FormField label="Subcategory">
                <Select
                  value={subcategoryId}
                  disabled={!categoryId}
                  onChange={(e) => setSubcategoryId(e.target.value)}
                  options={[
                    { label: '-- Select Subcategory --', value: '' },
                    ...subcategories.map((s) => ({ label: `${s.nameEn} (${s.code})`, value: s.id })),
                  ]}
                />
              </FormField>

              <FormField label="Topic">
                <Select
                  value={topicId}
                  disabled={!subcategoryId}
                  onChange={(e) => setTopicId(e.target.value)}
                  options={[
                    { label: '-- Select Topic --', value: '' },
                    ...topics.map((t) => ({ label: `${t.nameEn} (${t.code})`, value: t.id })),
                  ]}
                />
              </FormField>

              <FormField label="Knowledge Area (Optional)">
                <Select
                  value={knowledgeAreaId}
                  disabled={!topicId}
                  onChange={(e) => setKnowledgeAreaId(e.target.value)}
                  options={[
                    { label: '-- Optional Knowledge Area --', value: '' },
                    ...knowledgeAreas.map((ka) => ({ label: `${ka.nameEn} (${ka.code})`, value: ka.id })),
                  ]}
                />
              </FormField>
            </div>
          </Card>

          {/* Section 5: Foundation Readiness Summary Card */}
          <Card style={{ padding: '20px', borderRadius: '16px', border: '1px solid #E6EAF0', backgroundColor: '#F8FAFC' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#111827', margin: '0 0 4px 0' }}>
                  Foundation Readiness Calculation
                </h3>
                <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>
                  Live preview based on filled locale titles and slugs.
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {isBothReady ? (
                  <span style={{ color: '#059669', fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <CheckCircle size={16} /> Both Languages Ready
                  </span>
                ) : isEnReady ? (
                  <span style={{ color: '#2563EB', fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <AlertCircle size={16} /> English Ready Only
                  </span>
                ) : isKnReady ? (
                  <span style={{ color: '#7C3AED', fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <AlertCircle size={16} /> Kannada Ready Only
                  </span>
                ) : (
                  <span style={{ color: '#64748B', fontSize: '13px', fontWeight: 500 }}>
                    Incomplete / Not Started
                  </span>
                )}
              </div>
            </div>
          </Card>

          {/* Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginBottom: '40px' }}>
            <Button type="button" variant="outline" onClick={() => navigate('/study-materials')}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              style={{ backgroundColor: '#EF2323', borderColor: '#EF2323' }}
              isLoading={isLoading}
              disabled={isLoading || !code}
              leftIcon={<Save size={16} />}
            >
              Save Record
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};
