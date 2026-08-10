import { z } from 'zod';
import {
  StudyMaterialContentType,
  StudyMaterialFoundationReadiness,
  StudyMaterialLocaleStatus,
} from '@study-karnataka/shared-types';
import { toUpperSnakeCase, isValidSlug } from './academic-taxonomy';

export function evaluateStudyMaterialFoundationReadiness(
  material: { code?: string; contentType?: string },
  locales: Array<{
    language: string;
    title?: string | null;
    slug?: string | null;
    summary?: string | null;
    localeStatus?: string | null;
  }> = [],
  mappings: Array<{
    categoryId?: string | null;
    subcategoryId?: string | null;
    topicId?: string | null;
    isPrimary?: boolean;
  }> = []
): {
  foundationReadiness: StudyMaterialFoundationReadiness;
  isCanonicalReady: boolean;
  isEnglishReady: boolean;
  isKannadaReady: boolean;
  isTaxonomyReady: boolean;
  missingFields: string[];
  warnings: string[];
} {
  const missingFields: string[] = [];
  const warnings: string[] = [];

  // 1. Canonical structural checks
  const isCanonicalReady = Boolean(material.code && material.contentType);
  if (!material.code) missingFields.push('Study Material Code');
  if (!material.contentType) missingFields.push('Content Type');

  // 2. Taxonomy mapping structural checks
  const primaryMapping = mappings.find((m) => m.isPrimary) || mappings[0];
  const isTaxonomyReady = Boolean(
    mappings.length > 0 &&
      primaryMapping &&
      primaryMapping.categoryId &&
      primaryMapping.subcategoryId &&
      primaryMapping.topicId
  );

  if (mappings.length === 0) {
    missingFields.push('Taxonomy Mapping');
  } else {
    if (!primaryMapping) missingFields.push('Primary Taxonomy Mapping');
    if (primaryMapping && (!primaryMapping.categoryId || !primaryMapping.subcategoryId || !primaryMapping.topicId)) {
      missingFields.push('Complete Primary Taxonomy Path (Category, Subcategory, Topic)');
    }
  }

  // 3. Locale checks
  const enLocale = locales.find((l) => l.language === 'en');
  const knLocale = locales.find((l) => l.language === 'kn');

  const isEnglishReady = Boolean(
    enLocale &&
      enLocale.title &&
      enLocale.title.trim() &&
      enLocale.slug &&
      enLocale.slug.trim() &&
      enLocale.summary &&
      enLocale.summary.trim()
  );

  const isKannadaReady = Boolean(
    knLocale &&
      knLocale.title &&
      knLocale.title.trim() &&
      knLocale.slug &&
      knLocale.slug.trim() &&
      knLocale.summary &&
      knLocale.summary.trim()
  );

  if (!enLocale) missingFields.push('English Locale (Title, Slug, Summary)');
  else if (!isEnglishReady) missingFields.push('Complete English Locale (Title, Slug, Summary)');

  if (!knLocale) missingFields.push('Kannada Locale (Title, Slug, Summary)');
  else if (!isKannadaReady) missingFields.push('Complete Kannada Locale (Title, Slug, Summary)');

  // Overall foundation readiness calculation
  let foundationReadiness: StudyMaterialFoundationReadiness = 'NOT_STARTED';

  const isStructurallyComplete = isCanonicalReady && isTaxonomyReady;

  if (!enLocale && !knLocale) {
    foundationReadiness = 'NOT_STARTED';
  } else if (isStructurallyComplete && isEnglishReady && isKannadaReady) {
    foundationReadiness = 'BOTH_LANGUAGES_READY';
  } else if (isStructurallyComplete && isEnglishReady) {
    foundationReadiness = 'ENGLISH_READY';
  } else if (isStructurallyComplete && isKannadaReady) {
    foundationReadiness = 'KANNADA_READY';
  } else {
    foundationReadiness = 'INCOMPLETE';
  }

  return {
    foundationReadiness,
    isCanonicalReady,
    isEnglishReady,
    isKannadaReady,
    isTaxonomyReady,
    missingFields,
    warnings,
  };
}

// Zod Schemas for Study Material APIs
export const createStudyMaterialSchema = z.object({
  code: z.string().min(2).max(100).transform(toUpperSnakeCase).optional().nullable(),
  contentType: z.enum(['ARTICLE', 'STUDY_NOTE', 'LESSON', 'CHAPTER', 'GUIDE', 'REFERENCE']),
  initialEnglishLocale: z
    .object({
      title: z.string().min(2).max(200),
      shortTitle: z.string().max(100).optional().nullable(),
      slug: z.string().min(2).max(200).refine(isValidSlug, 'Invalid English slug format').optional(),
      summary: z.string().max(2000).optional().nullable(),
    })
    .optional(),
  initialKannadaLocale: z
    .object({
      title: z.string().min(2).max(200),
      shortTitle: z.string().max(100).optional().nullable(),
      slug: z.string().min(2).max(200).refine(isValidSlug, 'Invalid Kannada slug format').optional(),
      summary: z.string().max(2000).optional().nullable(),
    })
    .optional(),
  taxonomyMapping: z
    .object({
      categoryId: z.string().uuid(),
      subcategoryId: z.string().uuid(),
      topicId: z.string().uuid(),
      knowledgeAreaId: z.string().uuid().optional().nullable(),
      isPrimary: z.boolean().default(true),
    })
    .optional(),
});

export const updateStudyMaterialSchema = z.object({
  code: z.string().min(3).max(100).transform(toUpperSnakeCase).optional(),
  contentType: z.enum(['ARTICLE', 'STUDY_NOTE', 'LESSON', 'CHAPTER', 'GUIDE', 'REFERENCE']).optional(),
  version: z.number().int().optional(),
});

export const saveStudyMaterialLocaleSchema = z.object({
  title: z.string().min(2, 'Title is required').max(200),
  shortTitle: z.string().max(100).optional().nullable(),
  slug: z.string().min(2, 'Slug is required').max(200).refine(isValidSlug, 'Invalid slug format'),
  summary: z.string().max(2000).optional().nullable(),
  contentJson: z.any().optional().nullable(),
  plainTextContent: z.string().max(50000).optional().nullable(),
});

export const createTaxonomyMappingSchema = z.object({
  categoryId: z.string().uuid('Valid Category ID is required'),
  subcategoryId: z.string().uuid('Valid Subcategory ID is required'),
  topicId: z.string().uuid('Valid Topic ID is required'),
  knowledgeAreaId: z.string().uuid().optional().nullable(),
  isPrimary: z.boolean().default(false),
});
