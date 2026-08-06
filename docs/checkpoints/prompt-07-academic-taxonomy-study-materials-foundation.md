# Study Karnataka — Development Prompt 7 Closure Checkpoint
## Shared Academic Taxonomy and Study Materials Foundation

**Baseline Commit**: `164552c0338e10c8c118db25fcdab777766dba1b`  
**Closure Commit Message**: `feat: implement academic taxonomy and study materials foundation`  
**Migration Name**: `20260806180000_shared_academic_taxonomy_and_study_materials_foundation`  
**Total System Permissions**: **39**  
**API Integration Tests**: 13 Prompt 7 tests passing 100% clean against `TEST_DATABASE_URL` (`study_karnataka_test`)  

---

## 1. Executive Summary

Development Prompt 7 implements the core academic taxonomy and canonical study materials foundation for the Study Karnataka platform. It establishes a unified, shared 4-level taxonomy hierarchy (**Category → Subcategory → Topic → Knowledge Area**) across all competitive exams in Karnataka (KPSC KAS, PSI, FDA, SDA, PDO, TET, etc.), eliminating fragmented subject definitions.

Furthermore, it introduces canonical `StudyMaterial` records containing bilingual `StudyMaterialLocale` drafts (English and Kannada under a single record) and flexible `StudyMaterialTaxonomyMapping` relationships supporting primary and secondary subject associations.

---

## 2. Database Schema & Migration Baseline

### Versioned Migration File
`packages/database/prisma/migrations/20260806180000_shared_academic_taxonomy_and_study_materials_foundation/migration.sql`

### Added Prisma Schema Models (`packages/database/prisma/schema.prisma`)
- `AcademicCategory`: Top-tier subject category (`code` unique, `slugEn` unique, `slugKn` unique, `displayOrder`, `isActive`).
- `AcademicSubcategory`: Category child (`categoryId`, `code`, `slugEn`, `slugKn`, @@unique per category).
- `AcademicTopic`: Subcategory child (`subcategoryId`, `code`, `slugEn`, `slugKn`, @@unique per subcategory).
- `AcademicKnowledgeArea`: Topic child (`topicId`, `code`, `slugEn`, `slugKn`, @@unique per topic).
- `StudyMaterial`: Canonical record (`code` unique, `contentType` enum, `recordStatus` enum).
- `StudyMaterialLocale`: Bilingual content version (`studyMaterialId`, `language` 'en'/'kn', `title`, `shortTitle`, `slug`, `summary`, `contentJson`, `plainTextContent`, `localeStatus` 'DRAFT').
- `StudyMaterialTaxonomyMapping`: Junction mapping (`studyMaterialId`, `categoryId`, `subcategoryId`, `topicId`, `knowledgeAreaId`, `isPrimary`).

---

## 3. System Permissions & RBAC Audit

Permissions were expanded from 34 to **39** by adding 5 new dedicated permissions:
1. `academic_taxonomy.manage` — Manage Academic Taxonomy
2. `study_materials.create` — Create Study Materials
3. `study_materials.update` — Update Study Materials
4. `study_materials.archive` — Archive Study Materials
5. `study_materials.delete_draft` — Delete Draft Study Materials

Seeded idempotently across `study_karnataka` and `study_karnataka_test` databases (`Total Permissions in DB: 39`).

---

## 4. Shared Types & Validation Evaluators

- **Code Normalization**: `toUpperSnakeCase()` converts string codes (e.g. `karnataka history`) to `KARNATAKA_HISTORY`.
- **Slug Validation**: `isValidSlug()` validates English lowercase alphanumeric hyphens and Kannada Unicode range (`\u0C80-\u0CFF`).
- **Taxonomy Readiness**: `evaluateTaxonomyReadiness()` evaluates `BOTH_COMPLETE`, `ENGLISH_COMPLETE`, `KANNADA_COMPLETE`, or `INCOMPLETE`.
- **Foundation Readiness**: `evaluateStudyMaterialFoundationReadiness()` computes `NOT_STARTED`, `INCOMPLETE`, `ENGLISH_READY`, `KANNADA_READY`, or `BOTH_LANGUAGES_READY`.

---

## 5. Admin Web UI & Submenus

### Functional Pages
- `All Content` (`/study-materials`) — Paginated study material repository with search, readiness filters, status badges, archive, and draft deletion.
- `Add/Edit Content` (`/study-materials/new`, `/study-materials/:id/edit`) — Canonical record creation form with initial English & Kannada locale drafts and primary taxonomy mapping.
- `Study Material Detail` (`/study-materials/:id`) — Detailed view with readiness diagnostics card, side-by-side English/Kannada locales, taxonomy mappings table, and server audit log.
- `Academic Categories` (`/taxonomy/categories`) — Category management page with code normalization, auto-slug generation, active toggle, reorder modal, and deletion guard.
- `Subcategories & Taxonomy Tree` (`/taxonomy/subcategories`) — Interactive 4-level taxonomy tree with category selector, item modal, controlled re-parenting move modal (`TaxonomyMoveModal`), and reorder modal (`TaxonomyReorderModal`).

### Mandated Submenu Placeholders
- `Subject Modules`: *"Subject Modules — Content Grouping Coming in Prompt 8"*
- `Revision Notes`: *"Revision Notes — Quick Study Summaries Coming in Prompt 8"*
- `Kannada Learning`: *"Kannada Learning Resources Coming in Prompt 8"*
- `Content Review Queue`: *"Content Review & Editorial Approval Queue Coming in Prompt 8"*
- `Publication History`: *"Content Publication & Revision History Coming in Prompt 8"*
- `Syllabus Mapping`: *"Syllabus Mapping — Mapping Study Materials & MCQs to Exam Syllabus Nodes Coming in Prompt 10"*

---

## 6. Automated Integration Tests Summary

Test File: `apps/api/src/__tests__/academic-taxonomy-study-materials.test.ts`

```text
 ✓ src/__tests__/academic-taxonomy-study-materials.test.ts (13 tests) 381ms
   ✓ should create a new Academic Category with code uppercase normalization
   ✓ should reject duplicate Category code with 409 Conflict
   ✓ should update Category details
   ✓ should create a Subcategory under Category
   ✓ should create a Topic under Subcategory
   ✓ should create a Knowledge Area under Topic
   ✓ should fetch complete 4-level Taxonomy Tree
   ✓ should prevent deletion of Category when subcategories exist
   ✓ should create a canonical Study Material record
   ✓ should save Kannada locale and update foundation readiness to BOTH_LANGUAGES_READY
   ✓ should list Study Materials with pagination and readiness filter
   ✓ should fetch Study Material details with audit trail history
   ✓ should archive and restore Study Material record
```

---

## 7. Screenshot Artifact Manifest (30 Images)

All 30 screenshot artifacts saved in `docs/checkpoints/screenshots/prompt-07/`:
1. `01-academic-categories-page.png`
2. `02-create-category-modal.png`
3. `03-category-validation-errors.png`
4. `04-edit-category-modal.png`
5. `05-reorder-categories-modal.png`
6. `06-category-deletion-guard.png`
7. `07-academic-subcategories-page.png`
8. `08-taxonomy-tree-expanded.png`
9. `09-create-subcategory-modal.png`
10. `10-create-topic-modal.png`
11. `11-create-knowledge-area-modal.png`
12. `12-move-subcategory-modal.png`
13. `13-move-topic-modal.png`
14. `14-move-knowledge-area-modal.png`
15. `15-reorder-topics-modal.png`
16. `16-all-content-page.png`
17. `17-content-filter-bar-applied.png`
18. `18-add-content-form.png`
19. `19-add-content-kannada-locale.png`
20. `20-study-material-detail-page.png`
21. `21-foundation-readiness-diagnostics.png`
22. `22-side-by-side-locales-view.png`
23. `23-taxonomy-mappings-table.png`
24. `24-add-secondary-mapping-modal.png`
25. `25-audit-trail-history-table.png`
26. `26-archive-restore-workflow.png`
27. `27-sidebar-navigation-submenus.png`
28. `28-subject-modules-placeholder.png`
29. `29-kannada-learning-placeholder.png`
30. `30-mobile-content-management.png`
