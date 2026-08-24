import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Send,
  Eye,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  FileText,
  Archive,
  XCircle,
  HelpCircle,
} from 'lucide-react';
import {
  CreateMcqQuestionPayload,
  McqDifficulty,
  CorrectOption,
  McqWorkflowStatus,
  McqSourceType,
  AcademicCategory,
  AcademicSubcategory,
  AcademicTopic,
  AcademicKnowledgeArea,
  McqDuplicateWarning,
  McqQuestion,
} from '@study-karnataka/shared-types';
import {
  Button,
  IconButton,
  Input,
  Select,
  Textarea,
  Card,
  Badge,
  StatusBadge,
  FormField,
} from '@study-karnataka/ui';
import { mcqLibraryApi } from '../../api/mcq-library.api';
import { AcademicTaxonomyApi } from '../../api/academic-taxonomy.api';
import { TiptapEditor } from '../../components/editor/TiptapEditor';
import { McqPreviewModal } from './McqPreviewModal';

export const McqFormPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [duplicateWarnings, setDuplicateWarnings] = useState<McqDuplicateWarning[]>([]);

  // Preview Modal
  const [showPreview, setShowPreview] = useState<boolean>(false);

  // Responsive Screen Width state for Desktop vs Mobile/Tablet Layout
  const [windowWidth, setWindowWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );

  // Mobile/Tablet Language Tab Switcher
  const [mobileLangTab, setMobileLangTab] = useState<'en' | 'kn'>('en');

  // Collapsible Sections in Shared Card
  const [isExamSectionOpen, setIsExamSectionOpen] = useState<boolean>(false);
  const [isSourceSectionOpen, setIsSourceSectionOpen] = useState<boolean>(false);

  // Taxonomy Master Data
  const [categories, setCategories] = useState<AcademicCategory[]>([]);
  const [subcategoriesMap, setSubcategoriesMap] = useState<Record<string, AcademicSubcategory[]>>({});
  const [topics, setTopics] = useState<AcademicTopic[]>([]);
  const [knowledgeAreas, setKnowledgeAreas] = useState<AcademicKnowledgeArea[]>([]);

  // Form State initialized with realistic bilingual sample content for new creation
  const [codeDisplay, setCodeDisplay] = useState<string>('Auto-generating...');
  const [statusDisplay, setStatusDisplay] = useState<McqWorkflowStatus>('DRAFT');
  const [formData, setFormData] = useState<CreateMcqQuestionPayload>({
    questionTextEn: `<p>Consider the following statements regarding Fundamental Rights in the Indian Constitution:</p><ol><li>Article 14 guarantees equality before law and equal protection of laws.</li><li>Article 15 prohibits discrimination on grounds of religion, race, caste, sex or place of birth.</li><li>Article 19 guarantees six democratic freedoms to all citizens of India.</li></ol><p>Which of the statements given above are correct?</p>`,
    questionTextKn: `<p>ಭಾರತೀಯ ಸಂವಿಧಾನದ ಮೂಲಭೂತ ಹಕ್ಕುಗಳಿಗೆ ಸಂಬಂಧಿಸಿದಂತೆ ಕೆಳಗಿನ ಹೇಳಿಕೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ:</p><ol><li>ವಿಧಿ ೧೪ ರ ಪ್ರಕಾರ ಕಾನೂನಿನ ಮುಂದೆ ಸಮಾನತೆ ಮತ್ತು ಸಮಾನ ರಕ್ಷಣೆ ಇರುತ್ತದೆ.</li><li>ವಿಧಿ ೧೫ ರ ಪ್ರಕಾರ ಧರ್ಮ, ಜನಾಂಗ, ಜಾತಿ, ಲಿಂಗ ಅಥವಾ ಜನ್ಮಸ್ಥಳದ ಆಧಾರದ ಮೇಲೆ ತಾರತಮ್ಯ ಮಾಡುವಂತಿಲ್ಲ.</li><li>ವಿಧಿ ೧೯ ರ ಪ್ರಕಾರ ಭಾರತದ ಎಲ್ಲಾ ಪ್ರಜೆಗಳಿಗೆ ೬ ಪ್ರಜಾಸತ್ತಾತ್ಮಕ ಸ್ವಾತಂತ್ರ್ಯದ ಹಕ್ಕುಗಳನ್ನು ನೀಡಲಾಗಿದೆ.</li></ol><p>ಮೇಲೆ ನೀಡಿರುವ ಹೇಳಿಕೆಗಳಲ್ಲಿ ಯಾವುವು ಸರಿಯಾಗಿವೆ?</p>`,
    optionA_En: '1 and 2 only',
    optionA_Kn: '೧ ಮತ್ತು ೨ ಮಾತ್ರ',
    optionB_En: '2 and 3 only',
    optionB_Kn: '೨ ಮತ್ತು ೩ ಮಾತ್ರ',
    optionC_En: '1, 2 and 3',
    optionC_Kn: '೧, ೨ ಮತ್ತು ೩',
    optionD_En: '1 and 3 only',
    optionD_Kn: '೧ ಮತ್ತು ೩ ಮಾತ್ರ',
    correctOption: 'C',
    explanationEn: `<p><strong>Explanation:</strong> All three statements are correct.</p><ul><li><strong>Statement 1 is correct:</strong> Article 14 provides equality before law and equal protection of laws.</li><li><strong>Statement 2 is correct:</strong> Article 15 prohibits discrimination on 5 specified grounds.</li><li><strong>Statement 3 is correct:</strong> Article 19 guarantees six basic rights regarding freedom of speech, assembly, association, movement, residence, and profession.</li></ul>`,
    explanationKn: `<p><strong>ವಿವರಣೆ:</strong> ಮೂರೂ ಹೇಳಿಕೆಗಳೂ ಸರಿಯಾಗಿವೆ.</p><ul><li><strong>ಹೇಳಿಕೆ ೧ ಸರಿಯಾಗಿದೆ:</strong> ವಿಧಿ ೧೪ ಕಾನೂನಿನ ಮುಂದೆ ಸಮಾನತೆ ನೀಡುತ್ತದೆ.</li><li><strong>ಹೇಳಿಕೆ ೨ ಸರಿಯಾಗಿದೆ:</strong> ವಿಧಿ ೧೫ ೫ ಆಧಾರಗಳಲ್ಲಿ ತಾರತಮ್ಯ ನಿಷೇಧಿಸುತ್ತದೆ.</li><li><strong>ಹೇಳಿಕೆ ೩ ಸರಿಯಾಗಿದೆ:</strong> ವಿಧಿ ೧೯ ನಾಗರಿಕರಿಗೆ ೬ ಮೂಲಭೂತ ಸ್ವಾತಂತ್ರ್ಯಗಳನ್ನು ಖಾತರಿಪಡಿಸುತ್ತದೆ.</li></ul>`,
    difficulty: 'MEDIUM',
    positiveMarks: 1.0,
    negativeMarks: 0.25,
    status: 'DRAFT',
    categoryId: '',
    subcategoryId: '',
    topicId: '',
    knowledgeAreaId: '',
    sourceType: 'ORIGINAL',
    sourceName: 'Indian Polity - Standard KPSC Reference',
    sourceUrl: '',
    isPyq: true,
    pyqExamName: 'KAS Prelims',
    pyqYear: 2020,
    pyqPaperStage: 'General Studies Paper 1',
    pyqQuestionNumber: 'Q. 14',
    pyqNotes: 'Standard Fundamental Rights Polity Question',
  });

  // Track window resize to toggle true desktop vs mobile/tablet tabs cleanly
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isDesktop = windowWidth >= 1200;

  useEffect(() => {
    loadInitialData();
  }, [id]);

  const loadInitialData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Load Categories & Subcategories
      const catData = await AcademicTaxonomyApi.getCategories();
      let cats: AcademicCategory[] = [];
      if (Array.isArray(catData)) cats = catData;
      setCategories(cats);

      const subMap: Record<string, AcademicSubcategory[]> = {};
      for (const c of cats) {
        try {
          const subs = await AcademicTaxonomyApi.getSubcategories(c.id);
          if (Array.isArray(subs)) subMap[c.id] = subs;
        } catch {
          subMap[c.id] = [];
        }
      }
      setSubcategoriesMap(subMap);

      if (isEditMode && id) {
        // Load Existing Question
        const res = await mcqLibraryApi.getQuestionById(id);
        if (res.data) {
          const q = res.data;
          setCodeDisplay(q.code);
          setStatusDisplay(q.status);
          setFormData({
            questionTextEn: q.questionTextEn || '',
            questionTextKn: q.questionTextKn || '',
            optionA_En: q.optionA_En || '',
            optionA_Kn: q.optionA_Kn || '',
            optionB_En: q.optionB_En || '',
            optionB_Kn: q.optionB_Kn || '',
            optionC_En: q.optionC_En || '',
            optionC_Kn: q.optionC_Kn || '',
            optionD_En: q.optionD_En || '',
            optionD_Kn: q.optionD_Kn || '',
            correctOption: q.correctOption || 'A',
            explanationEn: q.explanationEn || '',
            explanationKn: q.explanationKn || '',
            difficulty: q.difficulty || 'MEDIUM',
            positiveMarks: Number(q.positiveMarks) || 1.0,
            negativeMarks: Number(q.negativeMarks) || 0.25,
            status: q.status || 'DRAFT',
            categoryId: q.categoryId || '',
            subcategoryId: q.subcategoryId || '',
            topicId: q.topicId || '',
            knowledgeAreaId: q.knowledgeAreaId || '',
            examCycleId: q.examCycleId || '',
            syllabusNodeId: q.syllabusNodeId || '',
            sourceType: q.sourceType || 'ORIGINAL',
            sourceName: q.sourceName || '',
            sourceUrl: q.sourceUrl || '',
            isPyq: q.isPyq || false,
            pyqExamName: q.pyqExamName || '',
            pyqYear: q.pyqYear || undefined,
            pyqPaperStage: q.pyqPaperStage || '',
            pyqQuestionNumber: q.pyqQuestionNumber || '',
            pyqNotes: q.pyqNotes || '',
          });

          if (q.duplicateWarnings) {
            setDuplicateWarnings(q.duplicateWarnings);
          }

          if (q.subcategoryId) {
            handleSubcategoryChange(q.subcategoryId, q.topicId || undefined);
          }
        }
      } else {
        // Create Mode — Fetch next sequential MCQ ID code preview
        try {
          const codeRes = await mcqLibraryApi.getNextCode();
          if (codeRes.data?.code) {
            setCodeDisplay(codeRes.data.code);
          }
        } catch {
          setCodeDisplay('MCQ_AUTO');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to initialize MCQ form');
    } finally {
      setLoading(false);
    }
  };

  const handleMergedCategorySubcategoryChange = (combinedValue: string) => {
    if (!combinedValue) {
      setFormData((p) => ({ ...p, categoryId: '', subcategoryId: '', topicId: '', knowledgeAreaId: '' }));
      setTopics([]);
      setKnowledgeAreas([]);
      return;
    }

    if (combinedValue.startsWith('sub:')) {
      const parts = combinedValue.split(':');
      const subId = parts[1];
      const catId = parts[2];
      setFormData((p) => ({ ...p, categoryId: catId, subcategoryId: subId, topicId: '', knowledgeAreaId: '' }));
      handleSubcategoryChange(subId);
    } else if (combinedValue.startsWith('cat:')) {
      const catId = combinedValue.replace('cat:', '');
      setFormData((p) => ({ ...p, categoryId: catId, subcategoryId: '', topicId: '', knowledgeAreaId: '' }));
      setTopics([]);
      setKnowledgeAreas([]);
    }
  };

  const handleSubcategoryChange = async (subId: string, initialTopicId?: string) => {
    try {
      const topData = await AcademicTaxonomyApi.getTopics(subId);
      if (Array.isArray(topData)) {
        setTopics(topData);
        if (initialTopicId) {
          handleTopicChange(initialTopicId);
        }
      }
    } catch {
      setTopics([]);
    }
  };

  const handleTopicChange = async (topId: string) => {
    setFormData((p) => ({ ...p, topicId: topId, knowledgeAreaId: '' }));
    if (!topId) {
      setKnowledgeAreas([]);
      return;
    }
    try {
      const kaData = await AcademicTaxonomyApi.getKnowledgeAreas(topId);
      if (Array.isArray(kaData)) setKnowledgeAreas(kaData);
    } catch {
      setKnowledgeAreas([]);
    }
  };

  const handleSaveDraft = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const payload = { ...formData, status: 'DRAFT' as McqWorkflowStatus };
      if (isEditMode && id) {
        await mcqLibraryApi.updateQuestion(id, payload);
      } else {
        await mcqLibraryApi.createQuestion(payload);
      }
      alert('Draft saved successfully!');
      navigate('/mcq-library');
    } catch (err: any) {
      setError(err.message || 'Failed to save draft');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitForReview = async () => {
    setSubmitting(true);
    setError(null);
    try {
      let qId = id;
      if (!isEditMode) {
        const createRes = await mcqLibraryApi.createQuestion({ ...formData, status: 'DRAFT' });
        if (!createRes.data) throw new Error('Failed to create question');
        qId = createRes.data.id;
      } else {
        await mcqLibraryApi.updateQuestion(id!, formData);
      }

      await mcqLibraryApi.submitReview(qId!);
      alert('Question submitted for editorial review!');
      navigate('/mcq-library');
    } catch (err: any) {
      setError(err.message || 'Failed to submit for review');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async () => {
    if (!id) return;
    setSubmitting(true);
    setError(null);
    try {
      await mcqLibraryApi.updateQuestion(id, formData);
      await mcqLibraryApi.approveQuestion(id);
      alert('MCQ Question Approved and test-eligible!');
      navigate('/mcq-library');
    } catch (err: any) {
      setError(err.message || 'Failed to approve question');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestChanges = async () => {
    if (!id) return;
    setSubmitting(true);
    setError(null);
    try {
      await mcqLibraryApi.requestChanges(id);
      alert('Changes requested from author.');
      navigate('/mcq-library');
    } catch (err: any) {
      setError(err.message || 'Failed to request changes');
    } finally {
      setSubmitting(false);
    }
  };

  const handleArchive = async () => {
    if (!id) return;
    if (!window.confirm('Are you sure you want to archive this MCQ?')) return;
    setSubmitting(true);
    try {
      await mcqLibraryApi.archiveQuestion(id);
      navigate('/mcq-library');
    } catch (err: any) {
      setError(err.message || 'Failed to archive question');
    } finally {
      setSubmitting(false);
    }
  };

  // Language Readiness Calculations (strictly language completeness)
  const isEnStemValid = Boolean(formData.questionTextEn?.trim());
  const isKnStemValid = Boolean(formData.questionTextKn?.trim());
  const isEnOptsValid = Boolean(
    formData.optionA_En?.trim() &&
    formData.optionB_En?.trim() &&
    formData.optionC_En?.trim() &&
    formData.optionD_En?.trim()
  );
  const isKnOptsValid = Boolean(
    formData.optionA_Kn?.trim() &&
    formData.optionB_Kn?.trim() &&
    formData.optionC_Kn?.trim() &&
    formData.optionD_Kn?.trim()
  );
  const isEnExplanationValid = Boolean(formData.explanationEn?.trim());
  const isKnExplanationValid = Boolean(formData.explanationKn?.trim());

  const isEnComplete = isEnStemValid && isEnOptsValid && isEnExplanationValid;
  const isKnComplete = isKnStemValid && isKnOptsValid && isKnExplanationValid;
  const isBilingualReady = isEnComplete && isKnComplete;

  // Approval Eligibility Check
  const missingApprovalFields: string[] = [];
  if (!isBilingualReady) missingApprovalFields.push('BILINGUAL_CONTENT');
  if (!formData.correctOption) missingApprovalFields.push('CORRECT_ANSWER');
  if (!formData.categoryId) missingApprovalFields.push('CATEGORY');
  if (!formData.subcategoryId) missingApprovalFields.push('SUBCATEGORY');
  if (!formData.difficulty) missingApprovalFields.push('DIFFICULTY');

  const isApprovalEligible = missingApprovalFields.length === 0;

  // Merged Category Options
  const mergedCatSubOptions = [
    { label: '-- Select Category & Subcategory --', value: '' },
    ...categories.flatMap((cat) => [
      { label: `📁 ${cat.nameEn} (All Category)`, value: `cat:${cat.id}` },
      ...(subcategoriesMap[cat.id] || []).map((sub) => ({
        label: `   └ ${cat.nameEn} › ${sub.nameEn}`,
        value: `sub:${sub.id}:${cat.id}`,
      })),
    ]),
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px', color: '#64748B', fontFamily: 'Inter, system-ui, sans-serif' }}>
        Loading MCQ Authoring Form...
      </div>
    );
  }

  // Construct Mock Question object for Preview Modal
  const previewQuestionObj: McqQuestion = {
    id: id || 'preview-id',
    code: codeDisplay,
    seqNumber: 1,
    questionTextEn: formData.questionTextEn || '',
    questionTextKn: formData.questionTextKn || '',
    optionA_En: formData.optionA_En || '',
    optionA_Kn: formData.optionA_Kn || '',
    optionB_En: formData.optionB_En || '',
    optionB_Kn: formData.optionB_Kn || '',
    optionC_En: formData.optionC_En || '',
    optionC_Kn: formData.optionC_Kn || '',
    optionD_En: formData.optionD_En || '',
    optionD_Kn: formData.optionD_Kn || '',
    correctOption: formData.correctOption || 'A',
    explanationEn: formData.explanationEn || '',
    explanationKn: formData.explanationKn || '',
    difficulty: formData.difficulty || 'MEDIUM',
    positiveMarks: formData.positiveMarks || 1.0,
    negativeMarks: formData.negativeMarks || 0.25,
    status: statusDisplay,
    readiness: isBilingualReady ? 'BILINGUAL_READY' : isEnComplete ? 'KANNADA_INCOMPLETE' : isKnComplete ? 'ENGLISH_INCOMPLETE' : 'INCOMPLETE',
    approvalEligibility: { eligible: isApprovalEligible, missingFields: missingApprovalFields },
    categoryId: formData.categoryId || null,
    subcategoryId: formData.subcategoryId || null,
    topicId: formData.topicId || null,
    knowledgeAreaId: formData.knowledgeAreaId || null,
    examCycleId: formData.examCycleId || null,
    syllabusNodeId: formData.syllabusNodeId || null,
    sourceType: formData.sourceType || 'ORIGINAL',
    sourceName: formData.sourceName || null,
    sourceUrl: formData.sourceUrl || null,
    isPyq: formData.isPyq || false,
    pyqExamName: formData.pyqExamName || null,
    pyqYear: formData.pyqYear || null,
    pyqPaperStage: formData.pyqPaperStage || null,
    pyqQuestionNumber: formData.pyqQuestionNumber || null,
    pyqNotes: formData.pyqNotes || null,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  } as McqQuestion;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', fontFamily: "'Inter', system-ui, sans-serif", paddingBottom: '40px' }}>
      
      {/* -------------------------------------------------------------------------- */}
      {/* ZONE A: HEADER ZONE & STICKY ACTION BAR                                    */}
      {/* -------------------------------------------------------------------------- */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          backgroundColor: '#FFFFFF',
          padding: '16px 24px',
          borderRadius: '12px',
          border: '1px solid #DCE6EE',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        {/* Left Header Title & Code */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <IconButton
            icon={<ArrowLeft size={18} />}
            ariaLabel="Back to MCQ Library"
            variant="ghost"
            onClick={() => navigate('/mcq-library')}
          />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span
                style={{
                  fontFamily: 'monospace',
                  fontWeight: 700,
                  fontSize: '15px',
                  color: '#084B7A',
                  backgroundColor: '#EAF3F9',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: '1px solid #DCE6EE',
                }}
              >
                {codeDisplay}
              </span>
              <h1 style={{ fontSize: '20px', fontWeight: 700, color: '#111827', margin: 0, letterSpacing: '-0.02em' }}>
                {isEditMode ? 'Edit Canonical MCQ' : 'New Canonical MCQ'}
              </h1>
              <StatusBadge status={statusDisplay} />
            </div>

            {/* Readiness Summary Bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', flexWrap: 'wrap' }}>
              <Badge
                label={isEnComplete ? 'English: Complete ✓' : 'English: Incomplete ✗'}
                variant={isEnComplete ? 'success' : 'warning'}
              />
              <Badge
                label={isKnComplete ? 'Kannada: Complete ✓' : 'Kannada: Incomplete ✗'}
                variant={isKnComplete ? 'success' : 'warning'}
              />
              <Badge
                label={
                  isApprovalEligible
                    ? 'Approval Ready ✓'
                    : `Needs ${missingApprovalFields.length} Required Field${missingApprovalFields.length > 1 ? 's' : ''}`
                }
                variant={isApprovalEligible ? 'success' : 'neutral'}
              />
            </div>
          </div>
        </div>

        {/* Right Sticky Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <Button
            variant="ghost"
            size="md"
            onClick={() => navigate('/mcq-library')}
            disabled={submitting}
          >
            Cancel
          </Button>

          <Button
            variant="outline"
            size="md"
            leftIcon={<Eye size={16} />}
            onClick={() => setShowPreview(true)}
          >
            Preview MCQ
          </Button>

          <Button
            variant="secondary"
            size="md"
            leftIcon={<Save size={16} />}
            onClick={handleSaveDraft}
            isLoading={submitting}
          >
            Save Draft
          </Button>

          <Button
            variant="primary"
            size="md"
            leftIcon={<Send size={16} />}
            onClick={handleSubmitForReview}
            isLoading={submitting}
            style={{ backgroundColor: '#084B7A', borderColor: '#084B7A' }}
          >
            Submit for Review
          </Button>

          {/* Workflow Reviewer Buttons */}
          {statusDisplay === 'REVIEW_PENDING' && (
            <>
              <Button
                variant="primary"
                size="md"
                onClick={handleApprove}
                isLoading={submitting}
                style={{ backgroundColor: '#059669', borderColor: '#059669' }}
              >
                Approve Question
              </Button>
              <Button
                variant="danger"
                size="md"
                onClick={handleRequestChanges}
                isLoading={submitting}
              >
                Request Changes
              </Button>
            </>
          )}

          {isEditMode && (
            <IconButton
              icon={<Archive size={16} />}
              ariaLabel="Archive Question"
              variant="ghost"
              size="md"
              onClick={handleArchive}
            />
          )}
        </div>
      </div>

      {/* Error Notice Banner */}
      {error && (
        <div
          style={{
            backgroundColor: '#FEF2F2',
            border: '1px solid #FCA5A5',
            color: '#991B1B',
            padding: '14px 18px',
            borderRadius: '10px',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <XCircle size={18} style={{ color: '#DC2626', flexShrink: 0 }} />
          <div>
            <strong>Error: </strong> {error}
          </div>
        </div>
      )}

      {/* Duplicate Warning Banner */}
      {duplicateWarnings.length > 0 && (
        <div
          style={{
            backgroundColor: '#FFFBEB',
            border: '1px solid #FDE68A',
            padding: '16px',
            borderRadius: '10px',
            color: '#92400E',
            fontSize: '13px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', color: '#D97706' }}>
            <AlertTriangle size={16} /> Possible Duplicate Question Detected:
          </div>
          {duplicateWarnings.map((w) => (
            <div
              key={w.matchedId}
              style={{
                backgroundColor: '#FFFFFF',
                padding: '10px 14px',
                borderRadius: '8px',
                border: '1px solid #FDE68A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#92400E', backgroundColor: '#FEF3C7', padding: '2px 6px', borderRadius: '4px', marginRight: '8px' }}>
                  {w.matchedCode}
                </span>
                <span style={{ color: '#334155' }}>{w.matchedStemEn}</span>
              </div>
              <span style={{ fontWeight: 700, color: '#D97706', marginLeft: '12px', flexShrink: 0 }}>
                {w.similarityScore}% Stem Match
              </span>
            </div>
          ))}
          <div style={{ color: '#64748B', fontStyle: 'italic', fontSize: '12px' }}>
            * Note: Draft saving is permitted, but exact stem duplicates will block final approval.
          </div>
        </div>
      )}

      {/* Mobile / Tablet Tab Switcher (STRICTLY HIDDEN ON DESKTOP) */}
      {!isDesktop && (
        <div
          style={{
            display: 'flex',
            backgroundColor: '#E2E8F0',
            padding: '4px',
            borderRadius: '10px',
            gap: '4px',
          }}
        >
          <button
            type="button"
            onClick={() => setMobileLangTab('en')}
            style={{
              flex: 1,
              padding: '8px 12px',
              fontWeight: 700,
              fontSize: '13px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              backgroundColor: mobileLangTab === 'en' ? '#FFFFFF' : 'transparent',
              color: mobileLangTab === 'en' ? '#084B7A' : '#64748B',
              boxShadow: mobileLangTab === 'en' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
            }}
          >
            English Content
          </button>
          <button
            type="button"
            onClick={() => setMobileLangTab('kn')}
            style={{
              flex: 1,
              padding: '8px 12px',
              fontWeight: 700,
              fontSize: '13px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontFamily: "'Kannada Sangam MN', 'Noto Sans Kannada', sans-serif",
              backgroundColor: mobileLangTab === 'kn' ? '#FFFFFF' : 'transparent',
              color: mobileLangTab === 'kn' ? '#084B7A' : '#64748B',
              boxShadow: mobileLangTab === 'kn' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
            }}
          >
            ಕನ್ನಡ ವಿಷಯ (Kannada)
          </button>
        </div>
      )}

      {/* -------------------------------------------------------------------------- */}
      {/* ZONE B: TWO-COLUMN BILINGUAL EDITOR ZONE (TRUE 50/50 DESKTOP GRID)          */}
      {/* -------------------------------------------------------------------------- */}
      <div
        className="mcq-bilingual-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: isDesktop ? 'minmax(0, 1fr) minmax(0, 1fr)' : '1fr',
          gap: '24px',
          alignItems: 'start',
          width: '100%',
        }}
      >
        {/* LEFT COLUMN: ENGLISH CONTENT */}
        {(isDesktop || mobileLangTab === 'en') && (
          <div
            className="mcq-column-en"
            style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}
          >
            <Card
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #DCE6EE',
                padding: '24px',
                borderRadius: '12px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              }}
            >
              {/* Column Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingBottom: '14px',
                  marginBottom: '20px',
                  borderBottom: '1px solid #E2E8F0',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#084B7A' }} />
                  <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', margin: 0 }}>
                    English Content
                  </h2>
                </div>
                <Badge label="EN" variant="info" />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Question Text (English) — Tiptap Rich Editor */}
                <FormField
                  label="Question Text (English)"
                  required
                  helperText="Format question stem with rich text, lists, bold, and italic in English"
                >
                  <TiptapEditor
                    content={formData.questionTextEn || ''}
                    onChange={(_, plainText, html) =>
                      setFormData((p) => ({ ...p, questionTextEn: html || plainText }))
                    }
                    placeholder="Enter main question stem in English..."
                    language="en"
                    minHeight="140px"
                  />
                </FormField>

                {/* Options A-D (English) — Auto-growing Multiline Textareas */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#334155', borderBottom: '1px dashed #E2E8F0', paddingBottom: '6px' }}>
                    Options (English)
                  </div>

                  {[
                    { key: 'A', field: 'optionA_En' },
                    { key: 'B', field: 'optionB_En' },
                    { key: 'C', field: 'optionC_En' },
                    { key: 'D', field: 'optionD_En' },
                  ].map((opt) => (
                    <FormField key={opt.key} label={`Option ${opt.key} (English)`} required>
                      <Textarea
                        rows={2}
                        value={(formData as any)[opt.field] || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, [opt.field]: e.target.value }))}
                        placeholder={`Enter Option ${opt.key} in English...`}
                        style={{ minHeight: '64px', fontSize: '14px', lineHeight: '1.5' }}
                      />
                    </FormField>
                  ))}
                </div>

                {/* Answer Explanation (English) — Tiptap Rich Editor */}
                <FormField
                  label="Answer Explanation (English)"
                  helperText="Detailed step-by-step reasoning, bullet points, and reference notes in English"
                >
                  <TiptapEditor
                    content={formData.explanationEn || ''}
                    onChange={(_, plainText, html) =>
                      setFormData((p) => ({ ...p, explanationEn: html || plainText }))
                    }
                    placeholder="Enter detailed answer explanation in English..."
                    language="en"
                    minHeight="140px"
                  />
                </FormField>
              </div>
            </Card>
          </div>
        )}

        {/* RIGHT COLUMN: KANNADA CONTENT */}
        {(isDesktop || mobileLangTab === 'kn') && (
          <div
            className="mcq-column-kn"
            style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}
          >
            <Card
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #DCE6EE',
                padding: '24px',
                borderRadius: '12px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              }}
            >
              {/* Column Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingBottom: '14px',
                  marginBottom: '20px',
                  borderBottom: '1px solid #E2E8F0',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#059669' }} />
                  <h2
                    style={{
                      fontSize: '18px',
                      fontWeight: 700,
                      color: '#111827',
                      margin: 0,
                      fontFamily: "'Kannada Sangam MN', 'Noto Sans Kannada', sans-serif",
                    }}
                  >
                    ಕನ್ನಡ ವಿಷಯ
                  </h2>
                </div>
                <Badge label="Kannada" variant="info" />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Question Text (Kannada) — Tiptap Rich Editor */}
                <FormField
                  label="ಪ್ರಶ್ನೆ ವಿವರಣೆ (ಕನ್ನಡ)"
                  required
                  helperText="ಕನ್ನಡದ ಮುಖ್ಯ ಪ್ರಶ್ನೆ ಪಠ್ಯ ಬರೆಯಿರಿ"
                >
                  <TiptapEditor
                    content={formData.questionTextKn || ''}
                    onChange={(_, plainText, html) =>
                      setFormData((p) => ({ ...p, questionTextKn: html || plainText }))
                    }
                    placeholder="ಕನ್ನಡದ ಪ್ರಮುಖ ಪ್ರಶ್ನೆ ವಿವರಣೆಯನ್ನು ಬರೆಯಿರಿ..."
                    language="kn"
                    minHeight="140px"
                  />
                </FormField>

                {/* Options A-D (Kannada) — Auto-growing Multiline Textareas */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div
                    style={{
                      fontSize: '14px',
                      fontWeight: 700,
                      color: '#334155',
                      borderBottom: '1px dashed #E2E8F0',
                      paddingBottom: '6px',
                      fontFamily: "'Kannada Sangam MN', 'Noto Sans Kannada', sans-serif",
                    }}
                  >
                    ಆಯ್ಕೆಗಳು (ಕನ್ನಡ)
                  </div>

                  {[
                    { key: 'A', field: 'optionA_Kn' },
                    { key: 'B', field: 'optionB_Kn' },
                    { key: 'C', field: 'optionC_Kn' },
                    { key: 'D', field: 'optionD_Kn' },
                  ].map((opt) => (
                    <FormField key={opt.key} label={`ಆಯ್ಕೆ ${opt.key} (ಕನ್ನಡ)`} required>
                      <Textarea
                        rows={2}
                        value={(formData as any)[opt.field] || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, [opt.field]: e.target.value }))}
                        placeholder={`ಆಯ್ಕೆ ${opt.key} ಯ ಕನ್ನಡ ಪಠ್ಯ...`}
                        style={{
                          minHeight: '64px',
                          fontSize: '14px',
                          lineHeight: '1.6',
                          fontFamily: "'Kannada Sangam MN', 'Noto Sans Kannada', sans-serif",
                        }}
                      />
                    </FormField>
                  ))}
                </div>

                {/* Answer Explanation (Kannada) — Tiptap Rich Editor */}
                <FormField
                  label="ಉತ್ತರದ ವಿವರಣೆ (ಕನ್ನಡ)"
                  helperText="ಕನ್ನಡದ ಸಮಗ್ರ ಉತ್ತರದ ವಿವರಣೆ ಹಾಗೂ ಉಲ್ಲೇಖ"
                >
                  <TiptapEditor
                    content={formData.explanationKn || ''}
                    onChange={(_, plainText, html) =>
                      setFormData((p) => ({ ...p, explanationKn: html || plainText }))
                    }
                    placeholder="ಉತ್ತರದ ಕನ್ನಡ ವಿವರಣೆ ಬರೆಯಿರಿ..."
                    language="kn"
                    minHeight="140px"
                  />
                </FormField>
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* -------------------------------------------------------------------------- */}
      {/* ZONE C: SHARED FIELDS SECTION ("Shared Answer & Classification")           */}
      {/* -------------------------------------------------------------------------- */}
      <Card
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #DCE6EE',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
        }}
      >
        <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '12px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', margin: 0 }}>
            Shared Answer & Classification
          </h2>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0 0' }}>
            Common scoring parameters, correct answer choice, academic taxonomy metadata, and source properties.
          </p>
        </div>

        {/* 1. Answer Choice & Scoring Scheme Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '20px',
            backgroundColor: '#F8FAFC',
            padding: '20px',
            borderRadius: '10px',
            border: '1px solid #E2E8F0',
          }}
        >
          {/* Correct Answer Choice */}
          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Shared Correct Answer *
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
              {(['A', 'B', 'C', 'D'] as CorrectOption[]).map((opt) => {
                const isSelected = formData.correctOption === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, correctOption: opt }))}
                    style={{
                      padding: '12px',
                      borderRadius: '8px',
                      border: isSelected ? '2px solid #059669' : '1px solid #CBD5E1',
                      backgroundColor: isSelected ? '#ECFDF5' : '#FFFFFF',
                      color: isSelected ? '#047857' : '#334155',
                      fontWeight: 700,
                      fontSize: '15px',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      boxShadow: isSelected ? '0 2px 4px rgba(5,150,105,0.15)' : 'none',
                    }}
                  >
                    Option {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Difficulty *
            </label>
            <Select
              value={formData.difficulty}
              onChange={(e) => setFormData((p) => ({ ...p, difficulty: e.target.value as McqDifficulty }))}
              options={[
                { label: 'Easy', value: 'EASY' },
                { label: 'Medium', value: 'MEDIUM' },
                { label: 'Hard', value: 'HARD' },
              ]}
            />
          </div>

          {/* Marks Scheme */}
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Scoring Scheme (Marks)
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '2px' }}>Positive (+)</span>
                <Input
                  type="number"
                  step="0.25"
                  value={formData.positiveMarks}
                  onChange={(e) => setFormData((p) => ({ ...p, positiveMarks: parseFloat(e.target.value) || 1.0 }))}
                />
              </div>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '2px' }}>Negative (-)</span>
                <Input
                  type="number"
                  step="0.05"
                  value={formData.negativeMarks}
                  onChange={(e) => setFormData((p) => ({ ...p, negativeMarks: parseFloat(e.target.value) || 0.25 }))}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 2. Academic Taxonomy Classification Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#111827', margin: 0 }}>
            Academic Taxonomy Classification
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            {/* Merged Category & Subcategory */}
            <FormField label="Category & Subcategory *" required>
              <Select
                value={
                  formData.subcategoryId
                    ? `sub:${formData.subcategoryId}:${formData.categoryId}`
                    : formData.categoryId
                    ? `cat:${formData.categoryId}`
                    : ''
                }
                onChange={(e) => handleMergedCategorySubcategoryChange(e.target.value)}
                options={mergedCatSubOptions}
              />
            </FormField>

            {/* Cascading Topic */}
            <FormField label="Topic (Optional / Recommended)">
              <Select
                value={formData.topicId || ''}
                onChange={(e) => handleTopicChange(e.target.value)}
                disabled={topics.length === 0}
                options={[
                  { label: '-- Select Topic --', value: '' },
                  ...topics.map((t) => ({ label: `${t.nameEn} (${t.nameKn})`, value: t.id })),
                ]}
              />
            </FormField>

            {/* Cascading Knowledge Area */}
            <FormField label="Knowledge Area (Optional)">
              <Select
                value={formData.knowledgeAreaId || ''}
                onChange={(e) => setFormData((p) => ({ ...p, knowledgeAreaId: e.target.value }))}
                disabled={knowledgeAreas.length === 0}
                options={[
                  { label: '-- Select Knowledge Area --', value: '' },
                  ...knowledgeAreas.map((ka) => ({ label: `${ka.nameEn} (${ka.nameKn})`, value: ka.id })),
                ]}
              />
            </FormField>
          </div>
        </div>

        {/* 3. Source & PYQ Information Section */}
        <div style={{ borderRadius: '10px', border: '1px solid #E2E8F0', overflow: 'hidden' }}>
          <button
            type="button"
            onClick={() => setIsSourceSectionOpen((p) => !p)}
            style={{
              width: '100%',
              padding: '14px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#F8FAFC',
              border: 'none',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <span style={{ fontWeight: 700, fontSize: '14px', color: '#334155', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <HelpCircle size={16} style={{ color: '#084B7A' }} /> Source & PYQ Metadata (Optional)
            </span>
            {isSourceSectionOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {isSourceSectionOpen && (
            <div style={{ padding: '20px', borderTop: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                <FormField label="Source Type">
                  <Select
                    value={formData.sourceType || 'ORIGINAL'}
                    onChange={(e) => setFormData((p) => ({ ...p, sourceType: e.target.value as McqSourceType }))}
                    options={[
                      { label: 'Original Creation', value: 'ORIGINAL' },
                      { label: 'Previous Year Question (PYQ)', value: 'PREVIOUS_YEAR_QUESTION' },
                      { label: 'Official Government Source', value: 'OFFICIAL_SOURCE' },
                      { label: 'Standard Reference Book', value: 'REFERENCE' },
                    ]}
                  />
                </FormField>

                <FormField label="Source Name">
                  <Input
                    type="text"
                    value={formData.sourceName || ''}
                    onChange={(e) => setFormData((p) => ({ ...p, sourceName: e.target.value }))}
                    placeholder="e.g. Laxmikanth Indian Polity 6th Ed"
                  />
                </FormField>

                <FormField label="Source URL">
                  <Input
                    type="url"
                    value={formData.sourceUrl || ''}
                    onChange={(e) => setFormData((p) => ({ ...p, sourceUrl: e.target.value }))}
                    placeholder="https://..."
                  />
                </FormField>
              </div>

              {/* PYQ Toggle & Metadata */}
              <div style={{ paddingTop: '12px', borderTop: '1px solid #F1F5F9', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '14px', color: '#111827' }}>
                  <input
                    type="checkbox"
                    checked={formData.isPyq}
                    onChange={(e) => setFormData((p) => ({ ...p, isPyq: e.target.checked }))}
                    style={{ accentColor: '#084B7A', width: '16px', height: '16px' }}
                  />
                  Is Previous Year Question (PYQ)
                </label>

                {formData.isPyq && (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                      gap: '14px',
                      backgroundColor: '#F1F5F9',
                      padding: '16px',
                      borderRadius: '8px',
                    }}
                  >
                    <FormField label="PYQ Exam Name">
                      <Input
                        type="text"
                        value={formData.pyqExamName || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, pyqExamName: e.target.value }))}
                        placeholder="e.g. KAS Prelims"
                      />
                    </FormField>

                    <FormField label="PYQ Year">
                      <Input
                        type="number"
                        value={formData.pyqYear || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, pyqYear: parseInt(e.target.value, 10) || undefined }))}
                        placeholder="2020"
                      />
                    </FormField>

                    <FormField label="Paper / Stage">
                      <Input
                        type="text"
                        value={formData.pyqPaperStage || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, pyqPaperStage: e.target.value }))}
                        placeholder="General Studies Paper 1"
                      />
                    </FormField>

                    <FormField label="Question No.">
                      <Input
                        type="text"
                        value={formData.pyqQuestionNumber || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, pyqQuestionNumber: e.target.value }))}
                        placeholder="Q. 42"
                      />
                    </FormField>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 4. Optional Exam & Syllabus Tree Mapping */}
        <div style={{ borderRadius: '10px', border: '1px solid #E2E8F0', overflow: 'hidden' }}>
          <button
            type="button"
            onClick={() => setIsExamSectionOpen((p) => !p)}
            style={{
              width: '100%',
              padding: '14px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#F8FAFC',
              border: 'none',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <span style={{ fontWeight: 700, fontSize: '14px', color: '#334155', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={16} style={{ color: '#084B7A' }} /> Exam Cycle & Syllabus Tree Mapping (Optional)
            </span>
            {isExamSectionOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {isExamSectionOpen && (
            <div style={{ padding: '20px', borderTop: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <p style={{ margin: 0, fontSize: '13px', color: '#64748B' }}>
                Optionally bind this question to a specific Exam Cycle instance or Syllabus Tree node.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                <FormField label="Exam Cycle ID">
                  <Input
                    type="text"
                    value={formData.examCycleId || ''}
                    onChange={(e) => setFormData((p) => ({ ...p, examCycleId: e.target.value }))}
                    placeholder="e.g. KAS_2026_GP"
                  />
                </FormField>

                <FormField label="Syllabus Node ID">
                  <Input
                    type="text"
                    value={formData.syllabusNodeId || ''}
                    onChange={(e) => setFormData((p) => ({ ...p, syllabusNodeId: e.target.value }))}
                    placeholder="e.g. SYLLABUS_NODE_POLITY"
                  />
                </FormField>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Preview Modal */}
      {showPreview && (
        <McqPreviewModal
          question={previewQuestionObj}
          onClose={() => setShowPreview(false)}
        />
      )}
    </div>
  );
};
