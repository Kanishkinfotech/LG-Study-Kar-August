export const INITIAL_ROLES = [
  {
    name: 'Super Admin',
    description: 'Full administrative access across all system resources and team configurations.',
  },
  {
    name: 'Content Manager',
    description: 'Management access for Study Materials, MCQ Library, Current Affairs, and Quick Revision.',
  },
  {
    name: 'Content Reviewer',
    description: 'Review and approval access for submitted study materials and MCQs.',
  },
  {
    name: 'Support Executive',
    description: 'Customer support, student inquiry resolution, and subscription management support.',
  },
];

export const INITIAL_PERMISSIONS = [
  { code: 'dashboard.view', name: 'View Admin Dashboard', description: 'Access main administration dashboard overview' },
  { code: 'exams.view', name: 'View Exams Module', description: 'View competitive exam configurations' },
  { code: 'study_materials.view', name: 'View Study Materials', description: 'View and manage study notes and syllabus modules' },
  { code: 'mcq_tests.view', name: 'View MCQ Library & Tests', description: 'View question banks and mock tests' },
  { code: 'study_plans.view', name: 'View Study Plans', description: 'View student study schedules and planning rules' },
  { code: 'students.view', name: 'View Students List', description: 'View non-sensitive student registration lists' },
  { code: 'current_affairs.view', name: 'View Current Affairs', description: 'View daily and monthly Karnataka current affairs' },
  { code: 'quick_revision.view', name: 'View Quick Revision', description: 'View flashcards and rapid recall notes' },
  { code: 'subscriptions_payments.view', name: 'View Subscriptions & Payments', description: 'View payment histories and active student passes' },
  { code: 'team.view', name: 'View Team Members', description: 'View administrative team member profiles' },
  { code: 'support.view', name: 'View Support Tickets', description: 'View student support inquiries and tickets' },
  { code: 'settings.view', name: 'View System Settings', description: 'View system configurations' },
  { code: 'students.sensitive_dob.view', name: 'View Student Date of Birth', description: 'View student sensitive date of birth field' },
  { code: 'students.sensitive_guardian.view', name: 'View Student Guardian Info', description: 'View under-18 guardian contact and consent details' },
  { code: 'auth.sessions.view', name: 'View Active Sessions', description: 'View active administrator device sessions' },
  { code: 'auth.sessions.revoke', name: 'Revoke Device Sessions', description: 'Revoke active web or mobile authentication sessions' },
  { code: 'admin.roles.view', name: 'View Roles and Permissions', description: 'View role permission matrices' },
  { code: 'admin.roles.manage', name: 'Manage System Roles', description: 'Assign or modify administrative roles' },
  { code: 'audit_logs.view', name: 'View Audit Trail', description: 'View system and security audit logs' },
];

export const ROLE_PERMISSION_MAPPINGS: Record<string, string[]> = {
  'Super Admin': INITIAL_PERMISSIONS.map((p) => p.code),
  'Content Manager': [
    'dashboard.view',
    'exams.view',
    'study_materials.view',
    'mcq_tests.view',
    'study_plans.view',
    'current_affairs.view',
    'quick_revision.view',
  ],
  'Content Reviewer': [
    'dashboard.view',
    'exams.view',
    'study_materials.view',
    'mcq_tests.view',
    'current_affairs.view',
    'quick_revision.view',
  ],
  'Support Executive': [
    'dashboard.view',
    'students.view',
    'subscriptions_payments.view',
    'support.view',
    'students.sensitive_dob.view',
    'students.sensitive_guardian.view',
  ],
};
