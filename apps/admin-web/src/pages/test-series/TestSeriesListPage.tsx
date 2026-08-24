import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TestSeriesResponse, TestSeriesWorkflowStatus, TestSeriesReleaseMode, SeriesQuestionReusePolicy, TestAccessClassification } from '@study-karnataka/shared-types';
import { TestSeriesApi } from '../../api/test-series.api';

export const TestSeriesListPage: React.FC = () => {
  const navigate = useNavigate();
  const [seriesList, setSeriesList] = useState<TestSeriesResponse[]>([]);
  const [examCycles, setExamCycles] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [examCycleId, setExamCycleId] = useState('');
  const [status, setStatus] = useState<string>('');
  const [accessClassification, setAccessClassification] = useState<string>('');
  const [releaseMode, setReleaseMode] = useState<string>('');
  const [questionReusePolicy, setQuestionReusePolicy] = useState<string>('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    loadExamCycles();
  }, []);

  useEffect(() => {
    loadTestSeries();
  }, [search, examCycleId, status, accessClassification, releaseMode, questionReusePolicy, page]);

  const loadExamCycles = async () => {
    try {
      const data = await TestSeriesApi.getExamCycles();
      setExamCycles(data);
    } catch (err: any) {
      console.error('Failed to load exam cycles', err);
    }
  };

  const loadTestSeries = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await TestSeriesApi.getTestSeriesList({
        search: search || undefined,
        examCycleId: examCycleId || undefined,
        status: (status as TestSeriesWorkflowStatus) || undefined,
        accessClassification: (accessClassification as TestAccessClassification) || undefined,
        releaseMode: (releaseMode as TestSeriesReleaseMode) || undefined,
        questionReusePolicy: (questionReusePolicy as SeriesQuestionReusePolicy) || undefined,
        page,
        pageSize: 10,
      });
      setSeriesList(result.items);
      setTotalPages(result.meta.totalPages || 1);
      setTotalCount(result.meta.total || 0);
    } catch (err: any) {
      setError(err.message || 'Failed to load test series');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (st: TestSeriesWorkflowStatus) => {
    switch (st) {
      case 'DRAFT':
        return 'bg-slate-100 text-slate-700 border-slate-300';
      case 'REVIEW_PENDING':
        return 'bg-amber-50 text-amber-800 border-amber-300';
      case 'CHANGES_REQUESTED':
        return 'bg-rose-50 text-rose-800 border-rose-300';
      case 'APPROVED':
        return 'bg-sky-50 text-sky-800 border-sky-300';
      case 'PUBLISHED':
        return 'bg-emerald-50 text-emerald-800 border-emerald-300';
      case 'ARCHIVED':
        return 'bg-gray-100 text-gray-600 border-gray-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  const draftCount = seriesList.filter((s) => s.status === 'DRAFT').length;
  const publishedCount = seriesList.filter((s) => s.status === 'PUBLISHED').length;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DCE6EE] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-[#111827]">Test Series Management</h1>
          <p className="text-sm text-[#64748B]">Organize bilingual Tests into structured exam preparation series.</p>
        </div>
        <button
          onClick={() => navigate('/mcq-library/test-series/new')}
          className="inline-flex items-center justify-center px-4 py-2 bg-[#084B7A] text-white font-medium text-sm rounded-md hover:bg-[#004475] shadow-sm transition-colors"
        >

          + Create Test Series
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-[#DCE6EE] rounded-lg shadow-sm">
          <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">Total Series</span>
          <div className="text-2xl font-bold text-[#111827] mt-1">{totalCount}</div>
        </div>
        <div className="p-4 bg-white border border-[#DCE6EE] rounded-lg shadow-sm">
          <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">Draft</span>
          <div className="text-2xl font-bold text-[#084B7A] mt-1">{draftCount}</div>
        </div>
        <div className="p-4 bg-white border border-[#DCE6EE] rounded-lg shadow-sm">
          <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">Published</span>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{publishedCount}</div>
        </div>
        <div className="p-4 bg-white border border-[#DCE6EE] rounded-lg shadow-sm">
          <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">Tests Assigned</span>
          <div className="text-2xl font-bold text-[#111827] mt-1">
            {seriesList.reduce((acc, curr) => acc + curr.totalTests, 0)}
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="p-4 bg-white border border-[#DCE6EE] rounded-lg shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <input
            type="text"
            placeholder="Search Series Code or Name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-2 border border-[#DCE6EE] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#084B7A]"
          />
          <select
            value={examCycleId}
            onChange={(e) => setExamCycleId(e.target.value)}
            className="px-3 py-2 border border-[#DCE6EE] rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#084B7A]"
          >
            <option value="">All Exam Cycles</option>
            {examCycles.map((cycle) => (
              <option key={cycle.id} value={cycle.id}>
                {cycle.titleEn} ({cycle.cycleCode})
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 border border-[#DCE6EE] rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#084B7A]"
          >
            <option value="">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="REVIEW_PENDING">Review Pending</option>
            <option value="CHANGES_REQUESTED">Changes Requested</option>
            <option value="APPROVED">Approved</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
          <select
            value={accessClassification}
            onChange={(e) => setAccessClassification(e.target.value)}
            className="px-3 py-2 border border-[#DCE6EE] rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#084B7A]"
          >
            <option value="">All Access Types</option>
            <option value="FREE">Free</option>
            <option value="PAID">Paid</option>
            <option value="FREEMIUM">Freemium</option>
          </select>
          <select
            value={releaseMode}
            onChange={(e) => setReleaseMode(e.target.value)}
            className="px-3 py-2 border border-[#DCE6EE] rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#084B7A]"
          >
            <option value="">All Release Modes</option>
            <option value="ALL_AVAILABLE">All Available</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="SEQUENTIAL">Sequential</option>
          </select>
          <select
            value={questionReusePolicy}
            onChange={(e) => setQuestionReusePolicy(e.target.value)}
            className="px-3 py-2 border border-[#DCE6EE] rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#084B7A]"
          >
            <option value="">All Question Policies</option>
            <option value="NO_REPEAT">No Repeat</option>
            <option value="ALLOW_REPEATS">Allow Repeats</option>
          </select>
        </div>
      </div>

      {/* Series Table */}
      {isLoading ? (
        <div className="p-8 text-center text-[#64748B]">Loading Test Series...</div>
      ) : error ? (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-md">{error}</div>
      ) : seriesList.length === 0 ? (
        <div className="p-12 text-center bg-white border border-[#DCE6EE] rounded-lg">
          <p className="text-lg font-semibold text-[#111827]">No Test Series Found</p>
          <p className="text-sm text-[#64748B] mt-1">Get started by creating a new bilingual Test Series container.</p>
          <button
            onClick={() => navigate('/mcq-library/test-series/new')}
            className="mt-4 px-4 py-2 bg-[#084B7A] text-white text-sm font-medium rounded-md hover:bg-[#004475]"
          >
            + Create Test Series
          </button>
        </div>
      ) : (
        <div className="bg-white border border-[#DCE6EE] rounded-lg shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F9FC] text-xs font-semibold text-[#64748B] uppercase tracking-wider border-b border-[#DCE6EE]">
                <th className="p-4">Series Code</th>
                <th className="p-4">Series Name</th>
                <th className="p-4">Exam Cycle</th>
                <th className="p-4">Tests</th>
                <th className="p-4">Release</th>
                <th className="p-4">Reuse Policy</th>
                <th className="p-4">Access</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE6EE] text-sm text-[#334155]">
              {seriesList.map((s) => (
                <tr key={s.id} className="hover:bg-[#F4F8FB] transition-colors">
                  <td className="p-4 font-mono text-xs font-bold text-[#084B7A]">{s.code}</td>
                  <td className="p-4 font-medium text-[#111827]">
                    <div>{s.titleEn}</div>
                    <div className="text-xs text-[#64748B]">{s.titleKn}</div>
                  </td>
                  <td className="p-4 text-xs text-[#334155]">{s.examCycle?.titleEn || s.examCycleId}</td>
                  <td className="p-4 text-xs font-semibold">{s.totalTests} Tests</td>
                  <td className="p-4 text-xs">{s.releaseMode}</td>
                  <td className="p-4 text-xs font-mono">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold border ${
                        s.questionReusePolicy === 'NO_REPEAT'
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {s.questionReusePolicy}
                    </span>
                  </td>
                  <td className="p-4 text-xs">
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 rounded text-[11px] font-semibold">
                      {s.accessClassification}
                    </span>
                  </td>
                  <td className="p-4 text-xs">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(s.status)}`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => navigate(`/mcq-library/test-series/${s.id}`)}
                      className="px-3 py-1 bg-white border border-[#DCE6EE] text-[#084B7A] text-xs font-medium rounded hover:bg-[#EAF3F9]"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="p-4 border-t border-[#DCE6EE] flex items-center justify-between text-xs text-[#64748B]">
            <span>
              Page {page} of {totalPages} ({totalCount} items)
            </span>
            <div className="space-x-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1 bg-white border border-[#DCE6EE] rounded disabled:opacity-50 hover:bg-[#F4F8FB]"
              >
                Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 bg-white border border-[#DCE6EE] rounded disabled:opacity-50 hover:bg-[#F4F8FB]"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
