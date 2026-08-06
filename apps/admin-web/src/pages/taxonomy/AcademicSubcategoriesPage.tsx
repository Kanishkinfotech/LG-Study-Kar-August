import React, { useState, useEffect } from 'react';
import {
  AcademicCategory,
  AcademicTaxonomyTree,
} from '@study-karnataka/shared-types';
import { AcademicTaxonomyApi } from '../../api/academic-taxonomy.api';
import { TaxonomyMoveModal } from '../../components/taxonomy/TaxonomyMoveModal';
import { TaxonomyReorderModal } from '../../components/taxonomy/TaxonomyReorderModal';
import {
  Network,
  ChevronRight,
  ChevronDown,
  Plus,
  Search,
  Edit2,
  ArrowRightLeft,
  ArrowUpDown,
  Trash2,
  AlertCircle,
  FolderTree,
  Layers,
  BookOpen,
} from 'lucide-react';

export const AcademicSubcategoriesPage: React.FC = () => {
  const [tree, setTree] = useState<AcademicTaxonomyTree | null>(null);
  const [categoriesList, setCategoriesList] = useState<AcademicCategory[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Expanded nodes state
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});

  // Move Modal State
  const [moveModalState, setMoveModalState] = useState<{
    isOpen: boolean;
    type: 'SUBCATEGORY' | 'TOPIC' | 'KNOWLEDGE_AREA';
    item: any | null;
    targetParents: Array<{ id: string; nameEn: string; code: string }>;
  }>({
    isOpen: false,
    type: 'SUBCATEGORY',
    item: null,
    targetParents: [],
  });

  // Reorder Modal State
  const [reorderModalState, setReorderModalState] = useState<{
    isOpen: boolean;
    type: 'SUBCATEGORY' | 'TOPIC' | 'KNOWLEDGE_AREA';
    title: string;
    items: any[];
  }>({
    isOpen: false,
    type: 'SUBCATEGORY',
    title: '',
    items: [],
  });

  // Generic Create / Edit Modal State
  const [itemModalState, setItemModalState] = useState<{
    isOpen: boolean;
    type: 'SUBCATEGORY' | 'TOPIC' | 'KNOWLEDGE_AREA';
    editingItem: any | null;
    parentId: string;
  }>({
    isOpen: false,
    type: 'SUBCATEGORY',
    editingItem: null,
    parentId: '',
  });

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

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [treeData, cats] = await Promise.all([
        AcademicTaxonomyApi.getTaxonomyTree({ search, categoryId: selectedCategoryId || undefined }),
        AcademicTaxonomyApi.getCategories(),
      ]);
      setTree(treeData);
      setCategoriesList(cats);

      // Default expand top category nodes
      const initialExpanded: Record<string, boolean> = {};
      treeData.categories.forEach((c) => {
        initialExpanded[`cat_${c.id}`] = true;
      });
      setExpandedNodes((prev) => ({ ...initialExpanded, ...prev }));
    } catch (err: any) {
      setError(err.message || 'Failed to load taxonomy tree');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search, selectedCategoryId]);

  const toggleExpand = (nodeKey: string) => {
    setExpandedNodes((prev) => ({ ...prev, [nodeKey]: !prev[nodeKey] }));
  };

  // Open Move Modal
  const openMoveModal = async (type: 'SUBCATEGORY' | 'TOPIC' | 'KNOWLEDGE_AREA', item: any) => {
    let targetParents: Array<{ id: string; nameEn: string; code: string }> = [];
    if (type === 'SUBCATEGORY') {
      targetParents = categoriesList.map((c) => ({ id: c.id, nameEn: c.nameEn, code: c.code }));
    } else if (type === 'TOPIC') {
      const subs = await AcademicTaxonomyApi.getSubcategories();
      targetParents = subs.map((s) => ({ id: s.id, nameEn: s.nameEn, code: s.code }));
    } else if (type === 'KNOWLEDGE_AREA') {
      const topics = await AcademicTaxonomyApi.getTopics();
      targetParents = topics.map((t) => ({ id: t.id, nameEn: t.nameEn, code: t.code }));
    }

    setMoveModalState({
      isOpen: true,
      type,
      item,
      targetParents,
    });
  };

  const handleConfirmMove = async (targetParentId: string, reason?: string) => {
    const { type, item } = moveModalState;
    if (!item) return;

    if (type === 'SUBCATEGORY') {
      await AcademicTaxonomyApi.moveSubcategory(item.id, targetParentId, reason);
    } else if (type === 'TOPIC') {
      await AcademicTaxonomyApi.moveTopic(item.id, targetParentId, reason);
    } else if (type === 'KNOWLEDGE_AREA') {
      await AcademicTaxonomyApi.moveKnowledgeArea(item.id, targetParentId, reason);
    }
    loadData();
  };

  // Open Reorder Modal
  const openReorderModal = (type: 'SUBCATEGORY' | 'TOPIC' | 'KNOWLEDGE_AREA', title: string, items: any[]) => {
    setReorderModalState({
      isOpen: true,
      type,
      title,
      items,
    });
  };

  const handleConfirmReorder = async (reorderedItems: Array<{ id: string; displayOrder: number }>) => {
    const { type } = reorderModalState;
    if (type === 'SUBCATEGORY') {
      await AcademicTaxonomyApi.reorderSubcategories(reorderedItems);
    } else if (type === 'TOPIC') {
      await AcademicTaxonomyApi.reorderTopics(reorderedItems);
    } else if (type === 'KNOWLEDGE_AREA') {
      await AcademicTaxonomyApi.reorderKnowledgeAreas(reorderedItems);
    }
    loadData();
  };

  // Open Item Form Modal
  const openItemModal = (type: 'SUBCATEGORY' | 'TOPIC' | 'KNOWLEDGE_AREA', parentId: string, editingItem?: any) => {
    if (editingItem) {
      setFormData({
        code: editingItem.code,
        nameEn: editingItem.nameEn,
        nameKn: editingItem.nameKn,
        shortNameEn: editingItem.shortNameEn || '',
        shortNameKn: editingItem.shortNameKn || '',
        slugEn: editingItem.slugEn,
        slugKn: editingItem.slugKn,
        descriptionEn: editingItem.descriptionEn || '',
        descriptionKn: editingItem.descriptionKn || '',
        displayOrder: editingItem.displayOrder,
        isActive: editingItem.isActive,
      });
    } else {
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
        displayOrder: 1,
        isActive: true,
      });
    }

    setItemModalState({
      isOpen: true,
      type,
      editingItem: editingItem || null,
      parentId,
    });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { type, editingItem, parentId } = itemModalState;

    try {
      if (type === 'SUBCATEGORY') {
        if (editingItem) {
          await AcademicTaxonomyApi.updateSubcategory(editingItem.id, formData);
        } else {
          await AcademicTaxonomyApi.createSubcategory({ ...formData, categoryId: parentId });
        }
      } else if (type === 'TOPIC') {
        if (editingItem) {
          await AcademicTaxonomyApi.updateTopic(editingItem.id, formData);
        } else {
          await AcademicTaxonomyApi.createTopic({ ...formData, subcategoryId: parentId });
        }
      } else if (type === 'KNOWLEDGE_AREA') {
        if (editingItem) {
          await AcademicTaxonomyApi.updateKnowledgeArea(editingItem.id, formData);
        } else {
          await AcademicTaxonomyApi.createKnowledgeArea({ ...formData, topicId: parentId });
        }
      }
      setItemModalState({ isOpen: false, type: 'SUBCATEGORY', editingItem: null, parentId: '' });
      loadData();
    } catch (err: any) {
      alert(err.message || 'Operation failed');
    }
  };

  const handleDeleteItem = async (type: 'SUBCATEGORY' | 'TOPIC' | 'KNOWLEDGE_AREA', item: any) => {
    if (!window.confirm(`Delete ${type.toLowerCase()} '${item.nameEn}'?`)) return;
    try {
      if (type === 'SUBCATEGORY') await AcademicTaxonomyApi.deleteSubcategory(item.id);
      else if (type === 'TOPIC') await AcademicTaxonomyApi.deleteTopic(item.id);
      else if (type === 'KNOWLEDGE_AREA') await AcademicTaxonomyApi.deleteKnowledgeArea(item.id);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Cannot delete item');
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <Network className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Subcategories & Taxonomy Tree</h1>
          </div>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Interactive 4-level hierarchy (Category → Subcategory → Topic → Knowledge Area) with controlled re-parenting and reordering.
          </p>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-xl bg-white p-4 shadow-sm dark:bg-gray-800">
        <div className="flex flex-1 items-center space-x-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search taxonomy by keyword or code..."
              className="w-full rounded-lg border border-gray-300 pl-9 pr-4 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>

          <div className="w-64">
            <select
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
              <option value="">All Categories ({categoriesList.length})</option>
              {categoriesList.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameEn} ({c.code})
                </option>
              ))}
            </select>
          </div>
        </div>

        {tree && (
          <div className="flex items-center space-x-4 text-xs font-semibold text-gray-500 dark:text-gray-400">
            <span>Categories: <strong className="text-gray-900 dark:text-white">{tree.totalCategories}</strong></span>
            <span>Subcategories: <strong className="text-indigo-600 dark:text-indigo-400">{tree.totalSubcategories}</strong></span>
            <span>Topics: <strong className="text-purple-600 dark:text-purple-400">{tree.totalTopics}</strong></span>
            <span>Knowledge Areas: <strong className="text-green-600 dark:text-green-400">{tree.totalKnowledgeAreas}</strong></span>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center space-x-2 rounded-lg bg-red-50 p-4 text-sm text-red-800 dark:bg-red-900/30 dark:text-red-300">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tree Container */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">Loading taxonomy tree...</div>
        ) : !tree || tree.categories.length === 0 ? (
          <div className="p-12 text-center text-gray-500 dark:text-gray-400">
            <Network className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 font-semibold">No Taxonomy Tree Data Found</h3>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {tree.categories.map((cat) => {
              const catKey = `cat_${cat.id}`;
              const isCatExpanded = expandedNodes[catKey];

              return (
                <div key={cat.id} className="p-4">
                  {/* Category Tier 1 Header */}
                  <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg dark:bg-gray-750">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => toggleExpand(catKey)}
                        className="rounded p-1 text-gray-500 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-700"
                      >
                        {isCatExpanded ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
                      </button>

                      <FolderTree className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                      <div>
                        <span className="font-bold text-gray-900 dark:text-white">{cat.nameEn}</span>
                        <span className="ml-2 font-mono text-xs text-indigo-600 dark:text-indigo-400">({cat.code})</span>
                        <span className="ml-2 text-xs text-gray-500 font-sans">{cat.nameKn}</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <span className="text-xs text-gray-500">
                        {cat.subcategories?.length || 0} subcategories
                      </span>

                      <button
                        onClick={() => openReorderModal('SUBCATEGORY', `Reorder Subcategories under ${cat.nameEn}`, cat.subcategories || [])}
                        className="inline-flex items-center space-x-1 rounded bg-white px-2 py-1 text-xs border text-gray-700 hover:bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                      >
                        <ArrowUpDown className="h-3.5 w-3.5" />
                        <span>Reorder</span>
                      </button>

                      <button
                        onClick={() => openItemModal('SUBCATEGORY', cat.id)}
                        className="inline-flex items-center space-x-1 rounded bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Subcategory</span>
                      </button>
                    </div>
                  </div>

                  {/* Subcategories Level 2 */}
                  {isCatExpanded && cat.subcategories && (
                    <div className="mt-3 ml-6 space-y-3 border-l-2 border-indigo-200 pl-4 dark:border-indigo-900/50">
                      {cat.subcategories.map((sub) => {
                        const subKey = `sub_${sub.id}`;
                        const isSubExpanded = expandedNodes[subKey];

                        return (
                          <div key={sub.id} className="rounded-lg border border-gray-100 bg-white p-3 shadow-xs dark:border-gray-700 dark:bg-gray-800">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <button
                                  onClick={() => toggleExpand(subKey)}
                                  className="rounded p-1 text-gray-500 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-700"
                                >
                                  {isSubExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                </button>
                                <Layers className="h-4 w-4 text-blue-500" />
                                <span className="font-semibold text-gray-900 dark:text-white">{sub.nameEn}</span>
                                <span className="font-mono text-xs text-blue-600 dark:text-blue-400">({sub.code})</span>
                                <span className="text-xs text-gray-500">{sub.nameKn}</span>
                              </div>

                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => openMoveModal('SUBCATEGORY', sub)}
                                  className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-indigo-600 dark:hover:bg-gray-700"
                                  title="Move to another Category"
                                >
                                  <ArrowRightLeft className="h-4 w-4" />
                                </button>

                                <button
                                  onClick={() => openReorderModal('TOPIC', `Reorder Topics under ${sub.nameEn}`, sub.topics || [])}
                                  className="inline-flex items-center space-x-1 rounded bg-gray-50 px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-300"
                                >
                                  <ArrowUpDown className="h-3 w-3" />
                                  <span>Topics Order</span>
                                </button>

                                <button
                                  onClick={() => openItemModal('TOPIC', sub.id)}
                                  className="inline-flex items-center space-x-1 rounded bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white hover:bg-blue-700"
                                >
                                  <Plus className="h-3 w-3" />
                                  <span>Add Topic</span>
                                </button>

                                <button
                                  onClick={() => openItemModal('SUBCATEGORY', cat.id, sub)}
                                  className="rounded p-1 text-gray-400 hover:text-gray-700 dark:hover:text-white"
                                >
                                  <Edit2 className="h-3.5 w-3.5" />
                                </button>

                                <button
                                  onClick={() => handleDeleteItem('SUBCATEGORY', sub)}
                                  className="rounded p-1 text-red-400 hover:text-red-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Topics Level 3 */}
                            {isSubExpanded && sub.topics && (
                              <div className="mt-3 ml-6 space-y-2 border-l-2 border-blue-200 pl-4 dark:border-blue-900/50">
                                {sub.topics.map((top) => {
                                  const topKey = `top_${top.id}`;
                                  const isTopExpanded = expandedNodes[topKey];

                                  return (
                                    <div key={top.id} className="rounded-md border border-gray-100 bg-gray-50 p-2.5 dark:border-gray-700 dark:bg-gray-750">
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-2">
                                          <button
                                            onClick={() => toggleExpand(topKey)}
                                            className="rounded p-0.5 text-gray-500 hover:bg-gray-200"
                                          >
                                            {isTopExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                                          </button>
                                          <span className="font-medium text-sm text-gray-900 dark:text-white">{top.nameEn}</span>
                                          <span className="font-mono text-xs text-purple-600 dark:text-purple-400">({top.code})</span>
                                        </div>

                                        <div className="flex items-center space-x-2">
                                          <button
                                            onClick={() => openMoveModal('TOPIC', top)}
                                            className="rounded p-1 text-gray-500 hover:text-purple-600"
                                            title="Move Topic to another Subcategory"
                                          >
                                            <ArrowRightLeft className="h-3.5 w-3.5" />
                                          </button>

                                          <button
                                            onClick={() => openItemModal('KNOWLEDGE_AREA', top.id)}
                                            className="inline-flex items-center space-x-1 rounded bg-purple-600 px-2 py-0.5 text-xs font-medium text-white hover:bg-purple-700"
                                          >
                                            <Plus className="h-3 w-3" />
                                            <span>Add KA</span>
                                          </button>

                                          <button
                                            onClick={() => openItemModal('TOPIC', sub.id, top)}
                                            className="rounded p-1 text-gray-400 hover:text-gray-700"
                                          >
                                            <Edit2 className="h-3.5 w-3.5" />
                                          </button>

                                          <button
                                            onClick={() => handleDeleteItem('TOPIC', top)}
                                            className="rounded p-1 text-red-400 hover:text-red-600"
                                          >
                                            <Trash2 className="h-3.5 w-3.5" />
                                          </button>
                                        </div>
                                      </div>

                                      {/* Knowledge Areas Level 4 */}
                                      {isTopExpanded && top.knowledgeAreas && (
                                        <div className="mt-2 ml-6 space-y-1.5 border-l-2 border-purple-200 pl-3 dark:border-purple-900/50">
                                          {top.knowledgeAreas.map((ka) => (
                                            <div key={ka.id} className="flex items-center justify-between rounded bg-white p-2 text-xs border dark:bg-gray-800 dark:border-gray-700">
                                              <div className="flex items-center space-x-2">
                                                <BookOpen className="h-3.5 w-3.5 text-green-600" />
                                                <span className="font-medium text-gray-900 dark:text-white">{ka.nameEn}</span>
                                                <span className="font-mono text-gray-400">({ka.code})</span>
                                                <span className="text-gray-500">{ka.nameKn}</span>
                                              </div>

                                              <div className="flex items-center space-x-2">
                                                <span className="text-[10px] text-gray-400">
                                                  {ka.studyMaterialCount || 0} mapped
                                                </span>
                                                <button
                                                  onClick={() => openMoveModal('KNOWLEDGE_AREA', ka)}
                                                  className="text-gray-400 hover:text-green-600"
                                                  title="Move Knowledge Area"
                                                >
                                                  <ArrowRightLeft className="h-3 w-3" />
                                                </button>
                                                <button
                                                  onClick={() => openItemModal('KNOWLEDGE_AREA', top.id, ka)}
                                                  className="text-gray-400 hover:text-gray-700"
                                                >
                                                  <Edit2 className="h-3 w-3" />
                                                </button>
                                                <button
                                                  onClick={() => handleDeleteItem('KNOWLEDGE_AREA', ka)}
                                                  className="text-red-400 hover:text-red-600"
                                                >
                                                  <Trash2 className="h-3 w-3" />
                                                </button>
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Item Form Modal */}
      {itemModalState.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              {itemModalState.editingItem ? `Edit ${itemModalState.type}` : `Create New ${itemModalState.type}`}
            </h3>

            <form onSubmit={handleFormSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. MODERN_KARNATAKA"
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
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">English Name *</label>
                  <input
                    type="text"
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
                    className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">Kannada Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.nameKn}
                    onChange={(e) => setFormData({ ...formData, nameKn: e.target.value })}
                    className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">English Slug *</label>
                  <input
                    type="text"
                    required
                    value={formData.slugEn}
                    onChange={(e) => setFormData({ ...formData, slugEn: e.target.value })}
                    className="mt-1 block w-full rounded-md border border-gray-300 p-2 font-mono text-xs shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">Kannada Slug *</label>
                  <input
                    type="text"
                    required
                    value={formData.slugKn}
                    onChange={(e) => setFormData({ ...formData, slugKn: e.target.value })}
                    className="mt-1 block w-full rounded-md border border-gray-300 p-2 font-mono text-xs shadow-sm focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setItemModalState({ ...itemModalState, isOpen: false })}
                  className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Move Modal */}
      <TaxonomyMoveModal
        isOpen={moveModalState.isOpen}
        onClose={() => setMoveModalState({ ...moveModalState, isOpen: false })}
        title={`Move ${moveModalState.type}`}
        itemName={moveModalState.item?.nameEn || ''}
        itemCode={moveModalState.item?.code || ''}
        targetParents={moveModalState.targetParents}
        onConfirm={handleConfirmMove}
      />

      {/* Reorder Modal */}
      <TaxonomyReorderModal
        isOpen={reorderModalState.isOpen}
        onClose={() => setReorderModalState({ ...reorderModalState, isOpen: false })}
        title={reorderModalState.title}
        items={reorderModalState.items}
        onConfirm={handleConfirmReorder}
      />
    </div>
  );
};
