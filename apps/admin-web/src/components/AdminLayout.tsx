import React, { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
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
} from 'lucide-react';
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
  const location = useLocation();

  const activeItem = ADMIN_MENU_ITEMS.find((item) =>
    item.path === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(item.path)
  ) || ADMIN_MENU_ITEMS[0];

  return (
    <div className="admin-layout">
      {/* Mobile Backdrop */}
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
        aria-label="Admin Navigation"
      >
        <div className="sidebar-header">
          <span className="brand-title">Study Karnataka Admin</span>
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
                className={({ isActive }) =>
                  `nav-item ${isActive ? 'active' : ''}`
                }
                onClick={() => setIsMobileOpen(false)}
                title={item.name}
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
        {/* Topbar */}
        <header className="admin-topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-btn"
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              aria-label="Toggle mobile menu"
            >
              {isMobileOpen ? <X /> : <Menu />}
            </button>
            <h1 className="topbar-title">{activeItem.name}</h1>
          </div>
          <div className="topbar-right">
            <div className="user-profile">
              <div className="user-avatar">SA</div>
              <span>Super Admin</span>
            </div>
          </div>
        </header>

        {/* Content Outlet */}
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
