import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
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
import './AdminLayout.css';

export interface MenuItem {
  name: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const ADMIN_MENU_ITEMS: MenuItem[] = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Exams', path: '/exams', icon: GraduationCap },
  { name: 'Study Materials', path: '/study-materials', icon: BookOpen },
  { name: 'MCQ Library & Tests', path: '/mcq-library', icon: HelpCircle },
  { name: 'Study Plans', path: '/study-plans', icon: CalendarCheck },
  { name: 'Students', path: '/students', icon: Users },
  { name: 'Current Affairs', path: '/current-affairs', icon: Newspaper },
  { name: 'Quick Revision', path: '/quick-revision', icon: Zap },
  { name: 'Subscriptions & Payments', path: '/subscriptions', icon: CreditCard },
  { name: 'Team', path: '/team', icon: UserCheck },
  { name: 'Support', path: '/support', icon: LifeBuoy },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export const AdminLayout: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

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
          {ADMIN_MENU_ITEMS.map((item) => {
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
            {/* Help Button Placeholder */}
            <button className="header-action-btn" title="Help & Support">
              <HelpIcon size={18} />
            </button>

            {/* Notifications Bell Placeholder */}
            <button className="header-action-btn" title="Notifications">
              <Bell size={18} />
              <span className="notification-badge" />
            </button>

            {/* Admin Profile Dropdown Menu */}
            <DropdownMenu
              trigger={
                <div className="user-profile">
                  <div className="user-avatar">SA</div>
                  <div className="user-info">
                    <span className="user-name">Super Admin</span>
                    <span className="user-role">Administrator</span>
                  </div>
                </div>
              }
              items={[
                { label: 'Profile Settings', onClick: () => {} },
                { label: 'System Logs', onClick: () => {} },
                { label: 'Logout', onClick: () => {}, danger: true },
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
