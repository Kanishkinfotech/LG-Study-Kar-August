import { Router, Response } from 'express';
import { authenticateToken, requirePermission, AuthenticatedRequest } from '../middleware/auth';
import { StudyMaterialService, StudyMaterialError } from '../services/study-material.service';

const router: Router = Router();

router.use(authenticateToken);

function p(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] || '';
  return val || '';
}

function handleError(res: Response, err: any) {
  if (err instanceof StudyMaterialError) {
    return res.status(err.statusCode).json({
      success: false,
      error: { code: err.code, message: err.message },
      timestamp: new Date().toISOString(),
    });
  }
  console.error('Unhandled Study Material Error:', err);
  return res.status(400).json({
    success: false,
    error: { code: 'STUDY_MATERIAL_ERROR', message: err.message || 'Study material operation failed' },
    timestamp: new Date().toISOString(),
  });
}

// List & Pagination
router.get('/', requirePermission('study_materials.view'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const filters = {
      search: req.query.search as string,
      code: req.query.code as string,
      contentType: req.query.contentType as any,
      recordStatus: req.query.recordStatus as any,
      hasEnglishLocale: req.query.hasEnglishLocale !== undefined ? req.query.hasEnglishLocale === 'true' : undefined,
      hasKannadaLocale: req.query.hasKannadaLocale !== undefined ? req.query.hasKannadaLocale === 'true' : undefined,
      foundationReadiness: req.query.foundationReadiness as any,
      categoryId: req.query.categoryId as string,
      subcategoryId: req.query.subcategoryId as string,
      topicId: req.query.topicId as string,
      knowledgeAreaId: req.query.knowledgeAreaId as string,
      includeArchived: req.query.includeArchived === 'true',
      page: req.query.page ? Number(req.query.page) : 1,
      pageSize: req.query.pageSize ? Number(req.query.pageSize) : 20,
    };
    const result = await StudyMaterialService.getStudyMaterials(filters);
    return res.json({ success: true, data: result.items, meta: result.meta, timestamp: new Date().toISOString() });
  } catch (err) {
    return handleError(res, err);
  }
});

// Create Canonical Record
router.post('/', requirePermission('study_materials.create'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const created = await StudyMaterialService.createStudyMaterial(req.body, req.user!.userId);
    return res.status(201).json({ success: true, data: created, timestamp: new Date().toISOString() });
  } catch (err) {
    return handleError(res, err);
  }
});

// Detail View
router.get('/:studyMaterialId', requirePermission('study_materials.view'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const detail = await StudyMaterialService.getStudyMaterialById(p(req.params.studyMaterialId));
    return res.json({ success: true, data: detail, timestamp: new Date().toISOString() });
  } catch (err) {
    return handleError(res, err);
  }
});

// Update Canonical Record
router.patch('/:studyMaterialId', requirePermission('study_materials.update'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = await StudyMaterialService.updateStudyMaterial(p(req.params.studyMaterialId), req.body, req.user!.userId);
    return res.json({ success: true, data: updated, timestamp: new Date().toISOString() });
  } catch (err) {
    return handleError(res, err);
  }
});

// Locales
router.put('/:studyMaterialId/locales/en', requirePermission('study_materials.create', 'study_materials.update'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = await StudyMaterialService.saveLocale(p(req.params.studyMaterialId), 'en', req.body, req.user!.userId);
    return res.json({ success: true, data: updated, timestamp: new Date().toISOString() });
  } catch (err) {
    return handleError(res, err);
  }
});

router.put('/:studyMaterialId/locales/kn', requirePermission('study_materials.create', 'study_materials.update'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = await StudyMaterialService.saveLocale(p(req.params.studyMaterialId), 'kn', req.body, req.user!.userId);
    return res.json({ success: true, data: updated, timestamp: new Date().toISOString() });
  } catch (err) {
    return handleError(res, err);
  }
});

// Taxonomy Mappings
router.post('/:studyMaterialId/taxonomy-mappings', requirePermission('study_materials.update'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = await StudyMaterialService.addTaxonomyMapping(p(req.params.studyMaterialId), req.body, req.user!.userId);
    return res.status(201).json({ success: true, data: updated, timestamp: new Date().toISOString() });
  } catch (err) {
    return handleError(res, err);
  }
});

router.delete('/:studyMaterialId/taxonomy-mappings/:mappingId', requirePermission('study_materials.update'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = await StudyMaterialService.deleteTaxonomyMapping(p(req.params.studyMaterialId), p(req.params.mappingId), req.user!.userId);
    return res.json({ success: true, data: updated, timestamp: new Date().toISOString() });
  } catch (err) {
    return handleError(res, err);
  }
});

router.post('/:studyMaterialId/taxonomy-mappings/:mappingId/make-primary', requirePermission('study_materials.update'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = await StudyMaterialService.makePrimaryTaxonomyMapping(p(req.params.studyMaterialId), p(req.params.mappingId), req.user!.userId);
    return res.json({ success: true, data: updated, timestamp: new Date().toISOString() });
  } catch (err) {
    return handleError(res, err);
  }
});

// Archive & Restore
router.post('/:studyMaterialId/archive', requirePermission('study_materials.archive'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = await StudyMaterialService.archiveStudyMaterial(p(req.params.studyMaterialId), req.user!.userId);
    return res.json({ success: true, data: updated, timestamp: new Date().toISOString() });
  } catch (err) {
    return handleError(res, err);
  }
});

router.post('/:studyMaterialId/restore', requirePermission('study_materials.archive'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = await StudyMaterialService.restoreStudyMaterial(p(req.params.studyMaterialId), req.user!.userId);
    return res.json({ success: true, data: updated, timestamp: new Date().toISOString() });
  } catch (err) {
    return handleError(res, err);
  }
});

// Delete Draft
router.delete('/:studyMaterialId', requirePermission('study_materials.delete_draft'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await StudyMaterialService.deleteDraftStudyMaterial(p(req.params.studyMaterialId), req.user!.userId);
    return res.json({ success: true, data: result, timestamp: new Date().toISOString() });
  } catch (err) {
    return handleError(res, err);
  }
});

export default router;
