import React, { useState, useEffect } from 'react';
import { AcademicCategory } from '@study-karnataka/shared-types';
import { AcademicTaxonomyApi } from '../../api/academic-taxonomy.api';
import { TaxonomyReorderModal } from '../../components/taxonomy/TaxonomyReorderModal';
import {
  FolderTree,
  Plus,
  Search,
  CheckCircle,
  XCircle,
  AlertCircle,
  Edit2,
  Trash2,
  ArrowUpDown,
  BookOpen,
  Layers,
} from 'lucide-react';

export const AcademicCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<AcademicCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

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

  const loadCategories = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await AcademicTaxonomyApi.getCategories({ search });
      setCategories(list);
    } catch (err: any) {
      setError(err.message || 'Failed to load categories');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, [search]);

  const handleOpenForm = (cat?: AcademicCategory) => {
    if (cat) {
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
    } else {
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
    }
    setIsFormOpen(true);
  };

  const handleNameEnChange = (val: string) => {
    const autoSlug = val.toLowerCase().trim().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, '');
    const autoCode = val.toUpperCase().trim().replace(/[\s-]+/g, '_').replace(/[^A-Z0-9_]/g, '');
    setFormData((prev) => ({
      ...prev,
      nameEn: val,
      slugEn: prev.slugEn || autoSlug,
      code: prev.code || autoCode,
    }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await AcademicTaxonomyApi.updateCategory(editingCategory.id, formData);
      } else {
        await AcademicTaxonomyApi.createCategory(formData);
      }
      setIsFormOpen(false);
      loadCategories();
    } catch (err: any) {
      alert(err.message || 'Operation failed');
    }
  };

  const handleToggleActive = async (cat: AcademicCategory) => {
    try {
      await AcademicTaxonomyApi.toggleCategoryActive(cat.id, !cat.isActive);
      loadCategories();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDelete = async (cat: AcademicCategory) => {
    if (!window.confirm(`Are you sure you want to delete Category '${cat.nameEn}'?`)) return;
    try {
      await AcademicTaxonomyApi.deleteCategory(cat.id);
      loadCategories();
    } catch (err: any) {
      alert(err.message || 'Cannot delete category');
    }
  };

  const handleSaveReorder = async (reorderedItems: Array<{ id: string; displayOrder: number }>) => {
    await AcademicTaxonomyApi.reorderCategories(reorderedItems);
    loadCategories();
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <FolderTree className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Academic Categories</h1>
          </div>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Top-tier subject domain categories for Karnataka competitive examinations.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsReorderOpen(true)}
            className="inline-flex items-center space-x-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            <ArrowUpDown className="h-4 w-4" />
            <span>Reorder Categories</span>
          </button>

          <button
            onClick={() => handleOpenForm()}
            className="inline-flex items-center space-x-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Add Category</span>
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm dark:bg-gray-800">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories by code, English or Kannada name..."
            className="w-full rounded-lg border border-gray-300 pl-9 pr-4 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
        </div>
        <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
          Total Categories: <span className="text-gray-900 font-bold dark:text-white">{categories.length}</span>
        </div>
      </div>

      {error && (
        <div className="flex items-center space-x-2 rounded-lg bg-red-50 p-4 text-sm text-red-800 dark:bg-red-900/30 dark:text-red-300">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Categories Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">Loading categories...</div>
        ) : categories.length === 0 ? (
          <div className="p-12 text-center">
            <FolderTree className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-base font-semibold text-gray-900 dark:text-white">No Categories Found</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Get started by creating your first academic category.</p>
            <button
              onClick={() => handleOpenForm()}
              className="mt-4 inline-flex items-center space-x-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              <span>Add Category</span>
            </button>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Order & Code</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Bilingual Name & Slugs</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Children & Mappings</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Readiness</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                        {cat.displayOrder}
                      </span>
                      <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">{cat.code}</span>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="font-semibold text-gray-900 dark:text-white">{cat.nameEn}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 font-sans">{cat.nameKn}</div>
                    <div className="mt-1 flex items-center space-x-2 text-xs font-mono text-gray-400">
                      <span>en: {cat.slugEn}</span>
                      <span>•</span>
                      <span>kn: {cat.slugKn}</span>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="flex items-center space-x-3 text-xs">
                      <span className="inline-flex items-center space-x-1 rounded-md bg-blue-50 px-2 py-1 font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                        <Layers className="h-3.5 w-3.5" />
                        <span>{cat.subcategoryCount || 0} subcategories</span>
                      </span>
                      <span className="inline-flex items-center space-x-1 rounded-md bg-purple-50 px-2 py-1 font-medium text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>{cat.studyMaterialCount || 0} materials</span>
                      </span>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-6 py-4">
                    {cat.bilingualReadiness === 'BOTH_COMPLETE' ? (
                      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900/40 dark:text-green-300">
                        <CheckCircle className="mr-1 h-3 w-3" /> Both Complete
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300">
                        <AlertCircle className="mr-1 h-3 w-3" /> {cat.bilingualReadiness}
                      </span>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-6 py-4">
                    <button
                      onClick={() => handleToggleActive(cat)}
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        cat.isActive
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {cat.isActive ? <CheckCircle className="mr-1 h-3 w-3" /> : <XCircle className="mr-1 h-3 w-3" />}
                      {cat.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => handleOpenForm(cat)}
                        className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
                        title="Edit Category"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(cat)}
                        className="rounded p-1 text-red-500 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-900/30"
                        title="Delete Category"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Form Drawer / Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              {editingCategory ? 'Edit Category' : 'Create New Category'}
            </h3>

            <form onSubmit={handleFormSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                    Category Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. KARNATAKA_HISTORY"
                    className="mt-1 block w-full rounded-md border border-gray-300 p-2 font-mono text-xs shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">Display Order</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.displayOrder}
                    onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) })}
                    className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-xs shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                    English Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nameEn}
                    onChange={(e) => handleNameEnChange(e.target.value)}
                    placeholder="e.g. Karnataka History"
                    className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                    Kannada Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nameKn}
                    onChange={(e) => setFormData({ ...formData, nameKn: e.target.value })}
                    placeholder="e.g. ಕರ್ನಾಟಕ ಇತಿಹಾಸ"
                    className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                    English Slug <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.slugEn}
                    onChange={(e) => setFormData({ ...formData, slugEn: e.target.value })}
                    placeholder="karnataka-history"
                    className="mt-1 block w-full rounded-md border border-gray-300 p-2 font-mono text-xs shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                    Kannada Slug <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.slugKn}
                    onChange={(e) => setFormData({ ...formData, slugKn: e.target.value })}
                    placeholder="ಕರ್ನಾಟಕ-ಇತಿಹಾಸ"
                    className="mt-1 block w-full rounded-md border border-gray-300 p-2 font-mono text-xs shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  {editingCategory ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reorder Modal */}
      <TaxonomyReorderModal
        isOpen={isReorderOpen}
        onClose={() => setIsReorderOpen(false)}
        title="Reorder Categories"
        items={categories}
        onConfirm={handleSaveReorder}
      />
    </div>
  );
};
