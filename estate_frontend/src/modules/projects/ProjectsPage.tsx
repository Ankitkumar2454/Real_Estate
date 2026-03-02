import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

import { MapPin } from 'lucide-react';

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

const fetchProjects = async (): Promise<Project[]> => {
  const res = await api.get('/projects/');
  if (!res.data.success) throw new Error(res.data.message ?? 'Failed to load projects');
  return res.data.data;
};

export const ProjectsPage = () => {
  const { data, isLoading, error } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: fetchProjects
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Projects</h1>
        <p className="mt-2 text-slate-600">
          Explore active developments and drill into detailed unit and progress information.
        </p>
      </div>
      {isLoading && <p className="text-slate-600">Loading projects...</p>}
      {error && <p className="text-red-400">{(error as Error).message}</p>}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data?.map((p) => (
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
              <h2 className="font-semibold text-slate-900">{p.name}</h2>
              <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                <MapPin className="h-4 w-4 flex-shrink-0" />
                {p.location}
              </div>
              <p className="mt-2 line-clamp-2 text-sm text-slate-600">{p.description}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm font-medium text-indigo-600">
                  {p.completion_percentage.toFixed(1)}% Complete
                </span>
                {p.amount_lakhs != null && (
                  <span className="font-semibold text-emerald-600">₹{p.amount_lakhs}.00L</span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
