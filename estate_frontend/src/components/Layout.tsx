import { ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

import { useAuth } from '../modules/auth/AuthContext';

type Props = {
  children: ReactNode;
};

export const Layout = ({ children }: Props) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur shadow-sm">
        <div className="mx-auto max-w-6xl flex items-center justify-between py-3 px-4">
          <Link to="/" className="font-semibold text-lg text-sky-600">
            Real Estate Transparency
          </Link>
          <nav className="flex items-center gap-4 text-sm text-slate-600">
            <NavLink
              to="/projects"
              className={({ isActive }) =>
                isActive ? 'text-sky-600 font-medium' : 'hover:text-slate-900'
              }
            >
              Projects
            </NavLink>
            {user && (
              <>
                <NavLink
                  to="/progress/upload"
                  className={({ isActive }) =>
                    isActive ? 'text-sky-600 font-medium' : 'hover:text-slate-900'
                  }
                >
                  Progress
                </NavLink>
                <NavLink
                  to="/investor/dashboard"
                  className={({ isActive }) =>
                    isActive ? 'text-sky-600 font-medium' : 'hover:text-slate-900'
                  }
                >
                  Investor
                </NavLink>
              </>
            )}
            {!user ? (
              <>
                <NavLink to="/login" className="hover:text-slate-900">
                  Login
                </NavLink>
                <NavLink to="/register" className="hover:text-slate-900">
                  Register
                </NavLink>
              </>
            ) : (
              <button
                onClick={handleLogout}
                className="ml-2 rounded-full bg-sky-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-sky-500"
              >
                Logout
              </button>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 py-8">
        <div className="rounded-2xl bg-white shadow-sm border border-slate-100 px-6 py-6">
          {children}
        </div>
      </main>
    </div>
  );
};

