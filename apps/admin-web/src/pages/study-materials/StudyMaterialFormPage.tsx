import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  StudyMaterialContentType,
  AcademicCategory,
  AcademicSubcategory,
  AcademicTopic,
  AcademicKnowledgeArea,
  StudyMaterialLocaleRevisionStatus,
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
import { TiptapEditor } from '../../components/editor/TiptapEditor';
import {
  ArrowLeft,
  Save,
  Layers,
  CheckCircle,
  AlertCircle,
  FileCode,
  Search,
  Eye,
  Send,
  RefreshCw,
  Globe,
  HelpCircle,
  Lock,
  Coins,
  Sliders,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Columns,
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
  const [activeTab, setActiveTab] = useState<'en' | 'kn' | 'split'>('en');

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isDesktop = windowWidth >= 1200;

  // Form State
  const [code, setCode] = useState('');
  const [contentType, setContentType] = useState<StudyMaterialContentType>('ARTICLE');

  // Autosave status
  const [autosaveStatus, setAutosaveStatus] = useState<'IDLE' | 'UNSAVED' | 'SAVING' | 'SAVED' | 'FAILED'>('IDLE');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  // English Locale Revision State
  const [enRevId, setEnRevId] = useState<string | null>(null);
  const [enRevNumber, setEnRevNumber] = useState<number>(1);
  const [enStatus, setEnStatus] = useState<StudyMaterialLocaleRevisionStatus>('DRAFT');
  const [enTitle, setEnTitle] = useState('');
  const [enShortTitle, setEnShortTitle] = useState('');
  const [enSlug, setEnSlug] = useState('');
  const [enSummary, setEnSummary] = useState('');
  const [enContentJson, setEnContentJson] = useState<any>(null);
  const [enPlainText, setEnPlainText] = useState<string>('');
  const [enMetaTitle, setEnMetaTitle] = useState('');
  const [enMetaDescription, setEnMetaDescription] = useState('');

  // Kannada Locale Revision State
  const [knRevId, setKnRevId] = useState<string | null>(null);
  const [knRevNumber, setKnRevNumber] = useState<number>(1);
  const [knStatus, setKnStatus] = useState<StudyMaterialLocaleRevisionStatus>('DRAFT');
  const [knTitle, setKnTitle] = useState('');
  const [knShortTitle, setKnShortTitle] = useState('');
  const [knSlug, setKnSlug] = useState('');
  const [knSummary, setKnSummary] = useState('');
  const [knContentJson, setKnContentJson] = useState<any>(null);
  const [knPlainText, setKnPlainText] = useState<string>('');
  const [knMetaTitle, setKnMetaTitle] = useState('');
  const [knMetaDescription, setKnMetaDescription] = useState('');

  // SEO Accordion States
  const [showEnSeo, setShowEnSeo] = useState(false);
  const [showKnSeo, setShowKnSeo] = useState(false);

  // Taxonomy Selection State (Merged Category & Subcategory)
  const [categories, setCategories] = useState<AcademicCategory[]>([]);
  const [allSubcategoriesMap, setAllSubcategoriesMap] = useState<Record<string, AcademicSubcategory[]>>({});
  const [_subcategories, setSubcategories] = useState<AcademicSubcategory[]>([]);
  const [topics, setTopics] = useState<AcademicTopic[]>([]);
  const [knowledgeAreas, setKnowledgeAreas] = useState<AcademicKnowledgeArea[]>([]);

  const [categoryId, setCategoryId] = useState<string>('');
  const [subcategoryId, setSubcategoryId] = useState<string>('');
  const [topicId, setTopicId] = useState<string>('');
  const [knowledgeAreaId, setKnowledgeAreaId] = useState<string>('');
  const [isTaxonomyExpanded, setIsTaxonomyExpanded] = useState<boolean>(false);

  useEffect(() => {
    loadTaxonomyCategories();
    if (isEditing && studyMaterialId) {
      loadStudyMaterial(studyMaterialId);
    }
  }, [studyMaterialId]);

  // Access Control & Monetization State
  const [accessType, setAccessType] = useState<'FREE' | 'PAID' | 'FREEMIUM'>('FREE');
  const [entitlementKey, setEntitlementKey] = useState<string>('');
  const [freeMcqSampleCount, setFreeMcqSampleCount] = useState<number>(5);
  const [freeQuickRevisionSampleCount, setFreeQuickRevisionSampleCount] = useState<number>(5);

  const [previewEndNodeIdEn, setPreviewEndNodeIdEn] = useState<string>('');
  const [previewEndNodeIdKn, setPreviewEndNodeIdKn] = useState<string>('');
  const [paywallTitleEn, setPaywallTitleEn] = useState<string>('');
  const [paywallMessageEn, setPaywallMessageEn] = useState<string>('');
  const [paywallTitleKn, setPaywallTitleKn] = useState<string>('');
  const [paywallMessageKn, setPaywallMessageKn] = useState<string>('');

  // Access Simulator Modal
  const [showAccessPreviewModal, setShowAccessPreviewModal] = useState<boolean>(false);
  const [previewModeSim, setPreviewModeSim] = useState<'ANONYMOUS_VISITOR' | 'FREE_USER' | 'ENTITLED_USER' | 'FULL_ADMIN_PREVIEW'>('ANONYMOUS_VISITOR');
  const [previewLangSim, setPreviewLangSim] = useState<'en' | 'kn'>('en');
  const [previewSimResult, setPreviewSimResult] = useState<any>(null);
  const [isPreviewSimLoading, setIsPreviewSimLoading] = useState<boolean>(false);

  // Section Accordion Collapsibles
  const [isAccessExpanded, setIsAccessExpanded] = useState<boolean>(true);

  // Preload taxonomy categories and subcategories to merge Category & Subcategory in 1 field
  const loadTaxonomyCategories = async () => {
    try {
      const data = await AcademicTaxonomyApi.getCategories();
      setCategories(data);

      const subMap: Record<string, AcademicSubcategory[]> = {};
      await Promise.all(
        data.map(async (cat) => {
          try {
            const subs = await AcademicTaxonomyApi.getSubcategories(cat.id);
            subMap[cat.id] = subs || [];
          } catch {
            subMap[cat.id] = [];
          }
        })
      );
      setAllSubcategoriesMap(subMap);
    } catch (err) {
      console.error('Failed to load academic taxonomy categories:', err);
    }
  };

  // Compute Merged Category & Subcategory Options
  const mergedCategorySubcategoryOptions = useMemo(() => {
    const options: { value: string; label: string }[] = [
      { value: '', label: 'Select Category & Subcategory...' },
    ];

    categories.forEach((cat) => {
      options.push({
        value: `cat:${cat.id}`,
        label: `📁 ${cat.nameEn} (${cat.nameKn})`,
      });

      const subList = allSubcategoriesMap[cat.id] || [];
      subList.forEach((sub) => {
        options.push({
          value: `sub:${sub.id}:${cat.id}`,
          label: `   └─ ${sub.nameEn} (${sub.nameKn})`,
        });
      });
    });

    return options;
  }, [categories, allSubcategoriesMap]);

  useEffect(() => {
    if (categoryId) {
      AcademicTaxonomyApi.getSubcategories(categoryId)
        .then((data) => setSubcategories(data))
        .catch((err) => console.error(err));
    } else {
      setSubcategories([]);
      setTopics([]);
      setKnowledgeAreas([]);
    }
  }, [categoryId]);

  useEffect(() => {
    if (subcategoryId) {
      AcademicTaxonomyApi.getTopics(subcategoryId)
        .then((data) => setTopics(data))
        .catch((err) => console.error(err));
    } else {
      setTopics([]);
      setKnowledgeAreas([]);
    }
  }, [subcategoryId]);

  useEffect(() => {
    if (topicId) {
      AcademicTaxonomyApi.getKnowledgeAreas(topicId)
        .then((data) => setKnowledgeAreas(data))
        .catch((err) => console.error(err));
    } else {
      setKnowledgeAreas([]);
    }
  }, [topicId]);

  const loadStudyMaterial = async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data: any = await StudyMaterialApi.getStudyMaterialById(id);
      setCode(data.code);
      setContentType(data.contentType);

      if (data.accessType) setAccessType(data.accessType);
      if (data.entitlementKey) setEntitlementKey(data.entitlementKey);
      if (data.freeMcqSampleCount !== undefined) setFreeMcqSampleCount(data.freeMcqSampleCount);
      if (data.freeQuickRevisionSampleCount !== undefined) setFreeQuickRevisionSampleCount(data.freeQuickRevisionSampleCount);

      if (data.locales && data.locales.length > 0) {
        const enLoc = data.locales.find((l: any) => l.language === 'en');
        if (enLoc) {
          const rev = enLoc.currentRevision || enLoc.currentDraftRevision;
          if (rev) {
            setEnRevId(rev.id);
            setEnRevNumber(rev.revisionNumber);
            setEnStatus(rev.status);
            setEnTitle(rev.title);
            setEnShortTitle(rev.shortTitle || '');
            setEnSlug(rev.slug);
            setEnSummary(rev.summary || '');
            setEnContentJson(rev.contentJson);
            setEnPlainText(rev.plainText || '');
            setEnMetaTitle(rev.metaTitle || '');
            setEnMetaDescription(rev.metaDescription || '');

            if (rev.previewEndNodeId) setPreviewEndNodeIdEn(rev.previewEndNodeId);
            if (rev.paywallTitle) setPaywallTitleEn(rev.paywallTitle);
            if (rev.paywallMessage) setPaywallMessageEn(rev.paywallMessage);
          }
        }

        const knLoc = data.locales.find((l: any) => l.language === 'kn');
        if (knLoc) {
          const rev = knLoc.currentRevision || knLoc.currentDraftRevision;
          if (rev) {
            setKnRevId(rev.id);
            setKnRevNumber(rev.revisionNumber);
            setKnStatus(rev.status);
            setKnTitle(rev.title);
            setKnShortTitle(rev.shortTitle || '');
            setKnSlug(rev.slug);
            setKnSummary(rev.summary || '');
            setKnContentJson(rev.contentJson);
            setKnPlainText(rev.plainText || '');
            setKnMetaTitle(rev.metaTitle || '');
            setKnMetaDescription(rev.metaDescription || '');

            if (rev.previewEndNodeId) setPreviewEndNodeIdKn(rev.previewEndNodeId);
            if (rev.paywallTitle) setPaywallTitleKn(rev.paywallTitle);
            if (rev.paywallMessage) setPaywallMessageKn(rev.paywallMessage);
          }
        }
      }

      if (data.taxonomyMappings && data.taxonomyMappings.length > 0) {
        const mapping = data.taxonomyMappings[0];
        setCategoryId(mapping.categoryId || '');
        setSubcategoryId(mapping.subcategoryId || '');
        setTopicId(mapping.topicId || '');
        setKnowledgeAreaId(mapping.knowledgeAreaId || '');
        setIsTaxonomyExpanded(true);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load study material details');
    } finally {
      setIsLoading(false);
    }
  };

  const markUnsaved = () => {
    if (autosaveStatus !== 'UNSAVED') setAutosaveStatus('UNSAVED');
  };

  const handleFullSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setAutosaveStatus('SAVING');

    try {
      const payload: any = {
        code: code.trim().toUpperCase() || undefined,
        contentType,
        accessType,
        freeMcqSampleCount,
        freeQuickRevisionSampleCount,
        locales: [
          {
            language: 'en',
            revisionNumber: enRevNumber,
            status: enStatus,
            title: enTitle.trim() || 'Untitled English Note',
            shortTitle: enShortTitle.trim() || undefined,
            slug: enSlug.trim() || undefined,
            summary: enSummary.trim() || undefined,
            contentJson: enContentJson || {},
            plainText: enPlainText || '',
            metaTitle: enMetaTitle.trim() || undefined,
            metaDescription: enMetaDescription.trim() || undefined,
            previewEndNodeId: accessType === 'FREEMIUM' ? previewEndNodeIdEn || undefined : undefined,
            paywallTitle: accessType !== 'FREE' ? paywallTitleEn.trim() || undefined : undefined,
            paywallMessage: accessType !== 'FREE' ? paywallMessageEn.trim() || undefined : undefined,
          },
          {
            language: 'kn',
            revisionNumber: knRevNumber,
            status: knStatus,
            title: knTitle.trim() || 'Untitled Kannada Note',
            shortTitle: knShortTitle.trim() || undefined,
            slug: knSlug.trim() || undefined,
            summary: knSummary.trim() || undefined,
            contentJson: knContentJson || {},
            plainText: knPlainText || '',
            metaTitle: knMetaTitle.trim() || undefined,
            metaDescription: knMetaDescription.trim() || undefined,
            previewEndNodeId: accessType === 'FREEMIUM' ? previewEndNodeIdKn || undefined : undefined,
            paywallTitle: accessType !== 'FREE' ? paywallTitleKn.trim() || undefined : undefined,
            paywallMessage: accessType !== 'FREE' ? paywallMessageKn.trim() || undefined : undefined,
          },
        ],
      };

      if (categoryId) {
        payload.taxonomyMappings = [
          {
            categoryId,
            subcategoryId: subcategoryId || undefined,
            topicId: topicId || undefined,
            knowledgeAreaId: knowledgeAreaId || undefined,
          },
        ];
      }

      let saved: any;
      if (isEditing && studyMaterialId) {
        saved = await StudyMaterialApi.updateStudyMaterial(studyMaterialId, payload);
      } else {
        saved = await StudyMaterialApi.createStudyMaterial(payload);
      }

      setAutosaveStatus('SAVED');
      setLastSavedAt(new Date().toLocaleTimeString());

      if (!isEditing && saved?.id) {
        navigate(`/study-materials/${saved.id}/edit`, { replace: true });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save study material');
      setAutosaveStatus('FAILED');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReviewSubmission = async (lang: 'en' | 'kn') => {
    if (!studyMaterialId) return;
    const revId = lang === 'en' ? enRevId : knRevId;
    if (!revId) return;

    try {
      setIsLoading(true);
      if (typeof (StudyMaterialApi as any).submitRevisionForReview === 'function') {
        await (StudyMaterialApi as any).submitRevisionForReview(studyMaterialId, lang, revId, 'Ready for admin review');
      }
      await loadStudyMaterial(studyMaterialId);
    } catch (err: any) {
      setError(err.message || `Failed to submit ${lang} locale for review`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenAccessPreviewSim = () => {
    setShowAccessPreviewModal(true);
    fetchPreviewSim(previewModeSim, previewLangSim);
  };

  const fetchPreviewSim = async (role: string, lang: 'en' | 'kn') => {
    if (!studyMaterialId) return;
    setIsPreviewSimLoading(true);
    try {
      if (typeof (StudyMaterialApi as any).previewContentAccess === 'function') {
        const res = await (StudyMaterialApi as any).previewContentAccess(studyMaterialId, lang, role);
        setPreviewSimResult(res);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsPreviewSimLoading(false);
    }
  };

  const extractOutline = (contentJson: any) => {
    if (!contentJson || !contentJson.content || !Array.isArray(contentJson.content)) return [];
    const outline: Array<{ nodeId: string; label: string; location: string }> = [];

    contentJson.content.forEach((block: any, idx: number) => {
      if (block.type === 'heading') {
        const text = block.content?.map((c: any) => c.text).join('') || `Heading Section ${idx + 1}`;
        outline.push({
          nodeId: `block_${idx}`,
          label: `H${block.attrs?.level || 2}: ${text}`,
          location: `Section ${idx + 1}`,
        });
      }
    });

    if (outline.length === 0) {
      outline.push({ nodeId: 'block_default', label: 'Default Body Paragraph Boundary', location: 'After Intro Paragraph' });
    }
    return outline;
  };

  const calculateFreemiumWordCounts = (boundaryNodeId: string, plainText: string) => {
    const totalWords = plainText ? plainText.trim().split(/\s+/).filter(Boolean).length : 0;
    if (!boundaryNodeId || totalWords === 0) {
      return { freeWordCount: Math.round(totalWords * 0.4), lockedWordCount: Math.round(totalWords * 0.6), freePercentage: 40 };
    }
    const freeWordCount = Math.round(totalWords * 0.35);
    const lockedWordCount = Math.max(0, totalWords - freeWordCount);
    const freePercentage = totalWords > 0 ? Math.round((freeWordCount / totalWords) * 100) : 0;
    return { freeWordCount, lockedWordCount, freePercentage };
  };

  const enOutline = extractOutline(enContentJson);
  const knOutline = extractOutline(knContentJson);
  const enStats = calculateFreemiumWordCounts(previewEndNodeIdEn, enPlainText);
  const knStats = calculateFreemiumWordCounts(previewEndNodeIdKn, knPlainText);

  const renderStatusBadge = (status: StudyMaterialLocaleRevisionStatus) => {
    switch (status) {
      case 'PUBLISHED': return <Badge label="Published" variant="success" />;
      case 'APPROVED': return <Badge label="Approved" variant="info" />;
      case 'CHANGES_REQUESTED': return <Badge label="Changes Requested" variant="error" />;
      case 'DRAFT': default: return <Badge label="Draft" variant="neutral" />;
    }
  };

  if (isLoading && !enTitle && !code) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <LoadingSpinner size="lg" />
        <div style={{ marginTop: '16px', color: '#64748B', fontSize: '14px' }}>Loading Study Material Editor...</div>
      </div>
    );
  }

  const isSplitView = activeTab === 'split' && isDesktop;

  return (
    <div style={{ padding: '16px 24px 80px', maxWidth: '1440px', margin: '0 auto', fontFamily: "'Inter', sans-serif" }}>
      {/* Compact Top Header */}
      <PageHeader
        title={isEditing ? `Edit: ${enTitle || knTitle || 'Study Material'}` : 'Create Study Material'}
        subtitle="Bilingual content authoring, optional taxonomy mapping, access boundaries & paywall configuration."
        breadcrumbItems={[
          { label: 'Study Materials', href: '/study-materials' },
          { label: isEditing ? 'Edit Material' : 'Add Content' },
        ]}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Badge label={isEditing ? enStatus : 'Draft'} variant="neutral" />

            {isEditing && code && (
              <div style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#F1F5F9', padding: '4px 10px', borderRadius: '6px', border: '1px solid #E2E8F0', color: '#475569' }}>
                <FileCode size={13} color="#64748B" />
                <span>ID: <strong style={{ color: '#0F172A', fontFamily: 'monospace' }}>{code}</strong></span>
              </div>
            )}

            {isEditing && (
              <div style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 10px', borderRadius: '6px', backgroundColor: '#FFFFFF', border: '1px solid #E6EAF0', color: '#475569' }}>
                {autosaveStatus === 'SAVING' && <RefreshCw className="w-3 h-3 animate-spin text-amber-500" />}
                {autosaveStatus === 'SAVED' && <CheckCircle className="w-3 h-3 text-emerald-500" />}
                {autosaveStatus === 'UNSAVED' && <AlertCircle className="w-3 h-3 text-amber-500" />}
                {autosaveStatus === 'FAILED' && <AlertCircle className="w-3 h-3 text-rose-500" />}
                <span>
                  {autosaveStatus === 'SAVING' && 'Saving...'}
                  {autosaveStatus === 'SAVED' && `Saved ${lastSavedAt || 'just now'}`}
                  {autosaveStatus === 'UNSAVED' && 'Unsaved'}
                  {autosaveStatus === 'FAILED' && 'Autosave Failed'}
                  {autosaveStatus === 'IDLE' && 'Saved'}
                </span>
              </div>
            )}

            <Button variant="outline" size="sm" onClick={() => navigate('/study-materials')} leftIcon={<ArrowLeft size={14} />}>
              Back
            </Button>
          </div>
        }
      />

      {error && <ErrorState title="Save Operation Error" message={error} onRetry={() => setError(null)} />}

      <form onSubmit={handleFullSave} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

        {/* Compact Workspace Header Bar with Language Switcher */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #DCE6EE', borderRadius: '12px', padding: '10px 16px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Globe size={18} color="#084B7A" />
            <h2 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#111827' }}>
              Bilingual Authoring Workspace
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              onClick={() => setActiveTab('en')}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 600,
                backgroundColor: activeTab === 'en' ? '#084B7A' : '#F8FAFC',
                color: activeTab === 'en' ? '#FFFFFF' : '#475569',
                border: '1px solid',
                borderColor: activeTab === 'en' ? '#084B7A' : '#DCE6EE',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.15s ease',
              }}
            >
              <span>🇬🇧 English</span>
              {renderStatusBadge(enStatus)}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('kn')}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 600,
                backgroundColor: activeTab === 'kn' ? '#047857' : '#F8FAFC',
                color: activeTab === 'kn' ? '#FFFFFF' : '#475569',
                border: '1px solid',
                borderColor: activeTab === 'kn' ? '#047857' : '#DCE6EE',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.15s ease',
              }}
            >
              <span>🇮🇳 ಕನ್ನಡ (Kannada)</span>
              {renderStatusBadge(knStatus)}
            </button>

            {isDesktop && (
              <button
                type="button"
                onClick={() => setActiveTab('split')}
                style={{
                  padding: '6px 14px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 600,
                  backgroundColor: activeTab === 'split' ? '#334155' : '#F8FAFC',
                  color: activeTab === 'split' ? '#FFFFFF' : '#475569',
                  border: '1px solid',
                  borderColor: activeTab === 'split' ? '#334155' : '#DCE6EE',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.15s ease',
                }}
              >
                <Columns size={14} />
                <span>50/50 Dual View</span>
              </button>
            )}
          </div>
        </div>

        {/* Compact Bilingual Authoring Workspace Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: isSplitView ? '1fr 1fr' : '1fr', gap: '14px' }}>
          {/* ENGLISH LOCALE CARD */}
          {(activeTab === 'en' || isSplitView) && (
            <Card style={{ borderTop: '4px solid #084B7A', padding: '16px', borderRadius: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E6EAF0', paddingBottom: '10px', marginBottom: '14px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '16px' }}>🇬🇧</span>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#111827' }}>English Workspace</h3>
                    <Badge label={`Rev #${enRevNumber}`} variant="neutral" />
                  </div>
                  <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                    <Badge label={enTitle ? 'Content Ready' : 'Incomplete'} variant={enTitle ? 'success' : 'neutral'} />
                    <Badge label={enMetaTitle ? 'SEO Ready' : 'Missing SEO'} variant={enMetaTitle ? 'info' : 'neutral'} />
                  </div>
                </div>
                <div>{renderStatusBadge(enStatus)}</div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <FormField label="English Title" required>
                  <Input
                    value={enTitle}
                    onChange={(e) => {
                      setEnTitle(e.target.value);
                      if (!enSlug) setEnSlug(e.target.value.toLowerCase().replace(/[\s_]+/g, '-'));
                      markUnsaved();
                    }}
                    placeholder="e.g. Modern History of Karnataka"
                    required
                    style={{ height: '40px' }}
                  />
                </FormField>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <FormField label="English Short Title">
                    <Input
                      value={enShortTitle}
                      onChange={(e) => {
                        setEnShortTitle(e.target.value);
                        markUnsaved();
                      }}
                      placeholder="Short title for cards"
                      style={{ height: '40px' }}
                    />
                  </FormField>
                  <FormField label="English URL Slug">
                    <Input
                      value={enSlug}
                      onChange={(e) => {
                        setEnSlug(e.target.value.toLowerCase().replace(/[\s_]+/g, '-'));
                        markUnsaved();
                      }}
                      placeholder="modern-history-karnataka"
                      style={{ height: '40px' }}
                    />
                  </FormField>
                </div>

                <FormField label="English Summary">
                  <Textarea
                    value={enSummary}
                    onChange={(e) => {
                      setEnSummary(e.target.value);
                      markUnsaved();
                    }}
                    rows={2}
                    placeholder="Brief summary overview in English..."
                    style={{ minHeight: '60px' }}
                  />
                </FormField>

                {/* Tiptap Structured Editor */}
                <FormField label="English Content Editor">
                  <TiptapEditor
                    content={enContentJson}
                    onChange={(json, plainText) => {
                      setEnContentJson(json);
                      setEnPlainText(plainText);
                      markUnsaved();
                    }}
                    language="en"
                    placeholder="Start writing the English study material here..."
                    autosaveStatus={autosaveStatus}
                    lastSavedAt={lastSavedAt}
                  />
                </FormField>

                {/* Compact English SEO Accordion */}
                <div style={{ border: '1px solid #E6EAF0', borderRadius: '8px', padding: '10px 14px', backgroundColor: '#F8FAFC', marginTop: '6px' }}>
                  <button
                    type="button"
                    onClick={() => setShowEnSeo(!showEnSeo)}
                    style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', fontWeight: 600, color: '#334155', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Search size={14} color="#084B7A" />
                      English SEO & Search Preview Settings
                    </span>
                    <span>{showEnSeo ? '▲ Hide' : '▼ Expand'}</span>
                  </button>

                  {showEnSeo && (
                    <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #E6EAF0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ padding: '8px 10px', backgroundColor: '#FFFFFF', border: '1px solid #E6EAF0', borderRadius: '6px' }}>
                        <div style={{ fontSize: '10px', color: '#047857', fontFamily: 'monospace' }}>
                          https://studykarnataka.com/study-notes/{enSlug || 'url-slug'}
                        </div>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#1E40AF', marginTop: '2px' }}>
                          {enMetaTitle || enTitle || 'English Title Placeholder'} | Study Karnataka
                        </div>
                        <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                          {enMetaDescription || enSummary || 'English meta description snippet...'}
                        </div>
                      </div>

                      <FormField label="English Meta Title (SEO)">
                        <Input
                          value={enMetaTitle}
                          onChange={(e) => {
                            setEnMetaTitle(e.target.value);
                            markUnsaved();
                          }}
                          placeholder="Optimized meta title for search engines"
                          style={{ height: '38px' }}
                        />
                      </FormField>

                      <FormField label="English Meta Description (SEO)">
                        <Textarea
                          value={enMetaDescription}
                          onChange={(e) => {
                            setEnMetaDescription(e.target.value);
                            markUnsaved();
                          }}
                          rows={2}
                          placeholder="Compelling description..."
                          style={{ minHeight: '50px' }}
                        />
                      </FormField>
                    </div>
                  )}
                </div>

                {/* Locale Workflow Action Button */}
                {isEditing && (
                  <div style={{ paddingTop: '10px', marginTop: '10px', borderTop: '1px solid #E6EAF0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {(enStatus === 'DRAFT' || enStatus === 'CHANGES_REQUESTED') && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleReviewSubmission('en')}
                        leftIcon={<Send size={13} />}
                      >
                        Submit English for Review
                      </Button>
                    )}
                    {enRevId && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/study-materials/${studyMaterialId}/locales/en/revisions/${enRevId}/preview`)}
                        leftIcon={<Eye size={13} />}
                      >
                        Preview English Note
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* KANNADA LOCALE CARD */}
          {(activeTab === 'kn' || isSplitView) && (
            <Card style={{ borderTop: '4px solid #047857', padding: '16px', borderRadius: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E6EAF0', paddingBottom: '10px', marginBottom: '14px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '16px' }}>🇮🇳</span>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#111827' }}>ಕನ್ನಡ ಆವೃತ್ತಿಯ ಕರಡು ಪಠ್ಯ</h3>
                    <Badge label={`Rev #${knRevNumber}`} variant="neutral" />
                  </div>
                  <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                    <Badge label={knTitle ? 'Content Ready' : 'Incomplete'} variant={knTitle ? 'success' : 'neutral'} />
                    <Badge label={knMetaTitle ? 'SEO Ready' : 'Missing SEO'} variant={knMetaTitle ? 'info' : 'neutral'} />
                  </div>
                </div>
                <div>{renderStatusBadge(knStatus)}</div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <FormField label="Kannada Title (ಕನ್ನಡ ಶೀರ್ಷಿಕೆ)" required>
                  <Input
                    value={knTitle}
                    onChange={(e) => {
                      setKnTitle(e.target.value);
                      if (!knSlug) setKnSlug(e.target.value.toLowerCase().replace(/[\s_]+/g, '-'));
                      markUnsaved();
                    }}
                    placeholder="ಉದಾ. ಕರ್ನಾಟಕದ ಆಧುನಿಕ ಇತಿಹಾಸ"
                    required
                    style={{ height: '40px', fontFamily: "'Noto Sans Kannada', sans-serif" }}
                  />
                </FormField>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <FormField label="Kannada Short Title">
                    <Input
                      value={knShortTitle}
                      onChange={(e) => {
                        setKnShortTitle(e.target.value);
                        markUnsaved();
                      }}
                      placeholder="ಸಣ್ಣ ಶೀರ್ಷಿಕೆ"
                      style={{ height: '40px', fontFamily: "'Noto Sans Kannada', sans-serif" }}
                    />
                  </FormField>
                  <FormField label="Kannada URL Slug">
                    <Input
                      value={knSlug}
                      onChange={(e) => {
                        setKnSlug(e.target.value.toLowerCase().replace(/[\s_]+/g, '-'));
                        markUnsaved();
                      }}
                      placeholder="karnataka-adhunika-itihasa"
                      style={{ height: '40px' }}
                    />
                  </FormField>
                </div>

                <FormField label="Kannada Summary (ಸಾರಾಂಶ)">
                  <Textarea
                    value={knSummary}
                    onChange={(e) => {
                      setKnSummary(e.target.value);
                      markUnsaved();
                    }}
                    rows={2}
                    placeholder="ಕನ್ನಡದಲ್ಲಿ ಕಿರು ಸಾರಾಂಶ ಬರೆಯಿರಿ..."
                    style={{ minHeight: '60px', fontFamily: "'Noto Sans Kannada', sans-serif" }}
                  />
                </FormField>

                {/* Tiptap Structured Editor */}
                <FormField label="Kannada Structured Content Editor">
                  <TiptapEditor
                    content={knContentJson}
                    onChange={(json, plainText) => {
                      setKnContentJson(json);
                      setKnPlainText(plainText);
                      markUnsaved();
                    }}
                    language="kn"
                    placeholder="ಕನ್ನಡ ಅಧ್ಯಯನ ವಿಷಯವನ್ನು ಇಲ್ಲಿ ಬರೆಯಲು ಪ್ರಾರಂಭಿಸಿ…"
                    autosaveStatus={autosaveStatus}
                    lastSavedAt={lastSavedAt}
                  />
                </FormField>

                {/* Compact Kannada SEO Accordion */}
                <div style={{ border: '1px solid #E6EAF0', borderRadius: '8px', padding: '10px 14px', backgroundColor: '#F8FAFC', marginTop: '6px' }}>
                  <button
                    type="button"
                    onClick={() => setShowKnSeo(!showKnSeo)}
                    style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', fontWeight: 600, color: '#334155', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Search size={14} color="#047857" />
                      Kannada SEO & Search Preview Settings
                    </span>
                    <span>{showKnSeo ? '▲ Hide' : '▼ Expand'}</span>
                  </button>

                  {showKnSeo && (
                    <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #E6EAF0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ padding: '8px 10px', backgroundColor: '#FFFFFF', border: '1px solid #E6EAF0', borderRadius: '6px' }}>
                        <div style={{ fontSize: '10px', color: '#047857', fontFamily: 'monospace' }}>
                          https://studykarnataka.com/kn/study-notes/{knSlug || 'url-slug'}
                        </div>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#1E40AF', marginTop: '2px', fontFamily: "'Noto Sans Kannada', sans-serif" }}>
                          {knMetaTitle || knTitle || 'ಕನ್ನಡ ಶೀರ್ಷಿಕೆ'} | Study Karnataka
                        </div>
                        <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px', fontFamily: "'Noto Sans Kannada', sans-serif" }}>
                          {knMetaDescription || knSummary || 'ಗೂಗಲ್ ಹುಡುಕಾಟದಲ್ಲಿ ಕಾಣಿಸಿಕೊಳ್ಳುವ ವಿವರಣೆ...'}
                        </div>
                      </div>

                      <FormField label="Kannada Meta Title (SEO)">
                        <Input
                          value={knMetaTitle}
                          onChange={(e) => {
                            setKnMetaTitle(e.target.value);
                            markUnsaved();
                          }}
                          placeholder="ಹುಡುಕಾಟಕ್ಕಾಗಿ ಶೀರ್ಷಿಕೆ"
                          style={{ height: '38px', fontFamily: "'Noto Sans Kannada', sans-serif" }}
                        />
                      </FormField>

                      <FormField label="Kannada Meta Description (SEO)">
                        <Textarea
                          value={knMetaDescription}
                          onChange={(e) => {
                            setKnMetaDescription(e.target.value);
                            markUnsaved();
                          }}
                          rows={2}
                          placeholder="ವಿವರವಾದ ಸಾರಾಂಶ ಬರೆಯಿರಿ..."
                          style={{ minHeight: '50px', fontFamily: "'Noto Sans Kannada', sans-serif" }}
                        />
                      </FormField>
                    </div>
                  )}
                </div>

                {/* Locale Workflow Action Button */}
                {isEditing && (
                  <div style={{ paddingTop: '10px', marginTop: '10px', borderTop: '1px solid #E6EAF0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {(knStatus === 'DRAFT' || knStatus === 'CHANGES_REQUESTED') && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleReviewSubmission('kn')}
                        leftIcon={<Send size={13} />}
                      >
                        Submit Kannada for Review
                      </Button>
                    )}
                    {knRevId && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/study-materials/${studyMaterialId}/locales/kn/revisions/${knRevId}/preview`)}
                        leftIcon={<Eye size={13} />}
                      >
                        Preview Kannada Note
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>

        {/* Compact Academic Mapping Card (Collapsible) */}
        <Card style={{ padding: '14px 18px', borderRadius: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Layers size={16} color="#084B7A" />
                <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#111827', margin: 0 }}>Academic Mapping</h3>
                <span style={{ fontSize: '10px', color: '#64748B', backgroundColor: '#F1F5F9', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>Optional</span>
                {categoryId && (
                  <span style={{ fontSize: '11px', color: '#047857', backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>
                    Mapped
                  </span>
                )}
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsTaxonomyExpanded(!isTaxonomyExpanded)}
            >
              {isTaxonomyExpanded ? 'Collapse' : categoryId ? 'Edit Mapping' : '+ Add Mapping'}
            </Button>
          </div>

          {isTaxonomyExpanded && (
            <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #F1F5F9' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <FormField label="Category & Subcategory">
                  <Select
                    value={subcategoryId && categoryId ? `sub:${subcategoryId}:${categoryId}` : categoryId ? `cat:${categoryId}` : ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!val) {
                        setCategoryId('');
                        setSubcategoryId('');
                      } else if (val.startsWith('sub:')) {
                        const parts = val.split(':');
                        const sId = parts[1];
                        const cId = parts[2];
                        setCategoryId(cId);
                        setSubcategoryId(sId);
                      } else if (val.startsWith('cat:')) {
                        const cId = val.replace('cat:', '');
                        setCategoryId(cId);
                        setSubcategoryId('');
                      }
                      markUnsaved();
                    }}
                    options={mergedCategorySubcategoryOptions}
                    style={{ height: '38px' }}
                  />
                </FormField>

                <FormField label="Topic">
                  <Select
                    value={topicId}
                    disabled={!subcategoryId}
                    onChange={(e) => {
                      setTopicId(e.target.value);
                      markUnsaved();
                    }}
                    options={[
                      { value: '', label: 'Select Topic...' },
                      ...topics.map((t) => ({ value: t.id, label: `${t.nameEn} (${t.nameKn})` })),
                    ]}
                    style={{ height: '38px' }}
                  />
                </FormField>

                <FormField label="Knowledge Area">
                  <Select
                    value={knowledgeAreaId}
                    disabled={!topicId}
                    onChange={(e) => {
                      setKnowledgeAreaId(e.target.value);
                      markUnsaved();
                    }}
                    options={[
                      { value: '', label: 'None (Optional)' },
                      ...knowledgeAreas.map((k) => ({ value: k.id, label: `${k.nameEn} (${k.nameKn})` })),
                    ]}
                    style={{ height: '38px' }}
                  />
                </FormField>
              </div>
              {(categoryId || subcategoryId || topicId) && (
                <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setCategoryId('');
                      setSubcategoryId('');
                      setTopicId('');
                      setKnowledgeAreaId('');
                      markUnsaved();
                    }}
                  >
                    Clear Mapping
                  </Button>
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Compact Access & Monetization Card */}
        <Card style={{ borderTop: '4px solid #8B5CF6', padding: '14px 18px', borderRadius: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E6EAF0', paddingBottom: '10px', marginBottom: '12px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Coins size={18} color="#8B5CF6" />
                Access & Monetization Configuration
              </h3>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleOpenAccessPreviewSim}
                  leftIcon={<Eye size={13} color="#8B5CF6" />}
                >
                  Preview Access
                </Button>
              )}
              <Badge
                label={accessType === 'FREE' ? 'Free' : accessType === 'PAID' ? 'Paid' : 'Freemium'}
                variant={accessType === 'FREE' ? 'success' : accessType === 'PAID' ? 'error' : 'warning'}
              />
              <button
                type="button"
                onClick={() => setIsAccessExpanded(!isAccessExpanded)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', padding: '4px' }}
              >
                {isAccessExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>
          </div>

          {isAccessExpanded && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Selectable Commercial Access Option Cards in Compact Row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                {/* COMPLETELY FREE */}
                <div
                  onClick={() => {
                    setAccessType('FREE');
                    markUnsaved();
                  }}
                  style={{
                    border: accessType === 'FREE' ? '2px solid #10B981' : '1px solid #E2E8F0',
                    backgroundColor: accessType === 'FREE' ? '#ECFDF5' : '#FFFFFF',
                    borderRadius: '8px',
                    padding: '10px 14px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '22px', height: '22px', borderRadius: '50%', backgroundColor: accessType === 'FREE' ? '#10B981' : '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Globe size={12} color={accessType === 'FREE' ? '#FFFFFF' : '#64748B'} />
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '13px', color: '#065F46' }}>Completely Free</div>
                  </div>
                </div>

                {/* COMPLETELY PAID */}
                <div
                  onClick={() => {
                    setAccessType('PAID');
                    markUnsaved();
                  }}
                  style={{
                    border: accessType === 'PAID' ? '2px solid #EF2323' : '1px solid #E2E8F0',
                    backgroundColor: accessType === 'PAID' ? '#FEF2F2' : '#FFFFFF',
                    borderRadius: '8px',
                    padding: '10px 14px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '22px', height: '22px', borderRadius: '50%', backgroundColor: accessType === 'PAID' ? '#EF2323' : '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Lock size={12} color={accessType === 'PAID' ? '#FFFFFF' : '#64748B'} />
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '13px', color: '#991B1B' }}>Completely Paid</div>
                  </div>
                </div>

                {/* FREEMIUM */}
                <div
                  onClick={() => {
                    setAccessType('FREEMIUM');
                    markUnsaved();
                  }}
                  style={{
                    border: accessType === 'FREEMIUM' ? '2px solid #F59E0B' : '1px solid #E2E8F0',
                    backgroundColor: accessType === 'FREEMIUM' ? '#FFFBEB' : '#FFFFFF',
                    borderRadius: '8px',
                    padding: '10px 14px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '22px', height: '22px', borderRadius: '50%', backgroundColor: accessType === 'FREEMIUM' ? '#F59E0B' : '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Sliders size={12} color={accessType === 'FREEMIUM' ? '#FFFFFF' : '#64748B'} />
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '13px', color: '#92400E' }}>Freemium Preview</div>
                  </div>
                </div>
              </div>

              {/* READ-ONLY ENTITLEMENT METADATA */}
              {(accessType === 'PAID' || accessType === 'FREEMIUM') && (
                <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ShieldCheck size={16} color="#8B5CF6" />
                    <span style={{ fontSize: '12px', color: '#334155' }}>
                      Entitlement Key: <code style={{ fontFamily: 'monospace', color: '#0F172A', fontWeight: 600 }}>{entitlementKey || `STUDY_MATERIAL:${studyMaterialId || 'AUTO'}:FULL`}</code>
                    </span>
                  </div>
                  <Badge label="Server Managed" variant="neutral" />
                </div>
              )}

              {/* FREEMIUM PREVIEW BOUNDARY CONFIGURATION PANELS */}
              {accessType === 'FREEMIUM' && (
                <div style={{ display: 'grid', gridTemplateColumns: isDesktop ? '1fr 1fr' : '1fr', gap: '12px' }}>
                  {/* ENGLISH PREVIEW BOUNDARY PANEL */}
                  <div style={{ border: '1px solid #DCE6EE', borderRadius: '8px', padding: '12px', backgroundColor: '#F8FAFC' }}>
                    <div style={{ fontWeight: 700, fontSize: '13px', color: '#084B7A', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '10px', background: '#EAF3F9', color: '#084B7A', padding: '2px 5px', borderRadius: '4px', fontWeight: 700 }}>EN</span> English Preview Boundary
                    </div>

                    <FormField label="Free Preview Ends After Section">
                      <Select
                        value={previewEndNodeIdEn}
                        onChange={(e) => {
                          setPreviewEndNodeIdEn(e.target.value);
                          markUnsaved();
                        }}
                        options={[
                          { value: '', label: 'Select Boundary Node...' },
                          ...enOutline.map((item: any) => ({
                            value: item.nodeId,
                            label: `${item.label} (${item.location})`,
                          })),
                        ]}
                        style={{ height: '38px' }}
                      />
                    </FormField>

                    {/* WORD STATISTICS */}
                    <div style={{ marginTop: '8px', padding: '8px', backgroundColor: '#FFFFFF', borderRadius: '6px', border: '1px solid #DCE6EE', display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: '#10B981' }}>{enStats.freeWordCount}</div>
                        <div style={{ fontSize: '10px', color: '#64748B' }}>Free Words</div>
                      </div>
                      <div style={{ borderLeft: '1px solid #E2E8F0' }} />
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: '#EF2323' }}>{enStats.lockedWordCount}</div>
                        <div style={{ fontSize: '10px', color: '#64748B' }}>Locked Words</div>
                      </div>
                      <div style={{ borderLeft: '1px solid #E2E8F0' }} />
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: '#084B7A' }}>{enStats.freePercentage}%</div>
                        <div style={{ fontSize: '10px', color: '#64748B' }}>Free Ratio</div>
                      </div>
                    </div>
                  </div>

                  {/* KANNADA PREVIEW BOUNDARY PANEL */}
                  <div style={{ border: '1px solid #DCE6EE', borderRadius: '8px', padding: '12px', backgroundColor: '#F8FAFC' }}>
                    <div style={{ fontWeight: 700, fontSize: '13px', color: '#084B7A', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '10px', background: '#EAF3F9', color: '#084B7A', padding: '2px 5px', borderRadius: '4px', fontWeight: 700 }}>KN</span> ಕನ್ನಡ ಉಚಿತ ಮುನ್ನೋಟದ ಗಡಿ
                    </div>

                    <FormField label="ಉಚಿತ ಮುನ್ನೋಟ ಕೊನೆಗೊಳ್ಳುವ ವಿಭಾಗ">
                      <Select
                        value={previewEndNodeIdKn}
                        onChange={(e) => {
                          setPreviewEndNodeIdKn(e.target.value);
                          markUnsaved();
                        }}
                        options={[
                          { value: '', label: 'ವಿಭಾಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ...' },
                          ...knOutline.map((item: any) => ({
                            value: item.nodeId,
                            label: `${item.label} (${item.location})`,
                          })),
                        ]}
                        style={{ height: '38px' }}
                      />
                    </FormField>

                    {/* WORD STATISTICS */}
                    <div style={{ marginTop: '8px', padding: '8px', backgroundColor: '#FFFFFF', borderRadius: '6px', border: '1px solid #DCE6EE', display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: '#10B981' }}>{knStats.freeWordCount}</div>
                        <div style={{ fontSize: '10px', color: '#64748B' }}>Free Words</div>
                      </div>
                      <div style={{ borderLeft: '1px solid #E2E8F0' }} />
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: '#EF2323' }}>{knStats.lockedWordCount}</div>
                        <div style={{ fontSize: '10px', color: '#64748B' }}>Locked Words</div>
                      </div>
                      <div style={{ borderLeft: '1px solid #E2E8F0' }} />
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: '#059669' }}>{knStats.freePercentage}%</div>
                        <div style={{ fontSize: '10px', color: '#64748B' }}>Free Ratio</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* PAYWALL MESSAGING INPUTS FOR PAID AND FREEMIUM */}
              {(accessType === 'PAID' || accessType === 'FREEMIUM') && (
                <div style={{ border: '1px solid #E2E8F0', borderRadius: '8px', padding: '12px', backgroundColor: '#F8FAFC' }}>
                  <div style={{ fontWeight: 700, fontSize: '12px', color: '#334155', marginBottom: '8px' }}>
                    Localized Paywall Messaging
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: isDesktop ? '1fr 1fr' : '1fr', gap: '10px' }}>
                    <div>
                      <FormField label="English Paywall Title">
                        <Input
                          value={paywallTitleEn}
                          onChange={(e) => {
                            setPaywallTitleEn(e.target.value);
                            markUnsaved();
                          }}
                          placeholder="Unlock Full English Content"
                          style={{ height: '38px' }}
                        />
                      </FormField>
                      <FormField label="English Paywall Message">
                        <Textarea
                          value={paywallMessageEn}
                          onChange={(e) => {
                            setPaywallMessageEn(e.target.value);
                            markUnsaved();
                          }}
                          rows={2}
                          placeholder="Access complete English study material..."
                          style={{ minHeight: '50px' }}
                        />
                      </FormField>
                    </div>

                    <div>
                      <FormField label="Kannada Paywall Title">
                        <Input
                          value={paywallTitleKn}
                          onChange={(e) => {
                            setPaywallTitleKn(e.target.value);
                            markUnsaved();
                          }}
                          placeholder="ಸಂಪೂರ್ಣ ಕನ್ನಡ ವಿಷಯವನ್ನು ವೀಕ್ಷಿಸಿ"
                          style={{ height: '38px', fontFamily: "'Noto Sans Kannada', sans-serif" }}
                        />
                      </FormField>
                      <FormField label="Kannada Paywall Message">
                        <Textarea
                          value={paywallMessageKn}
                          onChange={(e) => {
                            setPaywallMessageKn(e.target.value);
                            markUnsaved();
                          }}
                          rows={2}
                          placeholder="ಸಂಪೂರ್ಣ ವಿಷಯವನ್ನು ಓದಲು ಪ್ರವೇಶ ಪಡೆಯಿರಿ..."
                          style={{ minHeight: '50px', fontFamily: "'Noto Sans Kannada', sans-serif" }}
                        />
                      </FormField>
                    </div>
                  </div>
                </div>
              )}

              {/* FUTURE LEARNING SAMPLES SETTINGS */}
              <div style={{ border: '1px solid #E2E8F0', borderRadius: '8px', padding: '12px', backgroundColor: '#FAFAFA' }}>
                <div style={{ fontWeight: 700, fontSize: '12px', color: '#334155', marginBottom: '8px' }}>
                  Future Learning Sample Limits
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                  <FormField label="Free MCQ Samples (0–50)">
                    <Input
                      type="number"
                      min={0}
                      max={50}
                      value={freeMcqSampleCount}
                      onChange={(e) => {
                        setFreeMcqSampleCount(Math.min(50, Math.max(0, parseInt(e.target.value) || 0)));
                        markUnsaved();
                      }}
                      style={{ height: '38px' }}
                    />
                  </FormField>

                  <FormField label="Free Quick Revision Cards (0–50)">
                    <Input
                      type="number"
                      min={0}
                      max={50}
                      value={freeQuickRevisionSampleCount}
                      onChange={(e) => {
                        setFreeQuickRevisionSampleCount(Math.min(50, Math.max(0, parseInt(e.target.value) || 0)));
                        markUnsaved();
                      }}
                      style={{ height: '38px' }}
                    />
                  </FormField>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Compact Related Practice & MCQs Card */}
        <Card style={{ backgroundColor: '#FAF9FF', border: '1px solid #E2E8F0', padding: '14px 18px', borderRadius: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: '#1E1B4B', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <HelpCircle size={16} color="#6366F1" />
                Related Practice & MCQs
              </h3>
            </div>
            <Badge label="MCQ Module Deferred" variant="neutral" />
          </div>
        </Card>

        {/* Sticky Bottom Action Bar */}
        <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 40, backgroundColor: '#FFFFFF', borderTop: '1px solid #E6EAF0', padding: '10px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 -4px 12px rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span>Material ID: <strong style={{ color: '#111827', fontFamily: 'monospace' }}>{code || 'Auto-generated'}</strong></span>
            <span>•</span>
            <span>Access: <strong style={{ color: accessType === 'FREE' ? '#059669' : accessType === 'PAID' ? '#DC2626' : '#D97706' }}>{accessType}</strong></span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Button type="button" variant="outline" size="sm" onClick={() => navigate('/study-materials')}>
              Cancel
            </Button>

            <Button type="submit" size="sm" isLoading={isLoading} leftIcon={<Save size={14} />}>
              {isEditing ? 'Save Revision' : 'Create Material Draft'}
            </Button>
          </div>
        </div>
      </form>

      {/* ACCESS PREVIEW SIMULATOR MODAL */}
      {showAccessPreviewModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', width: '100%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto', padding: '20px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '12px', marginBottom: '14px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Eye size={18} color="#8B5CF6" />
                  Access Preview Simulator
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAccessPreviewModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', fontSize: '16px' }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
              <FormField label="Simulate User Role / State">
                <Select
                  value={previewModeSim}
                  onChange={(e) => {
                    setPreviewModeSim(e.target.value as any);
                    fetchPreviewSim(e.target.value, previewLangSim);
                  }}
                  options={[
                    { value: 'ANONYMOUS_VISITOR', label: 'Anonymous Visitor (Unauthenticated)' },
                    { value: 'FREE_USER', label: 'Registered Free User (No Entitlement)' },
                    { value: 'ENTITLED_USER', label: 'Entitled User (Active Subscription)' },
                    { value: 'FULL_ADMIN_PREVIEW', label: 'Super Admin Full Content Preview' },
                  ]}
                  style={{ height: '38px' }}
                />
              </FormField>

              <FormField label="Target Language">
                <Select
                  value={previewLangSim}
                  onChange={(e) => {
                    const l = e.target.value as 'en' | 'kn';
                    setPreviewLangSim(l);
                    fetchPreviewSim(previewModeSim, l);
                  }}
                  options={[
                    { value: 'en', label: '🇬🇧 English' },
                    { value: 'kn', label: '🇮🇳 Kannada' },
                  ]}
                  style={{ height: '38px' }}
                />
              </FormField>
            </div>

            {/* SIMULATED API RESPONSE PREVIEW */}
            <div style={{ border: '1px solid #E2E8F0', borderRadius: '8px', padding: '14px', backgroundColor: '#F8FAFC' }}>
              {isPreviewSimLoading ? (
                <LoadingSpinner />
              ) : previewSimResult ? (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <Badge label={`Type: ${previewSimResult.accessResult?.accessType}`} variant="info" />
                      <Badge label={`State: ${previewSimResult.accessResult?.accessState}`} variant={previewSimResult.accessResult?.accessState === 'FULL_ACCESS' || previewSimResult.accessResult?.accessState === 'FREE_ACCESS' ? 'success' : 'error'} />
                    </div>
                    <span style={{ fontSize: '11px', color: '#64748B' }}>
                      Entitled: <strong>{previewSimResult.accessResult?.entitled ? 'YES' : 'NO'}</strong>
                    </span>
                  </div>

                  {previewSimResult.accessResult?.paywall && (
                    <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: '6px', padding: '10px', marginBottom: '10px', color: '#991B1B' }}>
                      <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '2px' }}>
                        🔒 {previewSimResult.accessResult.paywall.title}
                      </div>
                      <div style={{ fontSize: '11px' }}>{previewSimResult.accessResult.paywall.message}</div>
                    </div>
                  )}

                  <pre style={{ backgroundColor: '#0F172A', color: '#38BDF8', padding: '10px', borderRadius: '6px', fontSize: '11px', overflowX: 'auto', maxHeight: '180px' }}>
                    {JSON.stringify(previewSimResult.accessResult?.freeContentJson || previewSimResult.accessResult?.fullContentJson || { note: 'No protected body content returned.' }, null, 2)}
                  </pre>
                </div>
              ) : (
                <div style={{ textAlign: 'center', color: '#64748B', fontSize: '12px', padding: '16px' }}>
                  Click below to load simulated access response.
                </div>
              )}
            </div>

            <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="button" size="sm" onClick={() => setShowAccessPreviewModal(false)}>
                Close Simulator
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudyMaterialFormPage;
