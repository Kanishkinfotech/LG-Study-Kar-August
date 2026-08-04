import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AdminLayout } from './components/AdminLayout';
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
} from './pages/PlaceholderPages';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AdminLayout />}>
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
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
