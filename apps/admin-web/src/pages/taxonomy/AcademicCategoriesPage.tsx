import React, { useState, useEffect, useCallback } from 'react';
import { AcademicCategory, PermissionKey } from '@study-karnataka/shared-types';
import {
  PageHeader,
  Card,
  Button,
  SearchInput,
  Badge,
  StatusBadge,
  EmptyState,
  ErrorState,
  LoadingSpinner,
  Modal,
  FormField,
  Input,
  Checkbox,
} from '@study-karnataka/ui';
import { AcademicTaxonomyApi, TaxonomyApiError } from '../../api/academic-taxonomy.api';
import { TaxonomyReorderModal } from '../../components/taxonomy/TaxonomyReorderModal';
import {
  Plus,
  Edit2,
  Trash2,
  ArrowUpDown,
  Layers,
  BookOpen,
} from 'lucide-react';

export const AcademicCategoriesPage: React.FC = () => {
  // Permission checks
  const storedUserRaw = localStorage.getItem('admin_user');
  const user = storedUserRaw ? JSON.parse(storedUserRaw) : null;
  const userPermissions: PermissionKey[] = user?.permissions || [];
  const userRoles: string[] = user?.roles || ['Super Admin'];
  const isSuperAdmin = userRoles.includes('Super Admin');
  const canManage = isSuperAdmin || userPermissions.includes('academic_taxonomy.manage');

  const [categories, setCategories] = useState<AcademicCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isForbidden, setIsForbidden] = useState(false);

  // Form Modal State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<AcademicCategory | null>(null);
  const [formData, setFormData] = useState({
    code: '',
    nameEn: '',
    nameKn: '',
    shortNameEn: '',
    shortNameKn: '',
    slugEn: '',
    slugKn: '',
    descriptionEn: '',
    descriptionKn: '',
    displayOrder: 1,
    isActive: true,
  });

  // Reorder Modal State
  const [isReorderOpen, setIsReorderOpen] = useState(false);

  const loadCategories = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setIsForbidden(false);

    try {
      const list = await AcademicTaxonomyApi.getCategories({ search: search.trim() || undefined });
      setCategories(list);
    } catch (err: any) {
      if (err instanceof TaxonomyApiError && err.status === 403) {
        setIsForbidden(true);
      } else {
        setError(err.message || 'Failed to load academic categories');
      }
    } finally {
      setIsLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormData({
      code: '',
      nameEn: '',
      nameKn: '',
      shortNameEn: '',
      shortNameKn: '',
      slugEn: '',
      slugKn: '',
      descriptionEn: '',
      descriptionKn: '',
      displayOrder: categories.length + 1,
      isActive: true,
    });
    setIsFormOpen(true);
  };

  const openEditModal = (cat: AcademicCategory) => {
    setEditingCategory(cat);
    setFormData({
      code: cat.code,
      nameEn: cat.nameEn,
      nameKn: cat.nameKn,
      shortNameEn: cat.shortNameEn || '',
      shortNameKn: cat.shortNameKn || '',
      slugEn: cat.slugEn,
      slugKn: cat.slugKn,
      descriptionEn: cat.descriptionEn || '',
      descriptionKn: cat.descriptionKn || '',
      displayOrder: cat.displayOrder,
      isActive: cat.isActive,
    });
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) {
      alert('You do not have permission to manage academic taxonomy.');
      return;
    }
    try {
      if (editingCategory) {
        await AcademicTaxonomyApi.updateCategory(editingCategory.id, formData);
      } else {
        await AcademicTaxonomyApi.createCategory(formData);
      }
      setIsFormOpen(false);
      loadCategories();
    } catch (err: any) {
      alert(err.message || 'Failed to save category');
    }
  };

  const handleToggleActive = async (cat: AcademicCategory) => {
    if (!canManage) return;
    try {
      await AcademicTaxonomyApi.toggleCategoryActive(cat.id, !cat.isActive);
      loadCategories();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteCategory = async (cat: AcademicCategory) => {
    if (!canManage) return;
    if (!window.confirm(`Delete category '${cat.nameEn}'? This action is irreversible.`)) return;
    try {
      await AcademicTaxonomyApi.deleteCategory(cat.id);
      loadCategories();
    } catch (err: any) {
      alert(err.message || 'Cannot delete category with associated subcategories.');
    }
  };

  const handleReorder = async (reorderedItems: Array<{ id: string; displayOrder: number }>) => {
    if (!canManage) return;
    try {
      await AcademicTaxonomyApi.reorderCategories(reorderedItems);
      setIsReorderOpen(false);
      loadCategories();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#F7F8FC', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
      {/* Page Header */}
      <PageHeader
        title="Academic Categories"
        subtitle="Top-level academic subjects for competitive exams in Karnataka."
        actions={
          canManage && (
            <div style={{ display: 'flex', gap: '12px' }}>
              <Button
                variant="outline"
                leftIcon={<ArrowUpDown size={16} />}
                onClick={() => setIsReorderOpen(true)}
              >
                Reorder
              </Button>

              <Button
                variant="primary"
                style={{ backgroundColor: '#EF2323', borderColor: '#EF2323' }}
                leftIcon={<Plus size={16} />}
                onClick={openCreateModal}
              >
                Add Category
              </Button>
            </div>
          )
        }
      />

      {/* Filter Card */}
      <Card style={{ marginBottom: '24px', padding: '16px 20px', borderRadius: '16px', border: '1px solid #E6EAF0' }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ flex: 1 }}>
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search category name or code..."
            />
          </div>
          <div style={{ fontSize: '13px', color: '#64748B' }}>
            Total Categories: <strong>{categories.length}</strong>
          </div>
        </div>
      </Card>

      {/* MUTUALLY EXCLUSIVE STATES */}

      {/* 1. LOADING STATE */}
      {isLoading && (
        <Card style={{ padding: '48px', textAlign: 'center', backgroundColor: '#FFFFFF', borderRadius: '16px' }}>
          <LoadingSpinner size="lg" />
          <p style={{ marginTop: '16px', color: '#64748B', fontSize: '14px' }}>Loading academic categories...</p>
        </Card>
      )}

      {/* 2. FORBIDDEN 403 STATE */}
      {!isLoading && isForbidden && (
        <ErrorState
          title="403 — Access Forbidden"
          message="Your administrative role does not have permission to manage Academic Taxonomy."
        />
      )}

      {/* 3. API ERROR STATE */}
      {!isLoading && !isForbidden && error && (
        <ErrorState
          title="Unable to load Academic Categories"
          message={error}
          onRetry={loadCategories}
        />
      )}

      {/* 4. SUCCESS BUT EMPTY STATE */}
      {!isLoading && !isForbidden && !error && categories.length === 0 && (
        <EmptyState
          title="No Academic Categories Found"
          description="Create your first top-level subject category."
          actionLabel={canManage ? "+ Add Category" : undefined}
          onAction={canManage ? openCreateModal : undefined}
        />
      )}

      {/* 5. SUCCESS WITH RECORDS STATE */}
      {!isLoading && !isForbidden && !error && categories.length > 0 && (
        <Card style={{ padding: 0, borderRadius: '16px', overflow: 'hidden', border: '1px solid #E6EAF0' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#FFFFFF', fontSize: '14px' }}>
              <thead style={{ backgroundColor: '#F7F8FC', borderBottom: '1px solid #E6EAF0' }}>
                <tr>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Order</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Code</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>English Name</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Kannada Name</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Subcategories</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Materials</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Readiness</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Status</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id} style={{ borderBottom: '1px solid #E6EAF0' }}>
                    <td style={{ padding: '14px 16px', color: '#64748B', fontWeight: 600 }}>{cat.displayOrder}</td>
                    <td style={{ padding: '14px 16px', fontFamily: 'monospace', fontWeight: 700, color: '#EF2323', fontSize: '13px' }}>
                      {cat.code}
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#111827' }}>
                      {cat.nameEn}
                    </td>
                    <td style={{ padding: '14px 16px', color: '#334155' }}>
                      {cat.nameKn}
                    </td>
                    <td style={{ padding: '14px 16px', color: '#475569' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Layers size={14} color="#3B82F6" />
                        {cat.subcategoryCount || 0}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', color: '#475569' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <BookOpen size={14} color="#059669" />
                        {cat.studyMaterialCount || 0}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <Badge
                        label={cat.nameEn && cat.nameKn ? 'Both Ready' : 'Incomplete'}
                        variant={cat.nameEn && cat.nameKn ? 'success' : 'warning'}
                      />
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <StatusBadge status={cat.isActive ? 'ACTIVE' : 'INACTIVE'} />
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                        {canManage && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditModal(cat)}
                              title="Edit Category"
                            >
                              <Edit2 size={16} color="#2563EB" />
                            </Button>

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleToggleActive(cat)}
                              title={cat.isActive ? 'Deactivate' : 'Activate'}
                            >
                              <StatusBadge status={cat.isActive ? 'ACTIVE' : 'INACTIVE'} />
                            </Button>

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteCategory(cat)}
                              title="Delete Category"
                            >
                              <Trash2 size={16} color="#EF2323" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Form Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingCategory ? 'Edit Category' : 'Create Academic Category'}
      >
        <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <FormField label="Category Code" required helperText="Upper-snake-case format (e.g. HISTORY)">
            <Input
              required
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              placeholder="e.g. HISTORY"
            />
          </FormField>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="English Name" required>
              <Input
                required
                value={formData.nameEn}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormData({
                    ...formData,
                    nameEn: val,
                    slugEn: formData.slugEn || val.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, ''),
                  });
                }}
                placeholder="e.g. History of Karnataka"
              />
            </FormField>

            <FormField label="Kannada Name" required>
              <Input
                required
                value={formData.nameKn}
                onChange={(e) => setFormData({ ...formData, nameKn: e.target.value })}
                placeholder="e.g. ಕರ್ನಾಟಕದ ಇತಿಹಾಸ"
              />
            </FormField>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="English URL Slug" required>
              <Input
                required
                value={formData.slugEn}
                onChange={(e) => setFormData({ ...formData, slugEn: e.target.value })}
                placeholder="history-of-karnataka"
              />
            </FormField>

            <FormField label="Kannada URL Slug" required>
              <Input
                required
                value={formData.slugKn}
                onChange={(e) => setFormData({ ...formData, slugKn: e.target.value })}
                placeholder="ಕರ್ನಾಟಕದ-ಇತಿಹಾಸ"
              />
            </FormField>
          </div>

          <Checkbox
            label="Active Status"
            checked={formData.isActive}
            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
            <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" style={{ backgroundColor: '#EF2323', borderColor: '#EF2323' }}>
              Save Category
            </Button>
          </div>
        </form>
      </Modal>

      {/* Reorder Modal */}
      <TaxonomyReorderModal
        isOpen={isReorderOpen}
        onClose={() => setIsReorderOpen(false)}
        title="Reorder Categories"
        items={categories}
        onConfirm={handleReorder}
      />
    </div>
  );
};
