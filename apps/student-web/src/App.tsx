import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import {
  Button,
  Card,
  Badge,
  Input,
  FormField,
  EmptyState,
  ErrorState,
  LoadingSpinner,
  PageHeader,
  Alert,
} from '@study-karnataka/ui';

/* Protected Route Wrapper Foundation */
const ProtectedRoute: React.FC<{ isAuthenticated: boolean; children: React.ReactNode }> = ({
  isAuthenticated,
  children,
}) => {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

/* Student Header */
const StudentHeader: React.FC<{ onLogout: () => void }> = ({ onLogout }) => (
  <header
    style={{
      backgroundColor: '#FFFFFF',
      borderBottom: '1px solid #E6EAF0',
      padding: '12px 24px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <div style={{ width: '28px', height: '28px', backgroundColor: '#EF2323', color: '#FFFFFF', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '13px' }}>
        SK
      </div>
      <span style={{ fontSize: '16px', fontWeight: 700, color: '#111827' }}>Student Portal</span>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
      <Badge label="Student Account" variant="info" />
      <Button variant="ghost" size="sm" onClick={onLogout}>
        Logout
      </Button>
    </div>
  </header>
);

/* Student Side/Bottom Navigation Foundation */
const StudentNav: React.FC = () => (
  <nav
    aria-label="Student Main Navigation"
    style={{
      backgroundColor: '#FFFFFF',
      borderRight: '1px solid #E6EAF0',
      width: '200px',
      padding: '16px',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
    }}
  >
    <Link to="/dashboard" style={{ padding: '8px 12px', borderRadius: '8px', backgroundColor: '#FDECEC', color: '#EF2323', fontWeight: 600, textDecoration: 'none', fontSize: '14px' }}>
      Dashboard
    </Link>
    <span style={{ padding: '8px 12px', color: '#94A3B8', fontSize: '14px' }}>Study Plans (Later Prompt)</span>
    <span style={{ padding: '8px 12px', color: '#94A3B8', fontSize: '14px' }}>Tests (Later Prompt)</span>
    <span style={{ padding: '8px 12px', color: '#94A3B8', fontSize: '14px' }}>Analytics (Later Prompt)</span>
  </nav>
);

/* Login Placeholder Page */
const LoginPage: React.FC<{ onLogin: () => void }> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin();
  };

  return (
    <div style={{ maxWidth: '420px', margin: '80px auto', padding: '0 20px' }}>
      <Card title="Student Sign In" subtitle="Access your Study Karnataka learning dashboard">
        <form onSubmit={handleSubmit}>
          <FormField label="Email Address" required>
            <Input type="email" placeholder="student@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </FormField>
          <FormField label="Password" required>
            <Input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </FormField>
          <Button variant="primary" style={{ width: '100%', marginTop: '8px' }}>
            Sign In to Student Portal
          </Button>
        </form>
        <p style={{ fontSize: '12px', color: '#64748B', textAlign: 'center', marginTop: '16px' }}>
          Registration and OTP will be configured in subsequent prompt phases.
        </p>
      </Card>
    </div>
  );
};

/* Student Dashboard Shell Page */
const StudentDashboardPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [showError, setShowError] = useState(false);

  return (
    <div style={{ flex: 1, padding: '24px' }}>
      <PageHeader
        title="Student Learning Shell"
        subtitle="Foundational portal environment for Karnataka competitive exam preparation."
        breadcrumbItems={[{ label: 'Student', href: '/dashboard' }, { label: 'Home' }]}
      />

      <Alert
        variant="info"
        title="Student Shell Active"
        message="Business features like Study Plans, MCQs, Tests, and Analytics will be implemented in later prompts."
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginTop: '24px' }}>
        <Card title="Loading State Example">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 0' }}>
            <LoadingSpinner size="md" />
            <span style={{ fontSize: '14px', color: '#475569' }}>Loading student study data...</span>
          </div>
          <Button size="sm" variant="outline" onClick={() => setLoading(!loading)}>
            Toggle Loading State
          </Button>
        </Card>

        <Card title="Empty State Example">
          <EmptyState
            title="No Active Study Plan"
            description="Your personal preparation roadmap will appear here once onboarding is completed."
          />
        </Card>

        <Card title="Error State Example">
          {showError ? (
            <ErrorState message="Could not fetch test scores. Please check network connection." onRetry={() => setShowError(false)} />
          ) : (
            <div>
              <p style={{ fontSize: '14px', color: '#475569', marginBottom: '12px' }}>Standard error handler demo box.</p>
              <Button size="sm" variant="danger" onClick={() => setShowError(true)}>
                Simulate Error State
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

const NotFoundPage: React.FC = () => (
  <div style={{ maxWidth: '500px', margin: '60px auto', padding: '0 20px', textAlign: 'center' }}>
    <EmptyState
      title="404 — Student Page Not Found"
      description="The requested student route does not exist."
      actionLabel="Return to Dashboard"
      onAction={() => (window.location.href = '/dashboard')}
    />
  </div>
);

export const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  return (
    <BrowserRouter>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#F7F8FC', fontFamily: 'Inter, sans-serif' }}>
        {isAuthenticated && <StudentHeader onLogout={() => setIsAuthenticated(false)} />}
        <div style={{ display: 'flex', flex: 1 }}>
          {isAuthenticated && <StudentNav />}
          <Routes>
            <Route path="/login" element={<LoginPage onLogin={() => setIsAuthenticated(true)} />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute isAuthenticated={isAuthenticated}>
                  <StudentDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
};

export default App;
