import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AdminLayout } from './components/AdminLayout';
import { AdminLogin } from './pages/AdminLogin';
import { ExamsList } from './pages/exams/ExamsList';
import { ExamForm } from './pages/exams/ExamForm';
import { ExamDetail } from './pages/exams/ExamDetail';
import { ExamStagesPage } from './pages/exams/ExamStagesPage';
import { ExamPatternBuilderPage } from './pages/exams/ExamPatternBuilderPage';
import { ExamSyllabusPage } from './pages/exams/ExamSyllabusPage';
import { ExamAnalyticsPage } from './pages/exams/ExamAnalyticsPage';
import { ExamReadinessDetailPage } from './pages/exams/ExamReadinessDetailPage';
import { AcademicCategoriesPage } from './pages/taxonomy/AcademicCategoriesPage';
import { AcademicSubcategoriesPage } from './pages/taxonomy/AcademicSubcategoriesPage';
import { AllContentPage } from './pages/study-materials/AllContentPage';
import { StudyMaterialFormPage } from './pages/study-materials/StudyMaterialFormPage';
import { StudyMaterialDetailPage } from './pages/study-materials/StudyMaterialDetailPage';
import { ReviewQueuePage } from './pages/study-materials/ReviewQueuePage';
import { ReviewScreenPage } from './pages/study-materials/ReviewScreenPage';
import { InternalPreviewPage } from './pages/study-materials/InternalPreviewPage';
import { StudyMaterialsPlaceholder } from './pages/study-materials/StudyMaterialsPlaceholder';
import {
  DashboardPage,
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

        {/* Exams Domain Routes */}
        <Route path="exams" element={<ExamsList />} />
        <Route path="exams/new" element={<ExamForm />} />
        <Route path="exams/analytics" element={<ExamAnalyticsPage />} />
        <Route path="exams/:id/analytics" element={<ExamReadinessDetailPage />} />
        <Route path="exams/:id/edit" element={<ExamForm />} />
        <Route path="exams/:id/pattern" element={<ExamPatternBuilderPage />} />
        <Route path="exams/:examId/syllabus" element={<ExamSyllabusPage />} />
        <Route path="exams/:id" element={<ExamDetail />} />
        <Route path="exams/stages" element={<ExamStagesPage />} />
        <Route path="exams/pattern" element={<ExamPatternBuilderPage />} />
        <Route path="exams/syllabus" element={<ExamSyllabusPage />} />
        <Route path="exams/syllabus-mapping" element={<StudyMaterialsPlaceholder />} />

        {/* Academic Taxonomy Routes */}
        <Route path="taxonomy/categories" element={<AcademicCategoriesPage />} />
        <Route path="taxonomy/subcategories" element={<AcademicSubcategoriesPage />} />

        {/* Study Materials Foundation Routes */}
        <Route path="study-materials" element={<AllContentPage />} />
        <Route path="study-materials/new" element={<StudyMaterialFormPage />} />
        <Route path="study-materials/add" element={<StudyMaterialFormPage />} />
        <Route path="study-materials/categories" element={<AcademicCategoriesPage />} />
        <Route path="study-materials/subcategories" element={<AcademicSubcategoriesPage />} />
        <Route path="study-materials/review-queue" element={<ReviewQueuePage />} />
        <Route path="study-materials/:studyMaterialId/locales/:language/revisions/:revisionId/review" element={<ReviewScreenPage />} />
        <Route path="study-materials/:studyMaterialId/locales/:language/revisions/:revisionId/preview" element={<InternalPreviewPage />} />
        <Route path="study-materials/:studyMaterialId/edit" element={<StudyMaterialFormPage />} />
        <Route path="study-materials/:studyMaterialId" element={<StudyMaterialDetailPage />} />
        <Route path="study-materials/bulk-import" element={<StudyMaterialsPlaceholder />} />
        <Route path="study-materials/content-dashboard" element={<StudyMaterialsPlaceholder />} />
        <Route path="study-materials/content-reports" element={<StudyMaterialsPlaceholder />} />

        {/* Other Modules */}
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
