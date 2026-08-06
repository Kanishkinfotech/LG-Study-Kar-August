import { AcademicCategory, AcademicSubcategory, AcademicTopic, AcademicKnowledgeArea } from './academic-taxonomy.types';

export type StudyMaterialContentType = 'ARTICLE' | 'STUDY_NOTE' | 'LESSON' | 'CHAPTER' | 'GUIDE' | 'REFERENCE';
export type StudyMaterialRecordStatus = 'ACTIVE' | 'ARCHIVED';
export type StudyMaterialLocaleStatus = 'DRAFT';

export type StudyMaterialFoundationReadiness =
  | 'NOT_STARTED'
  | 'INCOMPLETE'
  | 'ENGLISH_READY'
  | 'KANNADA_READY'
  | 'BOTH_LANGUAGES_READY';

export interface StudyMaterialLocale {
  id: string;
  studyMaterialId: string;
  language: 'en' | 'kn';
  title: string;
  shortTitle?: string | null;
  slug: string;
  summary?: string | null;
  contentJson?: any;
  plainTextContent?: string | null;
  localeStatus: StudyMaterialLocaleStatus;
  createdByAdminId?: string | null;
  updatedByAdminId?: string | null;
  version: number;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface StudyMaterialTaxonomyMapping {
  id: string;
  studyMaterialId: string;
  categoryId: string;
  subcategoryId: string;
  topicId: string;
  knowledgeAreaId?: string | null;
  isPrimary: boolean;
  createdByAdminId?: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;

  // Joined taxonomy entities
  category?: AcademicCategory;
  subcategory?: AcademicSubcategory;
  topic?: AcademicTopic;
  knowledgeArea?: AcademicKnowledgeArea | null;
}

export interface StudyMaterial {
  id: string;
  code: string;
  contentType: StudyMaterialContentType;
  recordStatus: StudyMaterialRecordStatus;
  createdByAdminId?: string | null;
  updatedByAdminId?: string | null;
  archivedAt?: string | Date | null;
  archivedByAdminId?: string | null;
  version: number;
  createdAt: string | Date;
  updatedAt: string | Date;

  // Joined fields
  locales?: StudyMaterialLocale[];
  taxonomyMappings?: StudyMaterialTaxonomyMapping[];
  foundationReadiness?: StudyMaterialFoundationReadiness;
  hasEnglishLocale?: boolean;
  hasKannadaLocale?: boolean;
  primaryMapping?: StudyMaterialTaxonomyMapping | null;
}

export interface StudyMaterialListItem {
  id: string;
  code: string;
  contentType: StudyMaterialContentType;
  recordStatus: StudyMaterialRecordStatus;
  titleEn?: string | null;
  titleKn?: string | null;
  slugEn?: string | null;
  slugKn?: string | null;
  hasEnglishLocale: boolean;
  hasKannadaLocale: boolean;
  foundationReadiness: StudyMaterialFoundationReadiness;
  primaryTaxonomyPath: string;
  updatedAt: string | Date;
  updatedByAdminName?: string | null;
}

export interface StudyMaterialDetail extends StudyMaterial {
  englishLocale?: StudyMaterialLocale | null;
  kannadaLocale?: StudyMaterialLocale | null;
  auditLogs?: Array<{
    id: string;
    action: string;
    reason?: string | null;
    createdAt: string | Date;
  }>;
  readinessDetails: {
    foundationReadiness: StudyMaterialFoundationReadiness;
    isCanonicalReady: boolean;
    isEnglishReady: boolean;
    isKannadaReady: boolean;
    isTaxonomyReady: boolean;
    missingFields: string[];
    warnings: string[];
  };
}

export interface StudyMaterialFilters {
  search?: string;
  code?: string;
  contentType?: StudyMaterialContentType;
  recordStatus?: StudyMaterialRecordStatus;
  hasEnglishLocale?: boolean;
  hasKannadaLocale?: boolean;
  foundationReadiness?: StudyMaterialFoundationReadiness;
  categoryId?: string;
  subcategoryId?: string;
  topicId?: string;
  knowledgeAreaId?: string;
  createdByAdminId?: string;
  includeArchived?: boolean;
  page?: number;
  pageSize?: number;
  sortBy?: 'updatedAt' | 'createdAt' | 'code';
  sortOrder?: 'asc' | 'desc';
}

export interface StudyMaterialCreateRequest {
  code: string;
  contentType: StudyMaterialContentType;
  initialEnglishLocale?: {
    title: string;
    shortTitle?: string;
    slug?: string;
    summary?: string;
  };
  initialKannadaLocale?: {
    title: string;
    shortTitle?: string;
    slug?: string;
    summary?: string;
  };
  taxonomyMapping?: {
    categoryId: string;
    subcategoryId: string;
    topicId: string;
    knowledgeAreaId?: string;
    isPrimary?: boolean;
  };
}

export interface StudyMaterialLocaleRequest {
  title: string;
  shortTitle?: string;
  slug?: string;
  summary?: string;
  contentJson?: any;
  plainTextContent?: string;
}

export interface StudyMaterialTaxonomyRequest {
  categoryId: string;
  subcategoryId: string;
  topicId: string;
  knowledgeAreaId?: string;
  isPrimary?: boolean;
}
