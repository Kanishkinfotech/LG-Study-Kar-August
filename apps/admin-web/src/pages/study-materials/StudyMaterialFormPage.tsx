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
  Badge,
  ErrorState,
  LoadingSpinner,
} from '@study-karnataka/ui';
import { StudyMaterialApi } from '../../api/study-materials.api';
import { AcademicTaxonomyApi } from '../../api/academic-taxonomy.api';
import {
  ArrowLeft,
  Save,
  Globe,
  Layers,
  CheckCircle,
  AlertCircle,
  FileCode,
  Sparkles,
} from 'lucide-react';

export const StudyMaterialFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { studyMaterialId } = useParams<{ studyMaterialId?: string }>();
  const isEditing = Boolean(studyMaterialId);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Responsive Breakpoint Hook
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );
  const [activeTab, setActiveTab] = useState<'en' | 'kn'>('en');

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isDesktop = windowWidth >= 1200;

  // Form State
  const [code, setCode] = useState('');
  const [contentType, setContentType] = useState<StudyMaterialContentType>('ARTICLE');

  // English Locale
  const [enTitle, setEnTitle] = useState('');
  const [enShortTitle, setEnShortTitle] = useState('');
  const [enSlug, setEnSlug] = useState('');
  const [enSummary, setEnSummary] = useState('');

  // Kannada Locale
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
      setError(err.message || 'Failed to save study material draft');
    } finally {
      setIsLoading(false);
    }
  };

  // Readiness Calculation Statuses
  const isCanonicalReady = Boolean(code.trim());
  const isEnReady = Boolean(enTitle.trim() && (enSlug.trim() || enTitle.trim()));
  const isKnReady = Boolean(knTitle.trim() && (knSlug.trim() || knTitle.trim()));
  const isTaxonomyMapped = Boolean(categoryId && subcategoryId && topicId);

  let overallReadiness = 'NOT_STARTED';
  if (isEnReady && isKnReady) {
    overallReadiness = 'BOTH_LANGUAGES_READY';
  } else if (isEnReady) {
    overallReadiness = 'ENGLISH_READY';
  } else if (isKnReady) {
    overallReadiness = 'KANNADA_READY';
  } else if (enTitle.trim() || knTitle.trim()) {
    overallReadiness = 'INCOMPLETE';
  }

  // Reusable Locale Card Renderer for Field-for-Field Alignment
  const renderLocaleCard = (locale: 'en' | 'kn') => {
    const isEn = locale === 'en';
    const title = isEn ? enTitle : knTitle;
    const setTitle = isEn ? setEnTitle : setKnTitle;
    const shortTitle = isEn ? enShortTitle : knShortTitle;
    const setShortTitle = isEn ? setEnShortTitle : setKnShortTitle;
    const slug = isEn ? enSlug : knSlug;
    const setSlug = isEn ? setEnSlug : setKnSlug;
    const summary = isEn ? enSummary : knSummary;
    const setSummary = isEn ? setEnSummary : setKnSummary;
    const isReady = isEn ? isEnReady : isKnReady;

    return (
      <Card
        style={{
          padding: '24px',
          borderRadius: '16px',
          border: '1px solid #E6EAF0',
          backgroundColor: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          height: '100%',
        }}
      >
        {/* Card Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid #E6EAF0',
            paddingBottom: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Globe size={18} color={isEn ? '#2563EB' : '#7C3AED'} />
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#111827', margin: 0 }}>
              {isEn ? 'English Draft Locale' : 'Kannada Draft Locale'}
            </h3>
          </div>
          <Badge
            label={isReady ? 'Draft Ready' : 'Incomplete'}
            variant={isReady ? (isEn ? 'info' : 'warning') : 'neutral'}
          />
        </div>

        {/* Row 1: Title */}
        <FormField label={isEn ? 'English Title' : 'Kannada Title'}>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              isEn
                ? 'e.g. Karnataka Unification Movement (1947–1973)'
                : 'e.g. ಕರ್ನಾಟಕ ಏಕೀಕರಣ ಚಳುವಳಿ (1947-1973)'
            }
          />
        </FormField>

        {/* Row 2: Short Title */}
        <FormField label={isEn ? 'English Short Title' : 'Kannada Short Title'}>
          <Input
            value={shortTitle}
            onChange={(e) => setShortTitle(e.target.value)}
            placeholder={isEn ? 'e.g. Unification Movement' : 'e.g. ಏಕೀಕರಣ ಚಳುವಳಿ'}
          />
        </FormField>

        {/* Row 3: URL Slug */}
        <FormField label={isEn ? 'English URL Slug' : 'Kannada URL Slug'}>
          <Input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder={isEn ? 'karnataka-unification-movement' : 'ಕರ್ನಾಟಕ-ಏಕೀಕರಣ-ಚಳುವಳಿ'}
          />
        </FormField>

        {/* Row 4: Summary */}
        <FormField label={isEn ? 'English Summary' : 'Kannada Summary'}>
          <Textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={3}
            placeholder={
              isEn
                ? 'Brief summary of this study note for search and listings...'
                : 'ಕನ್ನಡದಲ್ಲಿ ಸಂಕ್ಷಿಪ್ತ ವಿವರಣೆ...'
            }
          />
        </FormField>

        {/* Row 5: Content Editor Placeholder Box */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
            {isEn ? 'English Structured Content' : 'Kannada Structured Content'}
          </label>

          <div
            style={{
              padding: '16px',
              borderRadius: '8px',
              border: '1px dashed #CBD5E1',
              backgroundColor: '#F8FAFC',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              justifyContent: 'center',
              alignItems: 'center',
              textAlign: 'center',
              minHeight: '130px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#2563EB', fontWeight: 600, fontSize: '13px' }}>
              <Sparkles size={16} />
              <span>Rich Study Material Editor — implemented in Development Prompt 8</span>
            </div>
            <div style={{ fontSize: '12px', color: '#64748B', fontStyle: 'italic' }}>
              Planned editor: Tiptap structured rich-text editor.
            </div>
          </div>
        </div>

        {/* Row 6: Local Readiness Indicator */}
        <div
          style={{
            padding: '10px 14px',
            borderRadius: '8px',
            backgroundColor: isReady ? '#F0FDF4' : '#FFFBEB',
            border: `1px solid ${isReady ? '#BBF7D0' : '#FDE68A'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '12px',
          }}
        >
          <span style={{ color: isReady ? '#166534' : '#92400E', fontWeight: 600 }}>
            {isEn ? 'English Status' : 'Kannada Status'}
          </span>
          <span style={{ color: isReady ? '#15803D' : '#B45309', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
            {isReady ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
            {isReady ? 'Locale Complete' : 'Incomplete Title & Slug'}
          </span>
        </div>
      </Card>
    );
  };

  return (
    <div
      style={{
        padding: '24px',
        backgroundColor: '#F7F8FC',
        minHeight: '100vh',
        fontFamily: 'Inter, sans-serif',
        maxWidth: '1280px',
        margin: '0 auto',
      }}
    >
      {/* Page Header */}
      <PageHeader
        title={isEditing ? 'Edit Study Material' : 'Add Study Material Record'}
        subtitle="Define canonical identity, responsive bilingual English and Kannada locales, and academic taxonomy mappings."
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
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px', position: 'relative' }}>
          {/* SECTION 1: CANONICAL RECORD IDENTITY (FULL-WIDTH CARD AT TOP) */}
          <Card style={{ padding: '24px', borderRadius: '16px', border: '1px solid #E6EAF0', backgroundColor: '#FFFFFF' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', borderBottom: '1px solid #E6EAF0', paddingBottom: '10px' }}>
              <FileCode size={18} color="#EF2323" />
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#111827', margin: 0 }}>
                1. Canonical Record Identity
              </h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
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

          {/* SECTION 2: RESPONSIVE BILINGUAL WORKSPACE */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Desktop Layout (>= 1200px): 50% / 50% Side-by-Side Cards */}
            {isDesktop ? (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '24px',
                  alignItems: 'stretch',
                }}
              >
                {renderLocaleCard('en')}
                {renderLocaleCard('kn')}
              </div>
            ) : (
              /* Tablet & Mobile Layout (< 1200px): Accessible Language Tabs */
              <div>
                {/* Tabs Control Header */}
                <div
                  style={{
                    display: 'flex',
                    gap: '8px',
                    marginBottom: '16px',
                    backgroundColor: '#E2E8F0',
                    padding: '4px',
                    borderRadius: '12px',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setActiveTab('en')}
                    style={{
                      flex: 1,
                      padding: '10px 16px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: activeTab === 'en' ? '#FFFFFF' : 'transparent',
                      color: activeTab === 'en' ? '#2563EB' : '#64748B',
                      fontWeight: 700,
                      fontSize: '14px',
                      cursor: 'pointer',
                      boxShadow: activeTab === 'en' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <Globe size={16} color={activeTab === 'en' ? '#2563EB' : '#64748B'} />
                    <span>English Draft</span>
                    <Badge label={isEnReady ? 'Ready' : 'Draft'} variant={isEnReady ? 'info' : 'neutral'} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('kn')}
                    style={{
                      flex: 1,
                      padding: '10px 16px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: activeTab === 'kn' ? '#FFFFFF' : 'transparent',
                      color: activeTab === 'kn' ? '#7C3AED' : '#64748B',
                      fontWeight: 700,
                      fontSize: '14px',
                      cursor: 'pointer',
                      boxShadow: activeTab === 'kn' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <Globe size={16} color={activeTab === 'kn' ? '#7C3AED' : '#64748B'} />
                    <span>Kannada Draft</span>
                    <Badge label={isKnReady ? 'Ready' : 'Draft'} variant={isKnReady ? 'warning' : 'neutral'} />
                  </button>
                </div>

                {/* Active Tab Full-Width Render */}
                <div>{renderLocaleCard(activeTab)}</div>
              </div>
            )}
          </div>

          {/* SECTION 3: ACADEMIC TAXONOMY (FULL-WIDTH CARD BELOW BILINGUAL WORKSPACE) */}
          <Card style={{ padding: '24px', borderRadius: '16px', border: '1px solid #E6EAF0', backgroundColor: '#FFFFFF' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', borderBottom: '1px solid #E6EAF0', paddingBottom: '10px' }}>
              <Layers size={18} color="#EF2323" />
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#111827', margin: 0 }}>
                3. Primary Academic Taxonomy Mapping
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Row 1: Category | Subcategory */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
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
              </div>

              {/* Row 2: Topic | Knowledge Area */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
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
            </div>
          </Card>

          {/* SECTION 4: FOUNDATION READINESS CALCULATION (FULL-WIDTH CARD BELOW TAXONOMY) */}
          <Card style={{ padding: '20px 24px', borderRadius: '16px', border: '1px solid #E6EAF0', backgroundColor: '#F8FAFC' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#111827', margin: '0 0 4px 0' }}>
                  Foundation Readiness Summary
                </h3>
                <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>
                  Calculated live across canonical identity, bilingual locales, and taxonomy hierarchy.
                </p>
              </div>

              {/* 5 Separate Readiness Indicators Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                  gap: '12px',
                }}
              >
                {/* 1. Canonical */}
                <div style={{ backgroundColor: '#FFFFFF', padding: '12px', borderRadius: '8px', border: '1px solid #E6EAF0' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>1. Canonical</div>
                  <div style={{ marginTop: '4px' }}>
                    <Badge label={isCanonicalReady ? 'Ready' : 'Incomplete'} variant={isCanonicalReady ? 'success' : 'neutral'} />
                  </div>
                </div>

                {/* 2. English */}
                <div style={{ backgroundColor: '#FFFFFF', padding: '12px', borderRadius: '8px', border: '1px solid #E6EAF0' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>2. English</div>
                  <div style={{ marginTop: '4px' }}>
                    <Badge label={isEnReady ? 'Ready' : 'Incomplete'} variant={isEnReady ? 'info' : 'neutral'} />
                  </div>
                </div>

                {/* 3. Kannada */}
                <div style={{ backgroundColor: '#FFFFFF', padding: '12px', borderRadius: '8px', border: '1px solid #E6EAF0' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>3. Kannada</div>
                  <div style={{ marginTop: '4px' }}>
                    <Badge label={isKnReady ? 'Ready' : 'Incomplete'} variant={isKnReady ? 'warning' : 'neutral'} />
                  </div>
                </div>

                {/* 4. Taxonomy */}
                <div style={{ backgroundColor: '#FFFFFF', padding: '12px', borderRadius: '8px', border: '1px solid #E6EAF0' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>4. Taxonomy</div>
                  <div style={{ marginTop: '4px' }}>
                    <Badge label={isTaxonomyMapped ? 'Mapped' : 'Unmapped'} variant={isTaxonomyMapped ? 'success' : 'neutral'} />
                  </div>
                </div>

                {/* 5. Overall Foundation Readiness */}
                <div style={{ backgroundColor: '#FFFFFF', padding: '12px', borderRadius: '8px', border: '1px solid #E6EAF0' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>5. Overall Status</div>
                  <div style={{ marginTop: '4px' }}>
                    <Badge
                      label={
                        overallReadiness === 'BOTH_LANGUAGES_READY'
                          ? 'Both Languages Ready'
                          : overallReadiness === 'ENGLISH_READY'
                          ? 'English Ready'
                          : overallReadiness === 'KANNADA_READY'
                          ? 'Kannada Ready'
                          : overallReadiness === 'INCOMPLETE'
                          ? 'Incomplete'
                          : 'Not Started'
                      }
                      variant={
                        overallReadiness === 'BOTH_LANGUAGES_READY'
                          ? 'success'
                          : overallReadiness === 'ENGLISH_READY'
                          ? 'info'
                          : overallReadiness === 'KANNADA_READY'
                          ? 'warning'
                          : 'neutral'
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* SECTION 5: STICKY BOTTOM ACTION BAR */}
          <div
            style={{
              position: 'sticky',
              bottom: '16px',
              zIndex: 30,
              backgroundColor: '#FFFFFF',
              border: '1px solid #E6EAF0',
              borderRadius: '16px',
              padding: '16px 24px',
              boxShadow: '0 -4px 20px rgba(0,0,0,0.08)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '12px',
            }}
          >
            <Button type="button" variant="outline" onClick={() => navigate('/study-materials')}>
              Cancel
            </Button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '13px', color: '#64748B' }}>
                {isCanonicalReady ? 'Ready to save draft' : 'Enter Study Material Code'}
              </span>

              <Button
                type="submit"
                variant="primary"
                style={{ backgroundColor: '#EF2323', borderColor: '#EF2323' }}
                isLoading={isLoading}
                disabled={isLoading || !code}
                leftIcon={<Save size={16} />}
              >
                Save Draft
              </Button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};
