import { ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

import { Building2, LayoutDashboard, FolderKanban, Home, MessageCircle, Bell, Upload } from 'lucide-react';

import { useAuth } from '../modules/auth/AuthContext';

type Props = {
  children: ReactNode;
};

const baseNavItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/investor/dashboard', icon: Home, label: 'My Investments' },
  { to: '/queries', icon: MessageCircle, label: 'Queries' }
];

const builderNavItem = { to: '/progress/upload', icon: Upload, label: 'Upload Progress' };

export const DashboardLayout = ({ children }: Props) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const displayName = user?.full_name || user?.email?.split('@')[0] || 'User';
  const isBuilder = user?.roles?.some((r) =>
    ['PROJECT_MANAGER', 'SITE_ENGINEER', 'BUILDER_ADMIN', 'SUPER_ADMIN'].includes(r)
  );
  const navItems = isBuilder ? [...baseNavItems, builderNavItem] : baseNavItems;

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col bg-slate-900 shadow-lg">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 border-b border-slate-800 px-6 py-5"
        >
          <Building2 className="h-8 w-8 text-white" strokeWidth={2} />
          <span className="text-xl font-bold text-white">BuildTrust</span>
        </Link>
        <nav className="flex-1 space-y-1 px-4 py-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <div className="ml-64 flex flex-1 flex-col">
        {/* Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-8 py-4 shadow-sm">
          <div className="h-8" />
          <div className="flex items-center gap-4">
            <button
              type="button"
              className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-slate-700">{displayName}</span>
              <span className="text-slate-400">▾</span>
            </div>
            <Link
              to="/login"
              onClick={(e) => {
                e.preventDefault();
                handleLogout();
              }}
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Logout
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
};
