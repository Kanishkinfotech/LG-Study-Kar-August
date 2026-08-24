import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { testApi } from '../../api/mcq-library.api';
import './TestListPage.css';

export const TestListPage: React.FC = () => {
  const navigate = useNavigate();
  const [tests, setTests] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filter states
  const [search, setSearch] = useState<string>('');
  const [selectionMode, setSelectionMode] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);

  const fetchTests = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await testApi.getTests({
        search,
        selectionMode: selectionMode || undefined,
        status: status || undefined,
        page,
        pageSize: 15,
      });

      setTests(res.data || []);
      if (res.meta) {
        setTotalPages((res.meta as any).totalPages || 1);
        setTotalCount((res.meta as any).total || 0);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch tests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTests();
  }, [search, selectionMode, status, page]);

  return (
    <div className="test-list-page" data-testid="test-list-page">
      <div className="test-list-header">
        <div>
          <h1>Mock Tests & Assessment Library</h1>
          <p>Create, auto-generate, review, and publish bilingual mock tests using approved canonical MCQs.</p>
        </div>
        <div className="test-list-actions">
          <button
            className="btn-primary"
            onClick={() => navigate('/mcq-library/tests/new')}
            data-testid="create-test-btn"
          >
            + Create New Test
          </button>
        </div>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', background: '#FEE2E2', color: '#DC2626', borderRadius: '8px', marginBottom: '16px' }}>
          {error}
        </div>
      )}

      <div className="test-filters-bar">
        <input
          type="text"
          className="filter-input"
          placeholder="Search by Test Code or Title (EN / KN)..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          data-testid="test-search-input"
        />

        <select
          className="filter-select"
          value={selectionMode}
          onChange={(e) => {
            setSelectionMode(e.target.value);
            setPage(1);
          }}
          data-testid="mode-filter-select"
        >
          <option value="">All Selection Modes</option>
          <option value="MANUAL">Manual</option>
          <option value="AUTOMATIC">Automatic</option>
        </select>

        <select
          className="filter-select"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          data-testid="status-filter-select"
        >
          <option value="">All Workflow Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="REVIEW_PENDING">Review Pending</option>
          <option value="CHANGES_REQUESTED">Changes Requested</option>
          <option value="APPROVED">Approved</option>
          <option value="PUBLISHED">Published</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      <div className="test-table-container">
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>Loading mock tests...</div>
        ) : tests.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>
            No mock tests found matching criteria. Click <strong>+ Create New Test</strong> to start authoring.
          </div>
        ) : (
          <table className="test-table" data-testid="test-list-table">
            <thead>
              <tr>
                <th>Test Code</th>
                <th>Title</th>
                <th>Exam Context</th>
                <th>Questions</th>
                <th>Duration</th>
                <th>Marks</th>
                <th>Selection Mode</th>
                <th>Workflow Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tests.map((test) => (
                <tr key={test.id} data-testid={`test-row-${test.id}`}>
                  <td>
                    <span className="test-code-badge">{test.code}</span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: '#111827' }}>{test.titleEn}</div>
                    <div style={{ fontSize: '13px', color: '#64748B' }}>{test.titleKn}</div>
                  </td>
                  <td>
                    <div style={{ fontSize: '13px', color: '#334155' }}>
                      {test.examCycle?.titleEn || 'General Academic'}
                    </div>
                    {test.examStage && (
                      <div style={{ fontSize: '12px', color: '#64748B' }}>
                        {test.examStage.nameEn} {test.examPaper ? `› ${test.examPaper.nameEn}` : ''}
                      </div>
                    )}
                  </td>
                  <td>
                    <strong>{test.selectedCount || 0}</strong> / {test.totalQuestions}
                  </td>
                  <td>{test.durationMinutes} min</td>
                  <td>{test.totalMarks}</td>
                  <td>
                    <span className={`mode-tag ${test.selectionMode}`}>{test.selectionMode}</span>
                  </td>
                  <td>
                    <span className={`status-badge ${test.status}`}>{test.status.replace('_', ' ')}</span>
                  </td>
                  <td>
                    <button
                      className="btn-secondary"
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                      onClick={() => navigate(`/mcq-library/tests/${test.id}/edit`)}
                      data-testid={`edit-test-${test.id}`}
                    >
                      View / Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="pagination-container">
          <div className="pagination-info">
            Showing {tests.length} of {totalCount} tests (Page {page} of {totalPages})
          </div>
          <div className="pagination-buttons">
            <button
              className="btn-secondary"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <button
              className="btn-secondary"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default TestListPage;
