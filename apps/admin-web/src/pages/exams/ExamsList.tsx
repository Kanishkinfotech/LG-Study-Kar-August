import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Filter, Eye, Edit3, Send, CheckCircle, Globe, Archive, Lock, ListTree } from 'lucide-react';
import { Button, Input, Select, Badge, Card, EmptyState } from '@study-karnataka/ui';
import { ExamCycle, ExamAuthority, ExamProgramme, PermissionKey } from '@study-karnataka/shared-types';
import { fetchExams, fetchAuthorities, fetchProgrammes, triggerWorkflowAction } from '../../services/examApi';

export const ExamsList: React.FC = () => {
  const [exams, setExams] = useState<ExamCycle[]>([]);
  const [authorities, setAuthorities] = useState<ExamAuthority[]>([]);
  const [programmes, setProgrammes] = useState<ExamProgramme[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedAuthority, setSelectedAuthority] = useState('');
  const [selectedProgramme, setSelectedProgramme] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedVisibility, setSelectedVisibility] = useState('');

  const navigate = useNavigate();

  // User permissions
  const storedUserRaw = localStorage.getItem('admin_user');
  const user = storedUserRaw ? JSON.parse(storedUserRaw) : null;
  const userPermissions: PermissionKey[] = user?.permissions || [];
  const userRoles: string[] = user?.roles || ['Super Admin'];
  const isSuperAdmin = userRoles.includes('Super Admin');

  const hasPerm = (perm: PermissionKey) => isSuperAdmin || userPermissions.includes(perm);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [authData, progData, examData] = await Promise.all([
        fetchAuthorities(),
        fetchProgrammes(),
        fetchExams({
          authorityId: selectedAuthority || undefined,
          programmeId: selectedProgramme || undefined,
          status: selectedStatus || undefined,
          visibility: selectedVisibility || undefined,
          search: search || undefined,
        }),
      ]);
      setAuthorities(authData);
      setProgrammes(progData);
      setExams(examData);
    } catch (err: any) {
      setError(err.message || 'Failed to load exams list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedAuthority, selectedProgramme, selectedStatus, selectedVisibility]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadData();
  };

  const handleAction = async (id: string, action: string) => {
    try {
      await triggerWorkflowAction(id, action);
      await loadData();
    } catch (err: any) {
      alert(err.message || `Failed to execute ${action}`);
    }
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'DRAFT':
        return <Badge label="Draft" variant="neutral" />;
      case 'REVIEW_PENDING':
        return <Badge label="Review Pending" variant="warning" />;
      case 'CHANGES_REQUESTED':
        return <Badge label="Changes Requested" variant="error" />;
      case 'APPROVED':
        return <Badge label="Approved" variant="info" />;
      case 'PUBLISHED':
        return <Badge label="Published" variant="success" />;
      case 'CLOSED':
        return <Badge label="Closed" variant="neutral" />;
      case 'ARCHIVED':
        return <Badge label="Archived" variant="neutral" />;
      default:
        return <Badge label={status} variant="neutral" />;
    }
  };

  const renderReadinessBadge = (readiness?: any) => {
    if (!readiness) return null;
    switch (readiness.state) {
      case 'BOTH_COMPLETE':
        return <Badge label="Both (EN+KN) Complete" variant="success" />;
      case 'ENGLISH_COMPLETE':
        return <Badge label="English Complete" variant="info" />;
      case 'KANNADA_COMPLETE':
        return <Badge label="Kannada Complete" variant="warning" />;
      default:
        return <Badge label="Incomplete" variant="error" />;
    }
  };

  return (
    <div style={{ padding: '24px 32px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>All Exams</h1>
          <p style={{ color: '#64748b', fontSize: '14px', marginTop: '4px' }}>
            Manage competitive exam programmes, notification cycles, bilingual content, and workflow publishing states.
          </p>
        </div>
        {hasPerm('exams.create') && (
          <Button variant="primary" onClick={() => navigate('/exams/new')}>
            <Plus size={16} style={{ marginRight: '8px' }} /> Add Exam Cycle
          </Button>
        )}
      </div>

      {/* Filter Toolbar */}
      <Card style={{ marginBottom: '24px', padding: '16px 20px' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
          <div style={{ flex: '1 1 240px' }}>
            <Input
              placeholder="Search title, code, notification..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ minWidth: '160px' }}>
            <Select
              value={selectedAuthority}
              onChange={(e) => setSelectedAuthority(e.target.value)}
              options={[
                { value: '', label: 'All Authorities' },
                ...authorities.map((a) => ({ value: a.id, label: `${a.code} — ${a.nameEn}` })),
              ]}
            />
          </div>

          <div style={{ minWidth: '160px' }}>
            <Select
              value={selectedProgramme}
              onChange={(e) => setSelectedProgramme(e.target.value)}
              options={[
                { value: '', label: 'All Programmes' },
                ...programmes.map((p) => ({ value: p.id, label: `${p.code} — ${p.nameEn}` })),
              ]}
            />
          </div>

          <div style={{ minWidth: '130px' }}>
            <Select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'DRAFT', label: 'Draft' },
                { value: 'REVIEW_PENDING', label: 'Review Pending' },
                { value: 'CHANGES_REQUESTED', label: 'Changes Requested' },
                { value: 'APPROVED', label: 'Approved' },
                { value: 'PUBLISHED', label: 'Published' },
                { value: 'CLOSED', label: 'Closed' },
                { value: 'ARCHIVED', label: 'Archived' },
              ]}
            />
          </div>

          <div style={{ minWidth: '130px' }}>
            <Select
              value={selectedVisibility}
              onChange={(e) => setSelectedVisibility(e.target.value)}
              options={[
                { value: '', label: 'All Visibility' },
                { value: 'PRIVATE', label: 'Private' },
                { value: 'UNLISTED', label: 'Unlisted' },
                { value: 'PUBLIC', label: 'Public' },
              ]}
            />
          </div>

          <Button type="submit" variant="secondary">
            <Filter size={16} style={{ marginRight: '6px' }} /> Apply Search
          </Button>
        </form>
      </Card>

      {/* Content State */}
      {error && (
        <div style={{ padding: '16px', backgroundColor: '#fef2f2', color: '#dc2626', borderRadius: '8px', marginBottom: '24px' }}>
          {error}
        </div>
      )}

      {loading ? (
        <Card style={{ padding: '48px', textAlign: 'center', color: '#64748b' }}>
          Loading exam records from database...
        </Card>
      ) : exams.length === 0 ? (
        <EmptyState
          title="No Exam Records Found"
          description="There are currently no competitive exam cycles matching your selected filters."
          actionLabel={hasPerm('exams.create') ? 'Create First Exam' : undefined}
          onAction={hasPerm('exams.create') ? () => navigate('/exams/new') : undefined}
        />
      ) : (
        <Card style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc', color: '#475569' }}>
                <th style={{ padding: '12px 16px' }}>Exam Title</th>
                <th style={{ padding: '12px 16px' }}>Authority & Programme</th>
                <th style={{ padding: '12px 16px' }}>Cycle & Year</th>
                <th style={{ padding: '12px 16px' }}>Readiness</th>
                <th style={{ padding: '12px 16px' }}>Status</th>
                <th style={{ padding: '12px 16px' }}>Visibility</th>
                <th style={{ padding: '12px 16px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: '#1e293b' }}>
                    <Link to={`/exams/${c.id}`} style={{ textDecoration: 'none', color: '#1e293b' }}>
                      <div>{c.titleEn}</div>
                      <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 400 }}>{c.titleKn}</div>
                    </Link>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontWeight: 500 }}>{c.programme?.authority?.code || '—'}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>{c.programme?.code || '—'}</div>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div>Year: {c.cycleYear}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Code: {c.cycleCode}</div>
                  </td>
                  <td style={{ padding: '14px 16px' }}>{renderReadinessBadge(c.readiness)}</td>
                  <td style={{ padding: '14px 16px' }}>{renderStatusBadge(c.status)}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <Badge label={c.visibility} variant={c.visibility === 'PUBLIC' ? 'success' : c.visibility === 'UNLISTED' ? 'warning' : 'neutral'} />
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <Link to={`/exams/${c.id}`} title="View Preview">
                        <Button variant="ghost" style={{ padding: '6px' }}>
                          <Eye size={16} />
                        </Button>
                      </Link>

                      <Link to={`/exams/syllabus?examId=${c.id}`} title="View Syllabus">
                        <Button variant="ghost" style={{ padding: '6px' }}>
                          <ListTree size={16} />
                        </Button>
                      </Link>

                      {hasPerm('exams.update') && (
                        <Link to={`/exams/${c.id}/edit`} title="Edit Record">
                          <Button variant="ghost" style={{ padding: '6px' }}>
                            <Edit3 size={16} />
                          </Button>
                        </Link>
                      )}

                      {/* Workflow Actions */}
                      {hasPerm('exams.submit_review') && (c.status === 'DRAFT' || c.status === 'CHANGES_REQUESTED') && (
                        <Button variant="outline" style={{ padding: '4px 8px', fontSize: '12px' }} onClick={() => handleAction(c.id, 'SUBMIT_REVIEW')}>
                          <Send size={12} style={{ marginRight: '4px' }} /> Submit
                        </Button>
                      )}

                      {hasPerm('exams.review') && c.status === 'REVIEW_PENDING' && (
                        <Button variant="outline" style={{ padding: '4px 8px', fontSize: '12px', color: '#dc2626' }} onClick={() => handleAction(c.id, 'REQUEST_CHANGES')}>
                          Request Changes
                        </Button>
                      )}

                      {hasPerm('exams.approve') && c.status === 'REVIEW_PENDING' && (
                        <Button variant="outline" style={{ padding: '4px 8px', fontSize: '12px', color: '#16a34a' }} onClick={() => handleAction(c.id, 'APPROVE')}>
                          <CheckCircle size={12} style={{ marginRight: '4px' }} /> Approve
                        </Button>
                      )}

                      {hasPerm('exams.publish') && c.status === 'APPROVED' && (
                        <Button variant="primary" style={{ padding: '4px 8px', fontSize: '12px' }} onClick={() => handleAction(c.id, 'PUBLISH')}>
                          <Globe size={12} style={{ marginRight: '4px' }} /> Publish
                        </Button>
                      )}

                      {hasPerm('exams.close') && c.status === 'PUBLISHED' && (
                        <Button variant="outline" style={{ padding: '4px 8px', fontSize: '12px' }} onClick={() => handleAction(c.id, 'CLOSE')}>
                          <Lock size={12} style={{ marginRight: '4px' }} /> Close
                        </Button>
                      )}

                      {hasPerm('exams.archive') && (c.status === 'CLOSED' || c.status === 'DRAFT') && (
                        <Button variant="ghost" style={{ padding: '4px 8px', fontSize: '12px', color: '#64748b' }} onClick={() => handleAction(c.id, 'ARCHIVE')}>
                          <Archive size={12} style={{ marginRight: '4px' }} /> Archive
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
};
