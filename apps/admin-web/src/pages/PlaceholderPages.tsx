import React from 'react';

interface PlaceholderPageProps {
  title: string;
  description: string;
  moduleCode: string;
}

export const PlaceholderPage: React.FC<PlaceholderPageProps> = ({
  title,
  description,
  moduleCode,
}) => {
  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">{title}</h2>
        <p className="page-subtitle">{description}</p>
      </div>
      <div className="placeholder-box">
        <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
          {title} Module Placeholder
        </h3>
        <p style={{ fontSize: '14px', color: '#64748b', maxWidth: '500px', margin: '0 auto 16px auto' }}>
          This route <code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>{moduleCode}</code> is reserved for future business logic implementation as per the Study Karnataka roadmap.
        </p>
        <span
          style={{
            display: 'inline-block',
            padding: '4px 12px',
            backgroundColor: '#e0f2fe',
            color: '#0369a1',
            borderRadius: '9999px',
            fontSize: '12px',
            fontWeight: 600,
          }}
        >
          Foundation Route Active
        </span>
      </div>
    </div>
  );
};

export const DashboardPage: React.FC = () => (
  <PlaceholderPage
    title="Dashboard"
    description="Overview of key platform activity and operational status."
    moduleCode="/"
  />
);

export const ExamsPage: React.FC = () => (
  <PlaceholderPage
    title="Exams"
    description="Manage competitive exam categories, syllabus, and notifications."
    moduleCode="/exams"
  />
);

export const StudyMaterialsPage: React.FC = () => (
  <PlaceholderPage
    title="Study Materials"
    description="Curate and publish bilingual study notes, PDFs, and reference guides."
    moduleCode="/study-materials"
  />
);

export const McqLibraryPage: React.FC = () => (
  <PlaceholderPage
    title="MCQ Library & Tests"
    description="Question bank management, test series setup, and evaluation keys."
    moduleCode="/mcq-library"
  />
);

export const StudyPlansPage: React.FC = () => (
  <PlaceholderPage
    title="Study Plans"
    description="Structured timeline schedules, daily targets, and syllabus completion plans."
    moduleCode="/study-plans"
  />
);

export const StudentsPage: React.FC = () => (
  <PlaceholderPage
    title="Students"
    description="Registered student profiles, language preferences, and enrollment tracking."
    moduleCode="/students"
  />
);

export const CurrentAffairsPage: React.FC = () => (
  <PlaceholderPage
    title="Current Affairs"
    description="Daily news summaries, Karnataka state updates, and monthly digests."
    moduleCode="/current-affairs"
  />
);

export const QuickRevisionPage: React.FC = () => (
  <PlaceholderPage
    title="Quick Revision"
    description="Flashcards, summary tables, and rapid recall notes for exams."
    moduleCode="/quick-revision"
  />
);

export const SubscriptionsPage: React.FC = () => (
  <PlaceholderPage
    title="Subscriptions & Payments"
    description="Pricing plans, transaction logs, receipts, and access permissions."
    moduleCode="/subscriptions"
  />
);

export const TeamPage: React.FC = () => (
  <PlaceholderPage
    title="Team"
    description="Admin user management, role assignments, and audit log histories."
    moduleCode="/team"
  />
);

export const SupportPage: React.FC = () => (
  <PlaceholderPage
    title="Support"
    description="Student inquiries, feedback tickets, and issue resolutions."
    moduleCode="/support"
  />
);

export const SettingsPage: React.FC = () => (
  <PlaceholderPage
    title="Settings"
    description="System configuration, security settings, and integration keys."
    moduleCode="/settings"
  />
);
