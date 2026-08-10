import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  StudyMaterialListItem,
  StudyMaterialFoundationReadiness,
  AcademicCategory,
  AcademicSubcategory,
  AcademicTopic,
  AcademicKnowledgeArea,
  PermissionKey,
} from '@study-karnataka/shared-types';
import {
  PageHeader,
  Card,
  Button,
  SearchInput,
  Select,
  Checkbox,
  Badge,
  StatusBadge,
  EmptyState,
  ErrorState,
  LoadingSpinner,
  Pagination,
} from '@study-karnataka/ui';
import { StudyMaterialApi, ApiError } from '../../api/study-materials.api';
import { AcademicTaxonomyApi } from '../../api/academic-taxonomy.api';
import {
  Plus,
  Eye,
  Edit2,
  Archive,
  RotateCcw,
  Trash2,
  RotateCcw as ResetIcon,
} from 'lucide-react';

export const AllContentPage: React.FC = () => {
  const navigate = useNavigate();

  // User & Permission checks
  const storedUserRaw = localStorage.getItem('admin_user');
  const user = storedUserRaw ? JSON.parse(storedUserRaw) : null;
  const userPermissions: PermissionKey[] = user?.permissions || [];
  const userRoles: string[] = user?.roles || ['Super Admin'];
  const isSuperAdmin = userRoles.includes('Super Admin');

  const canCreate = isSuperAdmin || userPermissions.includes('study_materials.create');
  const canUpdate = isSuperAdmin || userPermissions.includes('study_materials.update');
  const canArchive = isSuperAdmin || userPermissions.includes('study_materials.archive');
  const canDeleteDraft = isSuperAdmin || userPermissions.includes('study_materials.delete_draft');

  // State
  const [items, setItems] = useState<StudyMaterialListItem[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isForbidden, setIsForbidden] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [mappingFilter, setMappingFilter] = useState<string>('');
  const [foundationReadiness, setFoundationReadiness] = useState<string>('');
  const [accessTypeFilter, setAccessTypeFilter] = useState<string>('');
  const [recordStatus, setRecordStatus] = useState<string>('');
  const [languageFilter, setLanguageFilter] = useState<string>('');
  const [categoryId, setCategoryId] = useState('');
  const [subcategoryId, setSubcategoryId] = useState('');
  const [topicId, setTopicId] = useState('');
  const [knowledgeAreaId, setKnowledgeAreaId] = useState('');
  const [includeArchived, setIncludeArchived] = useState(false);

  // Taxonomy dropdown options
  const [categories, setCategories] = useState<AcademicCategory[]>([]);
  const [subcategories, setSubcategories] = useState<AcademicSubcategory[]>([]);
  const [topics, setTopics] = useState<AcademicTopic[]>([]);
  const [knowledgeAreas, setKnowledgeAreas] = useState<AcademicKnowledgeArea[]>([]);

  // Load taxonomy cascading options safely
  useEffect(() => {
    AcademicTaxonomyApi.getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (categoryId) {
      AcademicTaxonomyApi.getSubcategories(categoryId).then(setSubcategories).catch(() => setSubcategories([]));
    } else {
      setSubcategories([]);
    }
  }, [categoryId]);

  useEffect(() => {
    if (subcategoryId) {
      AcademicTaxonomyApi.getTopics(subcategoryId).then(setTopics).catch(() => setTopics([]));
    } else {
      setTopics([]);
    }
  }, [subcategoryId]);

  useEffect(() => {
    if (topicId) {
      AcademicTaxonomyApi.getKnowledgeAreas(topicId).then(setKnowledgeAreas).catch(() => setKnowledgeAreas([]));
    } else {
      setKnowledgeAreas([]);
    }
  }, [topicId]);

  const loadData = useCallback(async (page: number = 1) => {
    setIsLoading(true);
    setError(null);
    setIsForbidden(false);

    try {
      let hasEnglish: boolean | undefined = undefined;
      let hasKannada: boolean | undefined = undefined;
      if (languageFilter === 'BOTH') {
        hasEnglish = true;
        hasKannada = true;
      } else if (languageFilter === 'ENGLISH') {
        hasEnglish = true;
      } else if (languageFilter === 'KANNADA') {
        hasKannada = true;
      }

      const res = await StudyMaterialApi.getStudyMaterials({
        search: search.trim() || undefined,
        foundationReadiness: (foundationReadiness as StudyMaterialFoundationReadiness) || undefined,
        recordStatus: (recordStatus as any) || undefined,
        hasEnglishLocale: hasEnglish,
        hasKannadaLocale: hasKannada,
        categoryId: categoryId || undefined,
        subcategoryId: subcategoryId || undefined,
        topicId: topicId || undefined,
        knowledgeAreaId: knowledgeAreaId || undefined,
        includeArchived: includeArchived || recordStatus === 'ARCHIVED',
        page,
        pageSize: 20,
      });

      let filteredItems = res.items;
      if (accessTypeFilter) {
        filteredItems = filteredItems.filter((i: any) => i.accessType === accessTypeFilter);
      }
      if (mappingFilter === 'MAPPED') {
        filteredItems = filteredItems.filter((i: any) => i.primaryTaxonomyPath && i.primaryTaxonomyPath !== 'Unmapped' && i.primaryTaxonomyPath !== 'Unassigned Taxonomy');
      } else if (mappingFilter === 'UNMAPPED') {
        filteredItems = filteredItems.filter((i: any) => !i.primaryTaxonomyPath || i.primaryTaxonomyPath === 'Unmapped' || i.primaryTaxonomyPath === 'Unassigned Taxonomy');
      }

      setItems(filteredItems);
      setPagination(res.meta);
    } catch (err: any) {
      if (err instanceof ApiError && err.status === 403) {
        setIsForbidden(true);
      } else {
        setError(err.message || 'Unable to load Study Materials');
      }
    } finally {
      setIsLoading(false);
    }
  }, [search, mappingFilter, accessTypeFilter, foundationReadiness, recordStatus, languageFilter, categoryId, subcategoryId, topicId, knowledgeAreaId, includeArchived]);

  useEffect(() => {
    loadData(1);
  }, [loadData]);

  const resetFilters = () => {
    setSearch('');
    setMappingFilter('');
    setFoundationReadiness('');
    setRecordStatus('');
    setLanguageFilter('');
    setCategoryId('');
    setSubcategoryId('');
    setTopicId('');
    setKnowledgeAreaId('');
    setIncludeArchived(false);
  };

  const handleArchiveToggle = async (item: StudyMaterialListItem) => {
    if (!canArchive) {
      alert('You do not have permission to archive/restore study materials.');
      return;
    }
    try {
      if (item.recordStatus === 'ACTIVE') {
        await StudyMaterialApi.archiveStudyMaterial(item.id);
      } else {
        await StudyMaterialApi.restoreStudyMaterial(item.id);
      }
      loadData(pagination.page);
    } catch (err: any) {
      alert(err.message || 'Operation failed');
    }
  };

  const handleDeleteDraft = async (item: StudyMaterialListItem) => {
    if (!canDeleteDraft) {
      alert('You do not have permission to delete draft study materials.');
      return;
    }
    if (!window.confirm(`Delete draft study material '${item.code}'? This action cannot be undone.`)) return;
    try {
      await StudyMaterialApi.deleteDraftStudyMaterial(item.id);
      loadData(pagination.page);
    } catch (err: any) {
      alert(err.message || 'Cannot delete draft study material');
    }
  };

  const getReadinessBadge = (readiness: StudyMaterialFoundationReadiness) => {
    switch (readiness) {
      case 'BOTH_LANGUAGES_READY':
        return <Badge label="Both Languages Ready" variant="success" />;
      case 'ENGLISH_READY':
        return <Badge label="English Ready" variant="info" />;
      case 'KANNADA_READY':
        return <Badge label="Kannada Ready" variant="info" />;
      case 'INCOMPLETE':
        return <Badge label="Incomplete" variant="warning" />;
      case 'NOT_STARTED':
      default:
        return <Badge label="Not Started" variant="neutral" />;
    }
  };

  const getBilingualStatusBadge = (status?: any) => {
    switch (status) {
      case 'BOTH_PUBLISHED':
        return <Badge label="Both Published" variant="success" />;
      case 'PARTIALLY_PUBLISHED':
        return <Badge label="Partially Published" variant="info" />;
      case 'BOTH_APPROVED':
        return <Badge label="Both Approved" variant="info" />;
      case 'PARTIALLY_REVIEWED':
        return <Badge label="Partially Reviewed" variant="warning" />;
      case 'BOTH_DRAFT':
        return <Badge label="Both Draft" variant="neutral" />;
      case 'ENGLISH_ONLY':
        return <Badge label="English Only" variant="neutral" />;
      case 'KANNADA_ONLY':
        return <Badge label="Kannada Only" variant="neutral" />;
      default:
        return <Badge label="Not Started" variant="neutral" />;
    }
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#F7F8FC', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
      {/* Page Header */}
      <PageHeader
        title="Study Materials"
        subtitle="Manage canonical study notes, articles, and syllabus modules across English and Kannada locales."
        actions={
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button
              variant="outline"
              onClick={() => navigate('/study-materials/review-queue')}
            >
              Review Queue
            </Button>
            {canCreate && (
              <Button
                variant="primary"
                leftIcon={<Plus size={16} />}
                onClick={() => navigate('/study-materials/new')}
              >
                Add Content
              </Button>
            )}
          </div>
        }
      />

      {/* Filter Card */}
      <Card style={{ marginBottom: '24px', padding: '20px', borderRadius: '16px', border: '1px solid #E6EAF0' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Filter Row 1 */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code or title..."
            />

            <Select
              value={mappingFilter}
              onChange={(e) => setMappingFilter(e.target.value)}
              options={[
                { label: 'All Academic Mappings', value: '' },
                { label: 'Mapped Only', value: 'MAPPED' },
                { label: 'Not Mapped Only', value: 'UNMAPPED' },
              ]}
            />

            <Select
              value={foundationReadiness}
              onChange={(e) => setFoundationReadiness(e.target.value)}
              options={[
                { label: 'All Readiness Statuses', value: '' },
                { label: 'Both Languages Ready', value: 'BOTH_LANGUAGES_READY' },
                { label: 'English Ready', value: 'ENGLISH_READY' },
                { label: 'Kannada Ready', value: 'KANNADA_READY' },
                { label: 'Incomplete', value: 'INCOMPLETE' },
                { label: 'Not Started', value: 'NOT_STARTED' },
              ]}
            />

            <Select
              value={accessTypeFilter}
              onChange={(e) => setAccessTypeFilter(e.target.value)}
              options={[
                { label: 'All Access Types', value: '' },
                { label: 'Completely Free', value: 'FREE' },
                { label: 'Completely Paid', value: 'PAID' },
                { label: 'Freemium', value: 'FREEMIUM' },
              ]}
            />

            <Select
              value={recordStatus}
              onChange={(e) => setRecordStatus(e.target.value)}
              options={[
                { label: 'All Statuses', value: '' },
                { label: 'Active', value: 'ACTIVE' },
                { label: 'Archived', value: 'ARCHIVED' },
              ]}
            />

            <Select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              options={[
                { label: 'All Languages', value: '' },
                { label: 'Both English & Kannada', value: 'BOTH' },
                { label: 'English Available', value: 'ENGLISH' },
                { label: 'Kannada Available', value: 'KANNADA' },
              ]}
            />
          </div>

          {/* Filter Row 2 */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', alignItems: 'center' }}>
            <Select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setSubcategoryId('');
                setTopicId('');
                setKnowledgeAreaId('');
              }}
              options={[
                { label: 'All Categories', value: '' },
                ...categories.map((c) => ({ label: `${c.nameEn} (${c.code})`, value: c.id })),
              ]}
            />

            <Select
              value={subcategoryId}
              disabled={!categoryId}
              onChange={(e) => {
                setSubcategoryId(e.target.value);
                setTopicId('');
                setKnowledgeAreaId('');
              }}
              options={[
                { label: 'All Subcategories', value: '' },
                ...subcategories.map((s) => ({ label: `${s.nameEn} (${s.code})`, value: s.id })),
              ]}
            />

            <Select
              value={topicId}
              disabled={!subcategoryId}
              onChange={(e) => {
                setTopicId(e.target.value);
                setKnowledgeAreaId('');
              }}
              options={[
                { label: 'All Topics', value: '' },
                ...topics.map((t) => ({ label: `${t.nameEn} (${t.code})`, value: t.id })),
              ]}
            />

            <Select
              value={knowledgeAreaId}
              disabled={!topicId}
              onChange={(e) => setKnowledgeAreaId(e.target.value)}
              options={[
                { label: 'All Knowledge Areas', value: '' },
                ...knowledgeAreas.map((ka) => ({ label: `${ka.nameEn} (${ka.code})`, value: ka.id })),
              ]}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', justifyContent: 'space-between' }}>
              <Checkbox
                label="Include Archived"
                checked={includeArchived}
                onChange={(e) => setIncludeArchived(e.target.checked)}
              />

              <Button variant="outline" size="sm" leftIcon={<ResetIcon size={14} />} onClick={resetFilters}>
                Reset
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* MUTUALLY EXCLUSIVE STATES */}

      {/* 1. LOADING STATE */}
      {isLoading && (
        <Card style={{ padding: '48px', textAlign: 'center', backgroundColor: '#FFFFFF', borderRadius: '16px' }}>
          <LoadingSpinner size="lg" />
          <p style={{ marginTop: '16px', color: '#64748B', fontSize: '14px' }}>Loading study materials...</p>
        </Card>
      )}

      {/* 2. FORBIDDEN 403 STATE */}
      {!isLoading && isForbidden && (
        <ErrorState
          title="403 — Access Forbidden"
          message="Your administrative role does not have permission to view Study Materials."
        />
      )}

      {/* 3. API ERROR STATE */}
      {!isLoading && !isForbidden && error && (
        <ErrorState
          title="Unable to load Study Materials"
          message={error}
          onRetry={() => loadData(1)}
        />
      )}

      {/* 4. SUCCESS BUT EMPTY STATE */}
      {!isLoading && !isForbidden && !error && items.length === 0 && (
        <EmptyState
          title="No Study Materials Yet"
          description="Create your first bilingual Study Material and connect it to the academic taxonomy."
          actionLabel={canCreate ? "+ Add Content" : undefined}
          onAction={canCreate ? () => navigate('/study-materials/new') : undefined}
        />
      )}

      {/* 5. SUCCESS WITH RECORDS STATE */}
      {!isLoading && !isForbidden && !error && items.length > 0 && (
        <Card style={{ padding: 0, borderRadius: '16px', overflow: 'hidden', border: '1px solid #E6EAF0' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#FFFFFF', fontSize: '14px' }}>
              <thead style={{ backgroundColor: '#F7F8FC', borderBottom: '1px solid #E6EAF0' }}>
                <tr>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Content Code</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>English Title</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Kannada Title</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Access</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Primary Taxonomy</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Bilingual Status</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Foundation Readiness</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Status</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Last Updated</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #E6EAF0', transition: 'background-color 0.15s ease' }}>
                    <td style={{ padding: '14px 16px', fontFamily: 'monospace', fontWeight: 700, color: '#EF2323', fontSize: '13px' }}>
                      {item.code}
                    </td>

                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#111827' }}>
                      {item.titleEn || <span style={{ color: '#94A3B8', fontStyle: 'italic' }}>No English Title</span>}
                    </td>

                    <td style={{ padding: '14px 16px', color: '#334155' }}>
                      {item.titleKn || <span style={{ color: '#94A3B8', fontStyle: 'italic' }}>No Kannada Title</span>}
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <Badge
                        label={(item as any).accessType || 'FREE'}
                        variant={(item as any).accessType === 'PAID' ? 'error' : (item as any).accessType === 'FREEMIUM' ? 'warning' : 'success'}
                      />
                    </td>

                    <td style={{ padding: '14px 16px', color: '#475569', fontSize: '13px' }}>
                      {item.primaryTaxonomyPath || 'Unmapped'}
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      {getBilingualStatusBadge(item.bilingualStatus)}
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      {getReadinessBadge(item.foundationReadiness)}
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <StatusBadge status={item.recordStatus} />
                    </td>

                    <td style={{ padding: '14px 16px', color: '#64748B', fontSize: '13px' }}>
                      {new Date(item.updatedAt).toLocaleDateString()}
                    </td>

                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/study-materials/${item.id}`)}
                          title="View Details"
                        >
                          <Eye size={16} color="#475569" />
                        </Button>

                        {canUpdate && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/study-materials/${item.id}/edit`)}
                            title="Edit Content"
                          >
                            <Edit2 size={16} color="#2563EB" />
                          </Button>
                        )}

                        {canArchive && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleArchiveToggle(item)}
                            title={item.recordStatus === 'ACTIVE' ? 'Archive' : 'Restore'}
                          >
                            {item.recordStatus === 'ACTIVE' ? <Archive size={16} color="#D97706" /> : <RotateCcw size={16} color="#059669" />}
                          </Button>
                        )}

                        {canDeleteDraft && item.recordStatus === 'ACTIVE' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteDraft(item)}
                            title="Delete Draft"
                          >
                            <Trash2 size={16} color="#EF2323" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.totalPages > 1 && (
            <div style={{ padding: '12px 20px', borderTop: '1px solid #E6EAF0' }}>
              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={(page) => loadData(page)}
              />
            </div>
          )}
        </Card>
      )}
    </div>
  );
};
