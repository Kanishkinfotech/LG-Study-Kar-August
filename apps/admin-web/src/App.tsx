import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AdminLayout } from './components/AdminLayout';
import { AdminLogin } from './pages/AdminLogin';
import {
  DashboardPage,
  ExamsPage,
  StudyMaterialsPage,
  McqLibraryPage,
  StudyPlansPage,
  StudentsPage,
  CurrentAffairsPage,
  QuickRevisionPage,
  SubscriptionsPage,
  TeamPage,
  SupportPage,
  SettingsPage,
  NotFoundPage,
} from './pages/PlaceholderPages';
import { EmptyState } from '@study-karnataka/ui';

const ProtectedAdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const token = localStorage.getItem('admin_token');
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

const UnauthorizedPage: React.FC = () => (
  <div style={{ maxWidth: '600px', margin: '60px auto', padding: '0 24px', textAlign: 'center' }}>
    <EmptyState
      title="403 — Unauthorized Access"
      description="Your administrative role does not have permission to access this module."
      actionLabel="Back to Dashboard"
      onAction={() => (window.location.href = '/')}
    />
  </div>
);

export const App: React.FC = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<AdminLogin />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      <Route
        path="/"
        element={
          <ProtectedAdminRoute>
            <AdminLayout />
          </ProtectedAdminRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="exams" element={<ExamsPage />} />
        <Route path="study-materials" element={<StudyMaterialsPage />} />
        <Route path="mcq-library" element={<McqLibraryPage />} />
        <Route path="study-plans" element={<StudyPlansPage />} />
        <Route path="students" element={<StudentsPage />} />
        <Route path="current-affairs" element={<CurrentAffairsPage />} />
        <Route path="quick-revision" element={<QuickRevisionPage />} />
        <Route path="subscriptions" element={<SubscriptionsPage />} />
        <Route path="team" element={<TeamPage />} />
        <Route path="support" element={<SupportPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  </BrowserRouter>
);

export default App;
