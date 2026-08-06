import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  StudyMaterialListItem,
  StudyMaterialContentType,
  StudyMaterialFoundationReadiness,
  AcademicCategory,
  AcademicSubcategory,
} from '@study-karnataka/shared-types';
import { StudyMaterialApi } from '../../api/study-materials.api';
import { AcademicTaxonomyApi } from '../../api/academic-taxonomy.api';
import {
  BookOpen,
  Plus,
  Search,
  Eye,
  Edit2,
  Archive,
  RotateCcw,
  Trash2,
  CheckCircle,
  AlertCircle,
  Globe,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export const AllContentPage: React.FC = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<StudyMaterialListItem[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [contentType, setContentType] = useState<StudyMaterialContentType | ''>('');
  const [foundationReadiness, setFoundationReadiness] = useState<StudyMaterialFoundationReadiness | ''>('');
  const [categoryId, setCategoryId] = useState('');
  const [subcategoryId, setSubcategoryId] = useState('');
  const [includeArchived, setIncludeArchived] = useState(false);

  // Taxonomy Filter Dropdowns Data
  const [categories, setCategories] = useState<AcademicCategory[]>([]);
  const [subcategories, setSubcategories] = useState<AcademicSubcategory[]>([]);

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

  const loadData = async (page: number = 1) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await StudyMaterialApi.getStudyMaterials({
        search,
        contentType: contentType || undefined,
        foundationReadiness: foundationReadiness || undefined,
        categoryId: categoryId || undefined,
        subcategoryId: subcategoryId || undefined,
        includeArchived,
        page,
        pageSize: 20,
      });
      setItems(res.items);
      setPagination(res.meta);
    } catch (err: any) {
      setError(err.message || 'Failed to load study materials');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData(1);
  }, [search, contentType, foundationReadiness, categoryId, subcategoryId, includeArchived]);

  const handleArchiveToggle = async (item: StudyMaterialListItem) => {
    try {
      if (item.recordStatus === 'ACTIVE') {
        await StudyMaterialApi.archiveStudyMaterial(item.id);
      } else {
        await StudyMaterialApi.restoreStudyMaterial(item.id);
      }
      loadData(pagination.page);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteDraft = async (item: StudyMaterialListItem) => {
    if (!window.confirm(`Delete draft study material '${item.code}'?`)) return;
    try {
      await StudyMaterialApi.deleteDraftStudyMaterial(item.id);
      loadData(pagination.page);
    } catch (err: any) {
      alert(err.message || 'Cannot delete study material');
    }
  };

  const getReadinessBadge = (readiness: StudyMaterialFoundationReadiness) => {
    switch (readiness) {
      case 'BOTH_LANGUAGES_READY':
        return (
          <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800 dark:bg-green-900/40 dark:text-green-300">
            <CheckCircle className="mr-1 h-3 w-3" /> Both Languages Ready
          </span>
        );
      case 'ENGLISH_READY':
        return (
          <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
            <Globe className="mr-1 h-3 w-3" /> English Ready
          </span>
        );
      case 'KANNADA_READY':
        return (
          <span className="inline-flex items-center rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-semibold text-purple-800 dark:bg-purple-900/40 dark:text-purple-300">
            <Globe className="mr-1 h-3 w-3" /> Kannada Ready
          </span>
        );
      case 'INCOMPLETE':
        return (
          <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-semibold text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300">
            <AlertCircle className="mr-1 h-3 w-3" /> Incomplete
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-700 dark:bg-gray-700 dark:text-gray-300">
            Not Started
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <BookOpen className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">All Content</h1>
          </div>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Canonical study material repository with bilingual draft management and taxonomy mapping.
          </p>
        </div>

        <button
          onClick={() => navigate('/study-materials/new')}
          className="inline-flex items-center space-x-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Add Content</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="rounded-xl bg-white p-4 shadow-sm dark:bg-gray-800 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code or title..."
              className="w-full rounded-lg border border-gray-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>

          <div>
            <select
              value={contentType}
              onChange={(e) => setContentType(e.target.value as any)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
              <option value="">All Content Types</option>
              <option value="ARTICLE">Article</option>
              <option value="STUDY_NOTE">Study Note</option>
              <option value="LESSON">Lesson</option>
              <option value="CHAPTER">Chapter</option>
              <option value="GUIDE">Guide</option>
              <option value="REFERENCE">Reference</option>
            </select>
          </div>

          <div>
            <select
              value={foundationReadiness}
              onChange={(e) => setFoundationReadiness(e.target.value as any)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
              <option value="">All Readiness Statuses</option>
              <option value="BOTH_LANGUAGES_READY">Both Languages Ready</option>
              <option value="ENGLISH_READY">English Ready</option>
              <option value="KANNADA_READY">Kannada Ready</option>
              <option value="INCOMPLETE">Incomplete</option>
              <option value="NOT_STARTED">Not Started</option>
            </select>
          </div>

          <div>
            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setSubcategoryId('');
              }}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameEn} ({c.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={subcategoryId}
              disabled={!categoryId}
              onChange={(e) => setSubcategoryId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
              <option value="">All Subcategories</option>
              {subcategories.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nameEn} ({s.code})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between border-t pt-3 dark:border-gray-700 text-xs">
          <label className="flex items-center space-x-2 text-gray-700 dark:text-gray-300">
            <input
              type="checkbox"
              checked={includeArchived}
              onChange={(e) => setIncludeArchived(e.target.checked)}
              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Include Archived Materials</span>
          </label>

          <div className="text-gray-500 dark:text-gray-400">
            Showing <strong className="text-gray-900 dark:text-white">{items.length}</strong> of{' '}
            <strong className="text-gray-900 dark:text-white">{pagination.total}</strong> items
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center space-x-2 rounded-lg bg-red-50 p-4 text-sm text-red-800 dark:bg-red-900/30 dark:text-red-300">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Content Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">Loading study materials...</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-base font-semibold text-gray-900 dark:text-white">No Study Materials Found</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Try clearing filters or create a new content record.</p>
            <button
              onClick={() => navigate('/study-materials/new')}
              className="mt-4 inline-flex items-center space-x-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              <span>Add Content</span>
            </button>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Code & Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Bilingual Titles</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Primary Taxonomy Path</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Foundation Readiness</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">{item.code}</div>
                    <span className="mt-1 inline-block rounded bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                      {item.contentType}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {item.titleEn || <span className="italic text-gray-400">No English Title</span>}
                    </div>
                    <div className="text-xs text-gray-500 font-sans">
                      {item.titleKn || <span className="italic text-gray-400">No Kannada Title</span>}
                    </div>
                  </td>

                  <td className="px-6 py-4 text-xs font-medium text-gray-600 dark:text-gray-300">
                    {item.primaryTaxonomyPath}
                  </td>

                  <td className="whitespace-nowrap px-6 py-4">
                    {getReadinessBadge(item.foundationReadiness)}
                  </td>

                  <td className="whitespace-nowrap px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        item.recordStatus === 'ACTIVE'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'
                          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300'
                      }`}
                    >
                      {item.recordStatus}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => navigate(`/study-materials/${item.id}`)}
                        className="rounded p-1 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => navigate(`/study-materials/${item.id}/edit`)}
                        className="rounded p-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                        title="Edit Content"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleArchiveToggle(item)}
                        className="rounded p-1 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/30"
                        title={item.recordStatus === 'ACTIVE' ? 'Archive Content' : 'Restore Content'}
                      >
                        {item.recordStatus === 'ACTIVE' ? <Archive className="h-4 w-4" /> : <RotateCcw className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={() => handleDeleteDraft(item)}
                        className="rounded p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30"
                        title="Delete Draft"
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

        {/* Pagination Bar */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t px-6 py-3 dark:border-gray-700">
            <div className="text-xs text-gray-500">
              Page {pagination.page} of {pagination.totalPages}
            </div>

            <div className="flex items-center space-x-2">
              <button
                disabled={pagination.page <= 1}
                onClick={() => loadData(pagination.page - 1)}
                className="rounded border border-gray-300 p-1 text-gray-600 hover:bg-gray-50 disabled:opacity-30 dark:border-gray-600 dark:text-gray-300"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => loadData(pagination.page + 1)}
                className="rounded border border-gray-300 p-1 text-gray-600 hover:bg-gray-50 disabled:opacity-30 dark:border-gray-600 dark:text-gray-300"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
