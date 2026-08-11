import React, { useState, useEffect } from 'react';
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
  const [version, setVersion] = useState<number | undefined>(undefined);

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
  const [enSocialTitle, setEnSocialTitle] = useState('');
  const [enSocialDescription, setEnSocialDescription] = useState('');
  const [enCanonicalUrl, setEnCanonicalUrl] = useState('');
  const [enRobotsIndex, setEnRobotsIndex] = useState(true);
  const [enRobotsFollow, setEnRobotsFollow] = useState(true);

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
  const [knSocialTitle, setKnSocialTitle] = useState('');
  const [knSocialDescription, setKnSocialDescription] = useState('');
  const [knCanonicalUrl, setKnCanonicalUrl] = useState('');
  const [knRobotsIndex, setKnRobotsIndex] = useState(true);
  const [knRobotsFollow, setKnRobotsFollow] = useState(true);

  // Taxonomy Mapping State
  const [categoryId, setCategoryId] = useState('');
  const [subcategoryId, setSubcategoryId] = useState('');
  const [topicId, setTopicId] = useState('');
  const [knowledgeAreaId, setKnowledgeAreaId] = useState('');
  const [isTaxonomyExpanded, setIsTaxonomyExpanded] = useState(false);

  // Taxonomy Options
  const [categories, setCategories] = useState<AcademicCategory[]>([]);
  const [subcategories, setSubcategories] = useState<AcademicSubcategory[]>([]);
  const [topics, setTopics] = useState<AcademicTopic[]>([]);
  const [knowledgeAreas, setKnowledgeAreas] = useState<AcademicKnowledgeArea[]>([]);

  // SEO Accordion toggle state
  const [showEnSeo, setShowEnSeo] = useState(false);
  const [showKnSeo, setShowKnSeo] = useState(false);

  // Prompt 9 — Access Control & Monetization State
  const [accessType, setAccessType] = useState<'FREE' | 'PAID' | 'FREEMIUM'>('FREE');
  const [entitlementKey, setEntitlementKey] = useState<string>('');
  const [paywallTitleEn, setPaywallTitleEn] = useState('Unlock Full English Content');
  const [paywallMessageEn, setPaywallMessageEn] = useState('Access complete English study material with Study Karnataka entitlement.');
  const [paywallTitleKn, setPaywallTitleKn] = useState('ಸಂಪೂರ್ಣ ಕನ್ನಡ ವಿಷಯವನ್ನು ವೀಕ್ಷಿಸಿ');
  const [paywallMessageKn, setPaywallMessageKn] = useState('ಅಧ್ಯಯನ ಕರ್ನಾಟಕ ಚಂದಾದಾರಿಕೆಯೊಂದಿಗೆ ಸಂಪೂರ್ಣ ವಿಷಯವನ್ನು ಓದಿ.');
  const [previewEndNodeIdEn, setPreviewEndNodeIdEn] = useState<string>('');
  const [previewEndNodeIdKn, setPreviewEndNodeIdKn] = useState<string>('');
  const [freeMcqSampleCount, setFreeMcqSampleCount] = useState<number>(0);
  const [freeQuickRevisionSampleCount, setFreeQuickRevisionSampleCount] = useState<number>(0);

  // Access Preview Simulator Modal State
  const [showAccessPreviewModal, setShowAccessPreviewModal] = useState(false);
  const [previewModeSim, setPreviewModeSim] = useState<'ANONYMOUS_VISITOR' | 'FREE_USER' | 'ENTITLED_USER' | 'FULL_ADMIN_PREVIEW'>('ANONYMOUS_VISITOR');
  const [previewLangSim, setPreviewLangSim] = useState<'en' | 'kn'>('en');
  const [previewSimResult, setPreviewSimResult] = useState<any>(null);
  const [isPreviewSimLoading, setIsPreviewSimLoading] = useState(false);

  // Helper function to extract document outline
  const extractOutlineFromContent = (contentJson: any) => {
    if (!contentJson || typeof contentJson !== 'object' || !Array.isArray(contentJson.content)) return [];
    let wordOffset = 0;
    return contentJson.content.map((node: any, idx: number) => {
      const type = node.type || 'paragraph';
      const text = (function getText(n: any): string {
        if (!n) return '';
        if (typeof n.text === 'string') return n.text;
        if (Array.isArray(n.content)) return n.content.map(getText).join(' ');
        return '';
      })(node).trim();

      const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
      const label = type === 'heading' ? `H${node.attrs?.level || 1}: ${text || 'Heading'}` : `${type.charAt(0).toUpperCase() + type.slice(1)}: ${text.slice(0, 40) || 'Block'}`;
      const location = `Block #${idx + 1} (${words} words)`;
      const nodeId = node.attrs?.nodeId || `node_${idx + 1}`;
      wordOffset += words;
      return { nodeId, type, label, location, totalWords: words };
    });
  };

  const enOutline = extractOutlineFromContent(enContentJson);
  const knOutline = extractOutlineFromContent(knContentJson);

  // Helper function to compute word stats
  const calculateWordStats = (contentJson: any, boundaryNodeId?: string) => {
    if (!contentJson || !Array.isArray(contentJson.content)) {
      return { freeWordCount: 0, lockedWordCount: 0, freePercentage: 0 };
    }
    let freeWords = 0;
    let lockedWords = 0;
    let pastBoundary = false;

    for (const node of contentJson.content) {
      const text = (function getText(n: any): string {
        if (!n) return '';
        if (typeof n.text === 'string') return n.text;
        if (Array.isArray(n.content)) return n.content.map(getText).join(' ');
        return '';
      })(node).trim();
      const count = text ? text.split(/\s+/).filter(Boolean).length : 0;

      if (!pastBoundary) {
        freeWords += count;
        if (boundaryNodeId && node.attrs?.nodeId === boundaryNodeId) {
          pastBoundary = true;
        }
      } else {
        lockedWords += count;
      }
    }

    const total = freeWords + lockedWords;
    const pct = total > 0 ? Math.round((freeWords / total) * 100) : 0;
    return { freeWordCount: freeWords, lockedWordCount: lockedWords, freePercentage: pct };
  };

  const enStats = calculateWordStats(enContentJson, previewEndNodeIdEn);
  const knStats = calculateWordStats(knContentJson, previewEndNodeIdKn);

  const fetchPreviewSim = async (mode: string, lang: 'en' | 'kn') => {
    if (!studyMaterialId) return;
    setIsPreviewSimLoading(true);
    try {
      const data = await StudyMaterialApi.getAccessPreview(studyMaterialId, mode, lang);
      setPreviewSimResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsPreviewSimLoading(false);
    }
  };

  const handleOpenAccessPreviewSim = () => {
    setShowAccessPreviewModal(true);
    fetchPreviewSim(previewModeSim, previewLangSim);
  };

  useEffect(() => {
    AcademicTaxonomyApi.getCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    if (categoryId) {
      AcademicTaxonomyApi.getSubcategories(categoryId).then(setSubcategories).catch(console.error);
    } else {
      setSubcategories([]);
    }
  }, [categoryId]);

  useEffect(() => {
    if (subcategoryId) {
      AcademicTaxonomyApi.getTopics(subcategoryId).then(setTopics).catch(console.error);
    } else {
      setTopics([]);
    }
  }, [subcategoryId]);

  useEffect(() => {
    if (topicId) {
      AcademicTaxonomyApi.getKnowledgeAreas(topicId).then(setKnowledgeAreas).catch(console.error);
    } else {
      setKnowledgeAreas([]);
    }
  }, [topicId]);

  useEffect(() => {
    if (isEditing && studyMaterialId) {
      setIsLoading(true);
      StudyMaterialApi.getStudyMaterialById(studyMaterialId)
        .then((detail) => {
          setCode(detail.code);
          setContentType(detail.contentType);
          setVersion(detail.version);

          if (detail.englishRevision) {
            const rev = detail.englishRevision;
            setEnRevId(rev.id);
            setEnRevNumber(rev.revisionNumber);
            setEnStatus(rev.status as any);
            setEnTitle(rev.title || '');
            setEnShortTitle(rev.shortTitle || '');
            setEnSlug(rev.slug || '');
            setEnSummary(rev.summary || '');
            setEnContentJson(rev.contentJson || null);
            setEnPlainText(rev.plainTextContent || '');
            setEnMetaTitle(rev.metaTitle || '');
            setEnMetaDescription(rev.metaDescription || '');
            setEnSocialTitle(rev.socialTitle || '');
            setEnSocialDescription(rev.socialDescription || '');
            setEnCanonicalUrl(rev.canonicalUrl || '');
            setEnRobotsIndex(rev.robotsIndex);
            setEnRobotsFollow(rev.robotsFollow);
          } else if (detail.englishLocale) {
            setEnTitle(detail.englishLocale.title || '');
            setEnShortTitle(detail.englishLocale.shortTitle || '');
            setEnSlug(detail.englishLocale.slug || '');
            setEnSummary(detail.englishLocale.summary || '');
          }

          if (detail.kannadaRevision) {
            const rev = detail.kannadaRevision;
            setKnRevId(rev.id);
            setKnRevNumber(rev.revisionNumber);
            setKnStatus(rev.status as any);
            setKnTitle(rev.title || '');
            setKnShortTitle(rev.shortTitle || '');
            setKnSlug(rev.slug || '');
            setKnSummary(rev.summary || '');
            setKnContentJson(rev.contentJson || null);
            setKnPlainText(rev.plainTextContent || '');
            setKnMetaTitle(rev.metaTitle || '');
            setKnMetaDescription(rev.metaDescription || '');
            setKnSocialTitle(rev.socialTitle || '');
            setKnSocialDescription(rev.socialDescription || '');
            setKnCanonicalUrl(rev.canonicalUrl || '');
            setKnRobotsIndex(rev.robotsIndex);
            setKnRobotsFollow(rev.robotsFollow);
          } else if (detail.kannadaLocale) {
            setKnTitle(detail.kannadaLocale.title || '');
            setKnShortTitle(detail.kannadaLocale.shortTitle || '');
            setKnSlug(detail.kannadaLocale.slug || '');
            setKnSummary(detail.kannadaLocale.summary || '');
          }

          if (detail.primaryMapping) {
            setCategoryId(detail.primaryMapping.categoryId);
            setSubcategoryId(detail.primaryMapping.subcategoryId);
            setTopicId(detail.primaryMapping.topicId);
            setKnowledgeAreaId(detail.primaryMapping.knowledgeAreaId || '');
            setIsTaxonomyExpanded(true);
          }

          // Fetch Access Policy & Monetization Settings
          StudyMaterialApi.getAccessPolicy(studyMaterialId)
            .then((policy) => {
              if (policy) {
                setAccessType(policy.accessType);
                setEntitlementKey(policy.entitlementKey);
                setFreeMcqSampleCount(policy.freeMcqSampleCount || 0);
                setFreeQuickRevisionSampleCount(policy.freeQuickRevisionSampleCount || 0);

                const enConfig = policy.previewConfigs?.find((c: any) => c.language === 'en');
                if (enConfig) {
                  if (enConfig.paywallTitle) setPaywallTitleEn(enConfig.paywallTitle);
                  if (enConfig.paywallMessage) setPaywallMessageEn(enConfig.paywallMessage);
                  if (enConfig.previewEndNodeId) setPreviewEndNodeIdEn(enConfig.previewEndNodeId);
                }

                const knConfig = policy.previewConfigs?.find((c: any) => c.language === 'kn');
                if (knConfig) {
                  if (knConfig.paywallTitle) setPaywallTitleKn(knConfig.paywallTitle);
                  if (knConfig.paywallMessage) setPaywallMessageKn(knConfig.paywallMessage);
                  if (knConfig.previewEndNodeId) setPreviewEndNodeIdKn(knConfig.previewEndNodeId);
                }
              }
            })
            .catch(console.error);
        })
        .catch((err) => setError(err.message))
        .finally(() => setIsLoading(false));
    }
  }, [isEditing, studyMaterialId]);

  // Debounced Autosave Effect
  useEffect(() => {
    if (!isEditing || !studyMaterialId) return;

    const timer = setTimeout(async () => {
      if (autosaveStatus === 'UNSAVED') {
        setAutosaveStatus('SAVING');
        try {
          if (enRevId && (enStatus === 'DRAFT' || enStatus === 'CHANGES_REQUESTED')) {
            await StudyMaterialApi.autosaveRevision(studyMaterialId, 'en', enRevId, {
              title: enTitle,
              shortTitle: enShortTitle,
              slug: enSlug,
              summary: enSummary,
              contentJson: enContentJson,
              plainTextContent: enPlainText,
              metaTitle: enMetaTitle,
              metaDescription: enMetaDescription,
              socialTitle: enSocialTitle,
              socialDescription: enSocialDescription,
              canonicalUrl: enCanonicalUrl,
              robotsIndex: enRobotsIndex,
              robotsFollow: enRobotsFollow,
            });
          }
          if (knRevId && (knStatus === 'DRAFT' || knStatus === 'CHANGES_REQUESTED')) {
            await StudyMaterialApi.autosaveRevision(studyMaterialId, 'kn', knRevId, {
              title: knTitle,
              shortTitle: knShortTitle,
              slug: knSlug,
              summary: knSummary,
              contentJson: knContentJson,
              plainTextContent: knPlainText,
              metaTitle: knMetaTitle,
              metaDescription: knMetaDescription,
              socialTitle: knSocialTitle,
              socialDescription: knSocialDescription,
              canonicalUrl: knCanonicalUrl,
              robotsIndex: knRobotsIndex,
              robotsFollow: knRobotsFollow,
            });
          }
          setAutosaveStatus('SAVED');
          setLastSavedAt(new Date().toLocaleTimeString());
        } catch (err) {
          console.error('Autosave failed:', err);
          setAutosaveStatus('FAILED');
        }
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [
    isEditing,
    studyMaterialId,
    autosaveStatus,
    enTitle, enShortTitle, enSlug, enSummary, enContentJson, enMetaTitle, enMetaDescription, enSocialTitle, enSocialDescription, enCanonicalUrl, enRobotsIndex, enRobotsFollow,
    knTitle, knShortTitle, knSlug, knSummary, knContentJson, knMetaTitle, knMetaDescription, knSocialTitle, knSocialDescription, knCanonicalUrl, knRobotsIndex, knRobotsFollow,
  ]);

  const markUnsaved = () => {
    if (autosaveStatus !== 'SAVING') {
      setAutosaveStatus('UNSAVED');
    }
  };

  const handleFullSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (isEditing && studyMaterialId) {
        await StudyMaterialApi.updateStudyMaterial(studyMaterialId, { contentType, version });
        if (enRevId) {
          await StudyMaterialApi.saveRevision(studyMaterialId, 'en', enRevId, {
            title: enTitle,
            shortTitle: enShortTitle,
            slug: enSlug,
            summary: enSummary,
            contentJson: enContentJson,
            plainTextContent: enPlainText,
            metaTitle: enMetaTitle,
            metaDescription: enMetaDescription,
            socialTitle: enSocialTitle,
            socialDescription: enSocialDescription,
            canonicalUrl: enCanonicalUrl,
            robotsIndex: enRobotsIndex,
            robotsFollow: enRobotsFollow,
          });
        }
        if (knRevId) {
          await StudyMaterialApi.saveRevision(studyMaterialId, 'kn', knRevId, {
            title: knTitle,
            shortTitle: knShortTitle,
            slug: knSlug,
            summary: knSummary,
            contentJson: knContentJson,
            plainTextContent: knPlainText,
            metaTitle: knMetaTitle,
            metaDescription: knMetaDescription,
            socialTitle: knSocialTitle,
            socialDescription: knSocialDescription,
            canonicalUrl: knCanonicalUrl,
            robotsIndex: knRobotsIndex,
            robotsFollow: knRobotsFollow,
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

        // Save Access Policy & Monetization Settings
        await StudyMaterialApi.updateAccessPolicy(studyMaterialId, {
          accessType,
          paywallTitleEn,
          paywallMessageEn,
          paywallTitleKn,
          paywallMessageKn,
          previewEndNodeIdEn: accessType === 'FREEMIUM' ? previewEndNodeIdEn : null,
          previewEndNodeIdKn: accessType === 'FREEMIUM' ? previewEndNodeIdKn : null,
          freeMcqSampleCount,
          freeQuickRevisionSampleCount,
        });

        setAutosaveStatus('SAVED');
        setLastSavedAt(new Date().toLocaleTimeString());
        navigate('/study-materials');
      } else {
        const created = await StudyMaterialApi.createStudyMaterial({
          contentType,
          initialEnglishLocale: enTitle
            ? {
                title: enTitle,
                shortTitle: enShortTitle || undefined,
                slug: enSlug || enTitle.toLowerCase().replace(/[\s_]+/g, '-'),
                summary: enSummary || undefined,
                contentJson: enContentJson,
              }
            : undefined,
          initialKannadaLocale: knTitle
            ? {
                title: knTitle,
                shortTitle: knShortTitle || undefined,
                slug: knSlug || knTitle.toLowerCase().replace(/[\s_]+/g, '-'),
                summary: knSummary || undefined,
                contentJson: knContentJson,
              }
            : undefined,
          taxonomyMapping:
            categoryId && subcategoryId && topicId
              ? {
                  categoryId,
                  subcategoryId,
                  topicId,
                  knowledgeAreaId: knowledgeAreaId || undefined,
                  isPrimary: true,
                }
              : undefined,
        });

        if (created?.id) {
          await StudyMaterialApi.updateAccessPolicy(created.id, {
            accessType,
            paywallTitleEn,
            paywallMessageEn,
            paywallTitleKn,
            paywallMessageKn,
            previewEndNodeIdEn: accessType === 'FREEMIUM' ? previewEndNodeIdEn : null,
            previewEndNodeIdKn: accessType === 'FREEMIUM' ? previewEndNodeIdKn : null,
            freeMcqSampleCount,
            freeQuickRevisionSampleCount,
          });
        }

        navigate('/study-materials');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save Study Material');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReviewSubmission = async (language: 'en' | 'kn') => {
    if (!studyMaterialId) return;
    const revId = language === 'en' ? enRevId : knRevId;
    if (!revId) {
      alert(`Please save draft before submitting ${language === 'en' ? 'English' : 'Kannada'} for review.`);
      return;
    }

    try {
      setIsLoading(true);
      await StudyMaterialApi.submitForReview(studyMaterialId, language, revId);
      if (language === 'en') setEnStatus('REVIEW_PENDING');
      else setKnStatus('REVIEW_PENDING');
      alert(`${language === 'en' ? 'English' : 'Kannada'} locale successfully submitted for editorial review!`);
    } catch (err: any) {
      alert(`Review Submission Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const renderStatusBadge = (status: StudyMaterialLocaleRevisionStatus) => {
    switch (status) {
      case 'DRAFT':
        return <Badge label="Draft" variant="neutral" />;
      case 'REVIEW_PENDING':
        return <Badge label="Review Pending" variant="warning" />;
      case 'CHANGES_REQUESTED':
        return <Badge label="Changes Requested" variant="error" />;
      case 'APPROVED':
        return <Badge label="Approved" variant="info" />;
      case 'PUBLISHED':
        return <Badge label="Published" variant="success" />;
      case 'ARCHIVED':
        return <Badge label="Archived" variant="neutral" />;
      default:
        return <Badge label={status} variant="neutral" />;
    }
  };

  if (isLoading && !code && isEditing) {
    return (
      <div style={{ textAlign: 'center', padding: '64px 0' }}>
        <LoadingSpinner size="lg" />
        <p style={{ marginTop: '16px', color: '#64748B' }}>Loading Study Material locale revision workspace...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', paddingBottom: '140px', minHeight: '100vh', backgroundColor: '#F7F8FC' }}>
      {/* A. Page Header with Compact Content Type Selector & Read-only Material ID */}
      <PageHeader
        title={isEditing ? `Edit Study Material` : 'Add Study Material'}
        subtitle="Bilingual structured rich-text content editor with competitive exam blocks & independent SEO"
        actions={
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
            {/* Draft Status Badge */}
            <Badge label={isEditing ? enStatus : 'Draft'} variant="neutral" />

            {/* Material ID (Read-only metadata when editing) */}
            {isEditing && code && (
              <div style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#F1F5F9', padding: '6px 12px', borderRadius: '8px', border: '1px solid #E2E8F0', color: '#475569' }}>
                <FileCode size={14} color="#64748B" />
                <span>Material ID: <strong style={{ color: '#0F172A', fontFamily: 'monospace' }}>{code}</strong></span>
              </div>
            )}

            {/* Autosave Status Indicator */}
            {isEditing && (
              <div style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', backgroundColor: '#FFFFFF', border: '1px solid #E6EAF0', color: '#475569' }}>
                {autosaveStatus === 'SAVING' && <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-500" />}
                {autosaveStatus === 'SAVED' && <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />}
                {autosaveStatus === 'UNSAVED' && <AlertCircle className="w-3.5 h-3.5 text-amber-500" />}
                {autosaveStatus === 'FAILED' && <AlertCircle className="w-3.5 h-3.5 text-rose-500" />}
                <span>
                  {autosaveStatus === 'SAVING' && 'Saving...'}
                  {autosaveStatus === 'SAVED' && `Saved at ${lastSavedAt || 'just now'}`}
                  {autosaveStatus === 'UNSAVED' && 'Unsaved Changes'}
                  {autosaveStatus === 'FAILED' && 'Autosave Failed'}
                  {autosaveStatus === 'IDLE' && 'Saved'}
                </span>
              </div>
            )}

            <Button variant="outline" onClick={() => navigate('/study-materials')} leftIcon={<ArrowLeft size={16} />}>
              Back to Content
            </Button>
          </div>
        }
      />

      {error && <ErrorState title="Save Operation Error" message={error} onRetry={() => setError(null)} />}

      <form onSubmit={handleFullSave} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

        {/* Responsive Language Switcher for Mobile / Tablet */}
        {!isDesktop && (
          <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #E6EAF0', paddingBottom: '8px' }}>
            <button
              type="button"
              onClick={() => setActiveTab('en')}
              style={{
                flex: 1,
                padding: '10px 16px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 600,
                backgroundColor: activeTab === 'en' ? '#EF2323' : '#FFFFFF',
                color: activeTab === 'en' ? '#FFFFFF' : '#475569',
                border: '1px solid #E6EAF0',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              <span>🇬🇧 English Workspace</span> {renderStatusBadge(enStatus)}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('kn')}
              style={{
                flex: 1,
                padding: '10px 16px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 600,
                backgroundColor: activeTab === 'kn' ? '#EF2323' : '#FFFFFF',
                color: activeTab === 'kn' ? '#FFFFFF' : '#475569',
                border: '1px solid #E6EAF0',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              <span>🇮🇳 Kannada Workspace</span> {renderStatusBadge(knStatus)}
            </button>
          </div>
        )}

        {/* B. Bilingual Authoring Workspace (50/50 Desktop Split) */}
        <div>
          <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Globe size={18} color="#EF2323" />
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#111827' }}>
              Bilingual Authoring Workspace
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: isDesktop ? '1fr 1fr' : '1fr', gap: '24px' }}>
            {/* ENGLISH LOCALE CARD */}
            {(isDesktop || activeTab === 'en') && (
              <Card style={{ borderTop: '4px solid #2563EB', padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E6EAF0', paddingBottom: '14px', marginBottom: '16px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '18px' }}>🇬🇧</span>
                      <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#111827' }}>English Workspace</h3>
                      <Badge label={`Rev #${enRevNumber}`} variant="neutral" />
                    </div>
                    <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                      <Badge label={enTitle ? 'Content Ready' : 'Incomplete'} variant={enTitle ? 'success' : 'neutral'} />
                      <Badge label={enMetaTitle ? 'SEO Ready' : 'Missing SEO'} variant={enMetaTitle ? 'info' : 'neutral'} />
                    </div>
                  </div>
                  <div>{renderStatusBadge(enStatus)}</div>
                </div>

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
                  />
                </FormField>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <FormField label="English Short Title">
                    <Input
                      value={enShortTitle}
                      onChange={(e) => {
                        setEnShortTitle(e.target.value);
                        markUnsaved();
                      }}
                      placeholder="Short title for cards"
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
                  />
                </FormField>

                {/* Tiptap Structured Editor */}
                <FormField label="English Structured Content Editor">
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

                {/* Independent English SEO Accordion */}
                <div style={{ border: '1px solid #E6EAF0', borderRadius: '10px', padding: '14px', backgroundColor: '#F8FAFC', marginTop: '20px' }}>
                  <button
                    type="button"
                    onClick={() => setShowEnSeo(!showEnSeo)}
                    style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', fontWeight: 600, color: '#334155', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Search size={16} color="#2563EB" />
                      English SEO & Search Preview Settings
                    </span>
                    <span>{showEnSeo ? '▲ Hide' : '▼ Expand'}</span>
                  </button>

                  {showEnSeo && (
                    <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #E6EAF0' }}>
                      <div style={{ padding: '12px', backgroundColor: '#FFFFFF', border: '1px solid #E6EAF0', borderRadius: '8px', marginBottom: '12px' }}>
                        <div style={{ fontSize: '11px', color: '#047857', fontFamily: 'monospace' }}>
                          https://studykarnataka.com/study-notes/{enSlug || 'url-slug'}
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: '#1E40AF', marginTop: '2px' }}>
                          {enMetaTitle || enTitle || 'English Title Placeholder'} | Study Karnataka
                        </div>
                        <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                          {enMetaDescription || enSummary || 'English meta description snippet will appear here in Google search results...'}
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
                          placeholder="Compelling 150-160 character description..."
                        />
                      </FormField>
                    </div>
                  )}
                </div>

                {/* Locale Workflow Action Button */}
                {isEditing && (
                  <div style={{ paddingTop: '14px', marginTop: '16px', borderTop: '1px solid #E6EAF0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {(enStatus === 'DRAFT' || enStatus === 'CHANGES_REQUESTED') && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleReviewSubmission('en')}
                        leftIcon={<Send size={14} />}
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
                        leftIcon={<Eye size={14} />}
                      >
                        Preview English Note
                      </Button>
                    )}
                  </div>
                )}
              </Card>
            )}

            {/* KANNADA LOCALE CARD */}
            {(isDesktop || activeTab === 'kn') && (
              <Card style={{ borderTop: '4px solid #059669', padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E6EAF0', paddingBottom: '14px', marginBottom: '16px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '18px' }}>🇮🇳</span>
                      <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#111827' }}>ಕನ್ನಡ ಆವೃತ್ತಿಯ ಕರಡು ಪಠ್ಯ</h3>
                      <Badge label={`Rev #${knRevNumber}`} variant="neutral" />
                    </div>
                    <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                      <Badge label={knTitle ? 'Content Ready' : 'Incomplete'} variant={knTitle ? 'success' : 'neutral'} />
                      <Badge label={knMetaTitle ? 'SEO Ready' : 'Missing SEO'} variant={knMetaTitle ? 'info' : 'neutral'} />
                    </div>
                  </div>
                  <div>{renderStatusBadge(knStatus)}</div>
                </div>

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
                  />
                </FormField>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <FormField label="Kannada Short Title">
                    <Input
                      value={knShortTitle}
                      onChange={(e) => {
                        setKnShortTitle(e.target.value);
                        markUnsaved();
                      }}
                      placeholder="ಸಣ್ಣ ಶೀರ್ಷಿಕೆ"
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
                  />
                </FormField>

                {/* Tiptap Structured Editor */}
                <FormField label="Kannada Structured Content Editor (ಸಂಪಾದಕ)">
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

                {/* Independent Kannada SEO Accordion */}
                <div style={{ border: '1px solid #E6EAF0', borderRadius: '10px', padding: '14px', backgroundColor: '#F8FAFC', marginTop: '20px' }}>
                  <button
                    type="button"
                    onClick={() => setShowKnSeo(!showKnSeo)}
                    style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', fontWeight: 600, color: '#334155', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Search size={16} color="#059669" />
                      Kannada SEO & Search Preview Settings
                    </span>
                    <span>{showKnSeo ? '▲ Hide' : '▼ Expand'}</span>
                  </button>

                  {showKnSeo && (
                    <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #E6EAF0' }}>
                      <div style={{ padding: '12px', backgroundColor: '#FFFFFF', border: '1px solid #E6EAF0', borderRadius: '8px', marginBottom: '12px' }}>
                        <div style={{ fontSize: '11px', color: '#047857', fontFamily: 'monospace' }}>
                          https://studykarnataka.com/kn/study-notes/{knSlug || 'url-slug'}
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: '#1E40AF', marginTop: '2px' }}>
                          {knMetaTitle || knTitle || 'ಕನ್ನಡ ಶೀರ್ಷಿಕೆ'} | Study Karnataka
                        </div>
                        <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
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
                        />
                      </FormField>
                    </div>
                  )}
                </div>

                {/* Locale Workflow Action Button */}
                {isEditing && (
                  <div style={{ paddingTop: '14px', marginTop: '16px', borderTop: '1px solid #E6EAF0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {(knStatus === 'DRAFT' || knStatus === 'CHANGES_REQUESTED') && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleReviewSubmission('kn')}
                        leftIcon={<Send size={14} />}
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
                        leftIcon={<Eye size={14} />}
                      >
                        Preview Kannada Note
                      </Button>
                    )}
                  </div>
                )}
              </Card>
            )}
          </div>
        </div>

        {/* C. Academic Mapping Card (Optional) */}
        <Card style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Layers size={18} color="#EF2323" />
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#111827', margin: 0 }}>Academic Mapping</h3>
                <span style={{ fontSize: '11px', color: '#64748B', backgroundColor: '#F1F5F9', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>Optional</span>
              </div>
              <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#64748B' }}>
                Organize this Study Material by academic category or topic when needed.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsTaxonomyExpanded(!isTaxonomyExpanded)}
            >
              {isTaxonomyExpanded ? 'Collapse Mapping' : '+ Add Academic Mapping'}
            </Button>
          </div>

          {isTaxonomyExpanded && (
            <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #F1F5F9' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                <FormField label="Category">
                  <Select
                    value={categoryId}
                    onChange={(e) => {
                      setCategoryId(e.target.value);
                      markUnsaved();
                    }}
                    options={[
                      { value: '', label: 'Select Category...' },
                      ...categories.map((c) => ({ value: c.id, label: `${c.nameEn} (${c.nameKn})` })),
                    ]}
                  />
                </FormField>

                <FormField label="Subcategory">
                  <Select
                    value={subcategoryId}
                    disabled={!categoryId}
                    onChange={(e) => {
                      setSubcategoryId(e.target.value);
                      markUnsaved();
                    }}
                    options={[
                      { value: '', label: 'Select Subcategory...' },
                      ...subcategories.map((s) => ({ value: s.id, label: `${s.nameEn} (${s.nameKn})` })),
                    ]}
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
                  />
                </FormField>

                <FormField label="Knowledge Area (Optional)">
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
                  />
                </FormField>
              </div>
              {(categoryId || subcategoryId || topicId) && (
                <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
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
                    Remove Academic Mapping
                  </Button>
                </div>
              )}
            </div>
          )}
        </Card>

        {/* PROMPT 9 — Access & Monetization Card */}
        <Card style={{ borderTop: '4px solid #8B5CF6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E6EAF0', paddingBottom: '14px', marginBottom: '16px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Coins size={20} color="#8B5CF6" />
                Access & Monetization
              </h3>
              <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#64748B' }}>
                Configure Commercial Access Rules, Free Preview Boundaries, and Paywall Messaging across languages.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleOpenAccessPreviewSim}
                  leftIcon={<Eye size={14} color="#8B5CF6" />}
                >
                  Preview Access
                </Button>
              )}
              <Badge
                label={accessType === 'FREE' ? 'Completely Free' : accessType === 'PAID' ? 'Completely Paid' : 'Freemium'}
                variant={accessType === 'FREE' ? 'success' : accessType === 'PAID' ? 'error' : 'warning'}
              />
            </div>
          </div>

          {/* Selectable Commercial Access Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '20px' }}>
            {/* COMPLETELY FREE */}
            <div
              onClick={() => {
                setAccessType('FREE');
                markUnsaved();
              }}
              style={{
                border: accessType === 'FREE' ? '2px solid #10B981' : '1px solid #E2E8F0',
                backgroundColor: accessType === 'FREE' ? '#ECFDF5' : '#FFFFFF',
                borderRadius: '10px',
                padding: '16px',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: accessType === 'FREE' ? '#10B981' : '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Globe size={16} color={accessType === 'FREE' ? '#FFFFFF' : '#64748B'} />
                </div>
                <div style={{ fontWeight: 700, fontSize: '14px', color: '#065F46' }}>Completely Free</div>
              </div>
              <p style={{ margin: 0, fontSize: '12px', color: '#475569', lineHeight: 1.4 }}>
                Entire published Study Material is available to readers without a paid entitlement.
              </p>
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
                borderRadius: '10px',
                padding: '16px',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: accessType === 'PAID' ? '#EF2323' : '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Lock size={16} color={accessType === 'PAID' ? '#FFFFFF' : '#64748B'} />
                </div>
                <div style={{ fontWeight: 700, fontSize: '14px', color: '#991B1B' }}>Completely Paid</div>
              </div>
              <p style={{ margin: 0, fontSize: '12px', color: '#475569', lineHeight: 1.4 }}>
                Only title, summary and teaser are available without entitlement. Full body requires access.
              </p>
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
                borderRadius: '10px',
                padding: '16px',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: accessType === 'FREEMIUM' ? '#F59E0B' : '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Sliders size={16} color={accessType === 'FREEMIUM' ? '#FFFFFF' : '#64748B'} />
                </div>
                <div style={{ fontWeight: 700, fontSize: '14px', color: '#92400E' }}>Freemium</div>
              </div>
              <p style={{ margin: 0, fontSize: '12px', color: '#475569', lineHeight: 1.4 }}>
                Allow part of the Study Material to be read before requiring access at a custom section boundary.
              </p>
            </div>
          </div>

          {/* READ-ONLY ENTITLEMENT METADATA */}
          {(accessType === 'PAID' || accessType === 'FREEMIUM') && (
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '12px 16px', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ShieldCheck size={18} color="#8B5CF6" />
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#334155' }}>Generated Entitlement Key</div>
                  <div style={{ fontSize: '11px', fontFamily: 'monospace', color: '#64748B', marginTop: '2px' }}>
                    {entitlementKey || `STUDY_MATERIAL:${studyMaterialId || 'AUTO_ID'}:FULL`}
                  </div>
                </div>
              </div>
              <Badge label="Server Managed" variant="neutral" />
            </div>
          )}

          {/* FREEMIUM PREVIEW BOUNDARY CONFIGURATION PANELS */}
          {accessType === 'FREEMIUM' && (
            <div style={{ display: 'grid', gridTemplateColumns: isDesktop ? '1fr 1fr' : '1fr', gap: '20px', marginBottom: '20px' }}>
              {/* ENGLISH PREVIEW BOUNDARY PANEL */}
              <div style={{ border: '1px solid #DCE6EE', borderRadius: '10px', padding: '16px', backgroundColor: '#F8FAFC' }}>
                <div style={{ fontWeight: 700, fontSize: '14px', color: '#084B7A', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', background: '#EAF3F9', color: '#084B7A', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>EN</span> English Free Preview Boundary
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
                  />
                </FormField>

                {/* WORD STATISTICS */}
                <div style={{ marginTop: '12px', padding: '12px', backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #DCE6EE', display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: '#10B981' }}>{enStats.freeWordCount}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>Free Words</div>
                  </div>
                  <div style={{ borderLeft: '1px solid #E2E8F0' }} />
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: '#EF2323' }}>{enStats.lockedWordCount}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>Locked Words</div>
                  </div>
                  <div style={{ borderLeft: '1px solid #E2E8F0' }} />
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: '#084B7A' }}>{enStats.freePercentage}%</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>Free Ratio</div>
                  </div>
                </div>
              </div>

              {/* KANNADA PREVIEW BOUNDARY PANEL */}
              <div style={{ border: '1px solid #DCE6EE', borderRadius: '10px', padding: '16px', backgroundColor: '#F8FAFC' }}>
                <div style={{ fontWeight: 700, fontSize: '14px', color: '#084B7A', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', background: '#EAF3F9', color: '#084B7A', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>KN</span> ಕನ್ನಡ ಉಚಿತ ಮುನ್ನೋಟದ ಗಡಿ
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
                  />
                </FormField>

                {/* WORD STATISTICS */}
                <div style={{ marginTop: '12px', padding: '12px', backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #DCE6EE', display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: '#10B981' }}>{knStats.freeWordCount}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>Free Words</div>
                  </div>
                  <div style={{ borderLeft: '1px solid #E2E8F0' }} />
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: '#EF2323' }}>{knStats.lockedWordCount}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>Locked Words</div>
                  </div>
                  <div style={{ borderLeft: '1px solid #E2E8F0' }} />
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: '#059669' }}>{knStats.freePercentage}%</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>Free Ratio</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PAYWALL MESSAGING INPUTS FOR PAID AND FREEMIUM */}
          {(accessType === 'PAID' || accessType === 'FREEMIUM') && (
            <div style={{ border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px', backgroundColor: '#F8FAFC', marginBottom: '20px' }}>
              <div style={{ fontWeight: 700, fontSize: '13px', color: '#334155', marginBottom: '12px' }}>
                Localized Paywall Title & Message Configuration
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: isDesktop ? '1fr 1fr' : '1fr', gap: '16px' }}>
                <div>
                  <FormField label="English Paywall Title">
                    <Input
                      value={paywallTitleEn}
                      onChange={(e) => {
                        setPaywallTitleEn(e.target.value);
                        markUnsaved();
                      }}
                      placeholder="Unlock Full English Content"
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
                    />
                  </FormField>
                </div>

                <div>
                  <FormField label="Kannada Paywall Title (ಕನ್ನಡ ಶೀರ್ಷಿಕೆ)">
                    <Input
                      value={paywallTitleKn}
                      onChange={(e) => {
                        setPaywallTitleKn(e.target.value);
                        markUnsaved();
                      }}
                      placeholder="ಸಂಪೂರ್ಣ ಕನ್ನಡ ವಿಷಯವನ್ನು ವೀಕ್ಷಿಸಿ"
                    />
                  </FormField>
                  <FormField label="Kannada Paywall Message (ಕನ್ನಡ ಸಂದೇಶ)">
                    <Textarea
                      value={paywallMessageKn}
                      onChange={(e) => {
                        setPaywallMessageKn(e.target.value);
                        markUnsaved();
                      }}
                      rows={2}
                      placeholder="ಸಂಪೂರ್ಣ ವಿಷಯವನ್ನು ಓದಲು ಪ್ರವೇಶ ಪಡೆಯಿರಿ..."
                    />
                  </FormField>
                </div>
              </div>
            </div>
          )}

          {/* FUTURE LEARNING SAMPLES SETTINGS */}
          <div style={{ border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px', backgroundColor: '#FAFAFA' }}>
            <div style={{ fontWeight: 700, fontSize: '13px', color: '#334155', marginBottom: '4px' }}>
              Future Learning Samples
            </div>
            <p style={{ margin: '0 0 12px 0', fontSize: '11px', color: '#64748B' }}>
              Configure sample counts for upcoming MCQ and Quick Revision modules.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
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
                />
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block', marginTop: '4px' }}>
                  This setting will be applied when MCQ linking becomes available.
                </span>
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
                />
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block', marginTop: '4px' }}>
                  This setting will be applied when Quick Revision integration becomes available.
                </span>
              </FormField>
            </div>
          </div>
        </Card>

        {/* D. Related Practice & MCQs (Deferred Integration State for Prompt 8) */}
        <Card style={{ backgroundColor: '#FAF9FF', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '12px', marginBottom: '16px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#1E1B4B', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <HelpCircle size={20} color="#6366F1" />
                Related Practice & MCQs
              </h3>
              <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#64748B' }}>
                Link practice question sets, subject quizzes and previous year MCQ banks to this study material.
              </p>
            </div>
            <Badge label="MCQ Integration Deferred" variant="neutral" />
          </div>

          <div style={{ backgroundColor: '#F1F5F9', border: '1px dashed #CBD5E1', borderRadius: '8px', padding: '14px 16px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', fontSize: '13px', fontWeight: 500 }}>
              <AlertCircle size={16} color="#6366F1" />
              <span>MCQ Set linking will become available after the MCQ Library and Test modules are implemented.</span>
            </div>
          </div>

          {/* Prepared Disabled Selector UI Controls */}
          <div style={{ opacity: 0.6, pointerEvents: 'none', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              <FormField label="Search MCQ Sets">
                <Input placeholder="Search MCQ sets by title or code..." disabled />
              </FormField>
              <FormField label="Category Filter">
                <Select disabled options={[{ value: '', label: 'All Categories' }]} />
              </FormField>
              <FormField label="Subcategory Filter">
                <Select disabled options={[{ value: '', label: 'All Subcategories' }]} />
              </FormField>
              <FormField label="Topic Filter">
                <Select disabled options={[{ value: '', label: 'All Topics' }]} />
              </FormField>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', paddingTop: '4px' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B' }}>Related MCQ Sets:</span>
              <div style={{ fontSize: '12px', color: '#94A3B8', fontStyle: 'italic', padding: '6px 12px', border: '1px solid #E2E8F0', borderRadius: '6px', backgroundColor: '#FFFFFF' }}>
                No MCQ Sets Linked (Linking controls enabled in future MCQ module)
              </div>
            </div>
          </div>
        </Card>

        {/* E. Sticky Bottom Action Bar */}
        <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 40, backgroundColor: '#FFFFFF', borderTop: '1px solid #E6EAF0', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 -4px 12px rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '13px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span>Material ID: <strong style={{ color: '#111827', fontFamily: 'monospace' }}>{code || 'Auto-generated on save'}</strong></span>
            <span>•</span>
            <span>Access: <strong style={{ color: accessType === 'FREE' ? '#059669' : accessType === 'PAID' ? '#DC2626' : '#D97706' }}>{accessType}</strong></span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Button type="button" variant="outline" onClick={() => navigate('/study-materials')}>
              Cancel
            </Button>

            <Button type="submit" isLoading={isLoading} leftIcon={<Save size={16} />}>
              {isEditing ? 'Save Study Material Revision' : 'Create Material Draft'}
            </Button>
          </div>
        </div>
      </form>

      {/* PROMPT 9 — ACCESS PREVIEW SIMULATOR MODAL */}
      {showAccessPreviewModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', width: '100%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '14px', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Eye size={20} color="#8B5CF6" />
                  Access Preview Simulator
                </h3>
                <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#64748B' }}>
                  Simulate access resolution for different user entitlement states and languages.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAccessPreviewModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', fontSize: '18px' }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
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
                    { value: 'en', label: '🇬🇧 English (ಆಂಗ್ಲ)' },
                    { value: 'kn', label: '🇮🇳 Kannada (ಕನ್ನಡ)' },
                  ]}
                />
              </FormField>
            </div>

            {/* SIMULATED API RESPONSE PREVIEW */}
            <div style={{ border: '1px solid #E2E8F0', borderRadius: '8px', padding: '16px', backgroundColor: '#F8FAFC' }}>
              {isPreviewSimLoading ? (
                <LoadingSpinner />
              ) : previewSimResult ? (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <Badge label={`Access Type: ${previewSimResult.accessResult?.accessType}`} variant="info" />
                      <Badge label={`Access State: ${previewSimResult.accessResult?.accessState}`} variant={previewSimResult.accessResult?.accessState === 'FULL_ACCESS' || previewSimResult.accessResult?.accessState === 'FREE_ACCESS' ? 'success' : 'error'} />
                    </div>
                    <span style={{ fontSize: '11px', color: '#64748B' }}>
                      Entitled: <strong>{previewSimResult.accessResult?.entitled ? 'YES' : 'NO'}</strong>
                    </span>
                  </div>

                  {/* Paywall Banner if Locked or Preview */}
                  {previewSimResult.accessResult?.paywall && (
                    <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: '8px', padding: '12px', marginBottom: '12px', color: '#991B1B' }}>
                      <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>
                        🔒 {previewSimResult.accessResult.paywall.title}
                      </div>
                      <div style={{ fontSize: '12px' }}>{previewSimResult.accessResult.paywall.message}</div>
                      <div style={{ fontSize: '11px', marginTop: '6px', fontWeight: 600, color: '#B91C1C' }}>
                        Notice: {previewSimResult.accessResult.paywall.callToActionNotice}
                      </div>
                    </div>
                  )}

                  {/* Document Body Snippet */}
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Returned Server Payload Body:
                  </div>
                  <pre style={{ backgroundColor: '#0F172A', color: '#38BDF8', padding: '12px', borderRadius: '6px', fontSize: '11px', overflowX: 'auto', maxHeight: '200px' }}>
                    {JSON.stringify(previewSimResult.accessResult?.freeContentJson || previewSimResult.accessResult?.fullContentJson || { note: 'No protected body content returned by server.' }, null, 2)}
                  </pre>
                </div>
              ) : (
                <div style={{ textAlign: 'center', color: '#64748B', fontSize: '13px', padding: '20px' }}>
                  Click below to load simulated backend access response.
                </div>
              )}
            </div>

            <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="button" onClick={() => setShowAccessPreviewModal(false)}>
                Close Simulator
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
