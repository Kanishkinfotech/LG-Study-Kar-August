import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  GraduationCap,
  BookOpen,
  HelpCircle,
  CalendarCheck,
  Users,
  Newspaper,
  Zap,
  CreditCard,
  UserCheck,
  LifeBuoy,
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Bell,
  HelpCircle as HelpIcon,
} from 'lucide-react';
import { SearchInput, DropdownMenu } from '@study-karnataka/ui';
import { PermissionKey } from '@study-karnataka/shared-types';
import './AdminLayout.css';

export interface MenuItem {
  name: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: PermissionKey;
}

export const ALL_ADMIN_MENU_ITEMS: MenuItem[] = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard, permission: 'dashboard.view' },
  { name: 'Exams', path: '/exams', icon: GraduationCap, permission: 'exams.view' },
  { name: 'Study Materials', path: '/study-materials', icon: BookOpen, permission: 'study_materials.view' },
  { name: 'MCQ Library & Tests', path: '/mcq-library', icon: HelpCircle, permission: 'mcq_tests.view' },
  { name: 'Study Plans', path: '/study-plans', icon: CalendarCheck, permission: 'study_plans.view' },
  { name: 'Students', path: '/students', icon: Users, permission: 'students.view' },
  { name: 'Current Affairs', path: '/current-affairs', icon: Newspaper, permission: 'current_affairs.view' },
  { name: 'Quick Revision', path: '/quick-revision', icon: Zap, permission: 'quick_revision.view' },
  { name: 'Subscriptions & Payments', path: '/subscriptions', icon: CreditCard, permission: 'subscriptions_payments.view' },
  { name: 'Team', path: '/team', icon: UserCheck, permission: 'team.view' },
  { name: 'Support', path: '/support', icon: LifeBuoy, permission: 'support.view' },
  { name: 'Settings', path: '/settings', icon: Settings, permission: 'settings.view' },
];

export const ADMIN_MENU_ITEMS = ALL_ADMIN_MENU_ITEMS;

export const AdminLayout: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const navigate = useNavigate();

  // Load user from localStorage
  const storedUserRaw = localStorage.getItem('admin_user');
  const user = storedUserRaw ? JSON.parse(storedUserRaw) : null;
  const userPermissions: PermissionKey[] = user?.permissions || [];
  const userRoles: string[] = user?.roles || ['Super Admin'];

  const isSuperAdmin = userRoles.includes('Super Admin');

  // Filter sidebar items by user permissions
  const visibleMenuItems = ALL_ADMIN_MENU_ITEMS.filter((item) => {
    if (isSuperAdmin) return true;
    return item.permission ? userPermissions.includes(item.permission) : true;
  });

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    navigate('/login');
  };

  return (
    <div className="admin-layout">
      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setIsMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`admin-sidebar ${isCollapsed ? 'collapsed' : ''} ${
          isMobileOpen ? 'mobile-open' : ''
        }`}
        aria-label="Admin Navigation Shell"
      >
        <div className="sidebar-header">
          <div className="brand-title">
            <span className="brand-badge">SK</span>
            <span className="brand-name">Study Karnataka</span>
          </div>
          <button
            className="toggle-btn"
            onClick={() => setIsCollapsed(!isCollapsed)}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight className="nav-icon" /> : <ChevronLeft className="nav-icon" />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {visibleMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                data-tooltip={item.name}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setIsMobileOpen(false)}
              >
                <Icon className="nav-icon" />
                <span className="nav-text">{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      {/* Main Container */}
      <div className={`admin-main ${isCollapsed ? 'sidebar-collapsed' : ''}`}>
        {/* Topbar Header */}
        <header className="admin-topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-btn"
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              aria-label="Toggle mobile menu"
            >
              {isMobileOpen ? <X /> : <Menu />}
            </button>
            <div className="search-placeholder">
              <SearchInput placeholder="Search students, exams, materials..." />
            </div>
          </div>

          <div className="topbar-right">
            <button className="header-action-btn" title="Help & Support">
              <HelpIcon size={18} />
            </button>

            <button className="header-action-btn" title="Notifications">
              <Bell size={18} />
              <span className="notification-badge" />
            </button>

            <DropdownMenu
              trigger={
                <div className="user-profile">
                  <div className="user-avatar">
                    {user?.fullName ? user.fullName.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() : 'SA'}
                  </div>
                  <div className="user-info">
                    <span className="user-name">{user?.fullName || 'Super Admin'}</span>
                    <span className="user-role">{userRoles[0] || 'Administrator'}</span>
                  </div>
                </div>
              }
              items={[
                { label: `Logged in as: ${user?.email || 'admin@studykarnataka.gov.in'}`, onClick: () => {} },
                { label: 'Role & Permissions', onClick: () => {} },
                { label: 'Sign Out', onClick: handleLogout, danger: true },
              ]}
            />
          </div>
        </header>

        {/* Page Content Outlet */}
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
