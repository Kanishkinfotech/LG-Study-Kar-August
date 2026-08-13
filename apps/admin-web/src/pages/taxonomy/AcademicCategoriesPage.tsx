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
  Select,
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
  FolderPlus,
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

  // Category Modal State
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

  // Subcategory Modal State
  const [isSubFormOpen, setIsSubFormOpen] = useState(false);
  const [subFormData, setSubFormData] = useState({
    categoryId: '',
    code: '',
    nameEn: '',
    nameKn: '',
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

  const openCreateCategoryModal = () => {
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

  const openCreateSubcategoryModal = (parentCat?: AcademicCategory) => {
    const selectedParentId = parentCat?.id || (categories[0]?.id || '');
    setSubFormData({
      categoryId: selectedParentId,
      code: '',
      nameEn: '',
      nameKn: '',
      isActive: true,
    });
    setIsSubFormOpen(true);
  };

  const openEditModal = (cat: AcademicCategory) => {
    setEditingCategory(cat);
    setFormData({
      code: cat.code,
      nameEn: cat.nameEn,
      nameKn: cat.nameKn,
      shortNameEn: cat.shortNameEn || '',
      shortNameKn: cat.shortNameKn || '',
      slugEn: cat.slugEn || '',
      slugKn: cat.slugKn || '',
      descriptionEn: cat.descriptionEn || '',
      descriptionKn: cat.descriptionKn || '',
      displayOrder: cat.displayOrder,
      isActive: cat.isActive,
    });
    setIsFormOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await AcademicTaxonomyApi.updateCategory(editingCategory.id, formData);
      } else {
        await AcademicTaxonomyApi.createCategory(formData);
      }
      setIsFormOpen(false);
      await loadCategories();
    } catch (err: any) {
      alert(err.message || 'Failed to save category');
    }
  };

  const handleSaveSubcategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subFormData.categoryId) {
      alert('Please select a parent Category');
      return;
    }
    try {
      const generatedCode = subFormData.code.trim()
        ? subFormData.code.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_')
        : subFormData.nameEn.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_');

      await AcademicTaxonomyApi.createSubcategory({
        categoryId: subFormData.categoryId,
        code: generatedCode,
        nameEn: subFormData.nameEn.trim(),
        nameKn: subFormData.nameKn.trim(),
        isActive: subFormData.isActive,
      });

      setIsSubFormOpen(false);
      await loadCategories();
      alert(`Successfully added subcategory '${subFormData.nameEn}'!`);
    } catch (err: any) {
      alert(err.message || 'Failed to create subcategory');
    }
  };

  const handleToggleActive = async (cat: AcademicCategory) => {
    try {
      await AcademicTaxonomyApi.toggleCategoryActive(cat.id, !cat.isActive);
      await loadCategories();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteCategory = async (cat: AcademicCategory) => {
    if (!window.confirm(`Are you sure you want to delete category "${cat.nameEn}"?`)) {
      return;
    }
    try {
      await AcademicTaxonomyApi.deleteCategory(cat.id);
      await loadCategories();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#F7F8FC', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
      {/* Page Header */}
      <PageHeader
        title="Categories & Subcategories"
        subtitle="Manage top-level academic categories and nested subcategories for Karnataka competitive exams."
        actions={
          canManage && (
            <div style={{ display: 'flex', gap: '10px' }}>
              <Button
                variant="outline"
                leftIcon={<ArrowUpDown size={15} />}
                onClick={() => setIsReorderOpen(true)}
              >
                Reorder
              </Button>

              <Button
                variant="outline"
                leftIcon={<FolderPlus size={15} color="#059669" />}
                onClick={() => openCreateSubcategoryModal()}
              >
                + Add Subcategory
              </Button>

              <Button
                variant="primary"
                style={{ backgroundColor: '#EF2323', borderColor: '#EF2323' }}
                leftIcon={<Plus size={15} />}
                onClick={openCreateCategoryModal}
              >
                + Add Category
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
          <p style={{ marginTop: '16px', color: '#64748B', fontSize: '14px' }}>Loading academic categories & subcategories...</p>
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
          description={search ? "No categories match your search filters." : "No academic categories created yet."}
          actionLabel={canManage ? "+ Add Category" : undefined}
          onAction={openCreateCategoryModal}
        />
      )}

      {/* 5. SUCCESSFUL DATA TABLE */}
      {!isLoading && !isForbidden && !error && categories.length > 0 && (
        <Card style={{ padding: 0, overflow: 'hidden', borderRadius: '16px', border: '1px solid #E6EAF0' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E6EAF0' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Order</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Code</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Name (English)</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>Name (Kannada)</th>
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
                    <td style={{ padding: '14px 16px', color: '#334155', fontFamily: "'Noto Sans Kannada', sans-serif" }}>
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
                      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '6px' }}>
                        {canManage && (
                          <>
                            <button
                              type="button"
                              onClick={() => openCreateSubcategoryModal(cat)}
                              style={{ padding: '3px 8px', fontSize: '11px', fontWeight: 600, color: '#059669', backgroundColor: '#ECFDF5', border: '1px solid rgba(5,150,105,0.2)', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}
                              title="Add subcategory under this category"
                            >
                              <Plus size={11} />
                              <span>+ Subcategory</span>
                            </button>

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditModal(cat)}
                              title="Edit Category"
                            >
                              <Edit2 size={15} color="#2563EB" />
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
                              <Trash2 size={15} color="#EF2323" />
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

      {/* Category Creation / Edit Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingCategory ? 'Edit Academic Category' : 'Create Academic Category'}
      >
        <form onSubmit={handleSaveCategory} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <FormField label="Category Code" required helperText="Upper-snake-case format (e.g. HISTORY)">
            <Input
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              placeholder="HISTORY"
              disabled={!!editingCategory}
              required
            />
          </FormField>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="Name (English) *" required>
              <Input
                value={formData.nameEn}
                onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                placeholder="History"
                required
              />
            </FormField>

            <FormField label="Name (Kannada) *" required>
              <Input
                value={formData.nameKn}
                onChange={(e) => setFormData({ ...formData, nameKn: e.target.value })}
                placeholder="ಇತಿಹಾಸ"
                style={{ fontFamily: "'Noto Sans Kannada', sans-serif" }}
                required
              />
            </FormField>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="Short Name (English)">
              <Input
                value={formData.shortNameEn}
                onChange={(e) => setFormData({ ...formData, shortNameEn: e.target.value })}
                placeholder="Hist."
              />
            </FormField>

            <FormField label="Short Name (Kannada)">
              <Input
                value={formData.shortNameKn}
                onChange={(e) => setFormData({ ...formData, shortNameKn: e.target.value })}
                placeholder="ಇತಿ."
                style={{ fontFamily: "'Noto Sans Kannada', sans-serif" }}
              />
            </FormField>
          </div>

          <FormField label="Description (English)">
            <Input
              value={formData.descriptionEn}
              onChange={(e) => setFormData({ ...formData, descriptionEn: e.target.value })}
              placeholder="General and Karnataka History topics"
            />
          </FormField>

          <FormField label="Description (Kannada)">
            <Input
              value={formData.descriptionKn}
              onChange={(e) => setFormData({ ...formData, descriptionKn: e.target.value })}
              placeholder="ಸಾಮಾನ್ಯ ಮತ್ತು ಕರ್ನಾಟಕ ಇತಿಹಾಸ ವಿಷಯಗಳು"
              style={{ fontFamily: "'Noto Sans Kannada', sans-serif" }}
            />
          </FormField>

          <Checkbox
            checked={formData.isActive}
            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
            label="Active Status (Visible across administrative workflows)"
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
            <Button variant="ghost" type="button" onClick={() => setIsFormOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" style={{ backgroundColor: '#EF2323', borderColor: '#EF2323' }}>
              Save Category
            </Button>
          </div>
        </form>
      </Modal>

      {/* Subcategory Creation Modal */}
      <Modal
        isOpen={isSubFormOpen}
        onClose={() => setIsSubFormOpen(false)}
        title="Add New Subcategory"
      >
        <form onSubmit={handleSaveSubcategory} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <FormField label="Parent Category *" required>
            <Select
              value={subFormData.categoryId}
              onChange={(e) => setSubFormData({ ...subFormData, categoryId: e.target.value })}
              options={[
                { value: '', label: '-- Select Parent Category --' },
                ...categories.map((c) => ({ value: c.id, label: `${c.nameEn} (${c.nameKn})` })),
              ]}
              required
            />
          </FormField>

          <FormField label="Subcategory Code" helperText="Upper-snake-case format (e.g. ANCIENT_HISTORY)">
            <Input
              value={subFormData.code}
              onChange={(e) => setSubFormData({ ...subFormData, code: e.target.value.toUpperCase() })}
              placeholder="e.g. ANCIENT_HISTORY"
            />
          </FormField>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="Title (English) *" required>
              <Input
                value={subFormData.nameEn}
                onChange={(e) => setSubFormData({ ...subFormData, nameEn: e.target.value })}
                placeholder="e.g. Ancient Indian History"
                required
              />
            </FormField>

            <FormField label="Title (Kannada) *" required>
              <Input
                value={subFormData.nameKn}
                onChange={(e) => setSubFormData({ ...subFormData, nameKn: e.target.value })}
                placeholder="ಉದಾ. ಪ್ರಾಚೀನ ಭಾರತೀಯ ಇತಿಹಾಸ"
                style={{ fontFamily: "'Noto Sans Kannada', sans-serif" }}
                required
              />
            </FormField>
          </div>

          <Checkbox
            checked={subFormData.isActive}
            onChange={(e) => setSubFormData({ ...subFormData, isActive: e.target.checked })}
            label="Active Status"
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
            <Button variant="ghost" type="button" onClick={() => setIsSubFormOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" style={{ backgroundColor: '#059669', borderColor: '#059669' }}>
              Create Subcategory
            </Button>
          </div>
        </form>
      </Modal>

      {/* Category Reorder Modal */}
      <TaxonomyReorderModal
        isOpen={isReorderOpen}
        onClose={() => setIsReorderOpen(false)}
        title="Reorder Academic Categories"
        items={categories}
        onConfirm={async (reorderedItems) => {
          await AcademicTaxonomyApi.reorderCategories(reorderedItems);
          await loadCategories();
        }}
      />
    </div>
  );
};

export default AcademicCategoriesPage;
