import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

import {
  FolderKanban,
  Home,
  MessageCircle,
  MapPin,
  TrendingUp,
  Building2
} from 'lucide-react';

import { useAuth } from '../auth/AuthContext';
import { api } from '../../services/apiClient';

type Project = {
  id: string;
  name: string;
  description?: string | null;
  location?: string | null;
  completion_percentage: number;
  image_url?: string | null;
  amount_lakhs?: number;
};

type DashboardStats = {
  active_investments: number;
  active_projects: number;
  total_queries: number;
};

const fetchProjects = async (): Promise<Project[]> => {
  const res = await api.get('/projects/');
  if (!res.data.success) throw new Error(res.data.message ?? 'Failed to load projects');
  return res.data.data;
};

const fetchStats = async (): Promise<DashboardStats> => {
  const res = await api.get('/dashboard/stats');
  if (!res.data.success) throw new Error(res.data.message ?? 'Failed to load stats');
  return res.data.data;
};

export const DashboardPage = () => {
  const { user } = useAuth();
  const { data: projects, isLoading } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: fetchProjects
  });
  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ['dashboard-stats'],
    queryFn: fetchStats
  });

  const displayName = user?.full_name || user?.email?.split('@')[0] || 'User';

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Welcome back, {displayName}!</h1>
        <p className="mt-2 text-slate-600">Track your investments and construction progress.</p>
      </div>

      {/* Summary cards */}
      <div className="grid gap-6 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
            <FolderKanban className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Active Investments</p>
            <p className="text-2xl font-bold text-slate-900">{stats?.active_investments ?? 0}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Active Projects</p>
            <p className="text-2xl font-bold text-slate-900">{stats?.active_projects ?? 0}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
            <MessageCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Queries</p>
            <p className="text-2xl font-bold text-slate-900">{stats?.total_queries ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Quick Actions</h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          <Link
            to="/projects"
            className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <Building2 className="h-7 w-7" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">Browse Projects</p>
              <p className="text-sm text-slate-500">Explore available properties.</p>
            </div>
          </Link>
          <Link
            to="/investor/dashboard"
            className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
              <Home className="h-7 w-7" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">My Investments</p>
              <p className="text-sm text-slate-500">Track your properties.</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Active Projects */}
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">Active Projects</h2>
          <Link
            to="/projects"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            View All
          </Link>
        </div>
        {isLoading ? (
          <p className="mt-4 text-slate-500">Loading projects...</p>
        ) : (
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects?.map((p) => (
              <Link
                key={p.id}
                to={`/projects/${p.id}`}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-indigo-200 hover:shadow-md"
              >
                <div className="relative h-48 overflow-hidden bg-slate-200">
                  <img
                    src={
                      p.image_url ??
                      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&h=400&fit=crop'
                    }
                    alt={p.name}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-slate-900">{p.name}</h3>
                  <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                    <MapPin className="h-4 w-4" />
                    {p.location}
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-600">
                      {p.completion_percentage.toFixed(0)}% Complete
                    </span>
                    {p.amount_lakhs != null && (
                      <span className="font-semibold text-emerald-600">
                        ₹{p.amount_lakhs}.00L
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

     
    </div>
  );
};
