import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

import { api } from '../../services/apiClient';

type Project = {
  id: string;
  name: string;
  description?: string | null;
  location?: string | null;
  completion_percentage: number;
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
    <div>
      <h1 className="text-3xl font-semibold mb-2 text-slate-900">Projects</h1>
      <p className="text-sm text-slate-500 mb-4">
        Explore active developments and drill into detailed unit and progress information.
      </p>
      {isLoading && <p className="text-sm text-slate-600">Loading projects...</p>}
      {error && <p className="text-sm text-red-400">{(error as Error).message}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {data?.map((p) => (
          <Link
            key={p.id}
            to={`/projects/${p.id}`}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-sky-500 hover:shadow-md transition"
          >
            <h2 className="font-semibold">{p.name}</h2>
            <p className="text-xs text-slate-500 mt-1">{p.location}</p>
            <p className="text-sm mt-2 line-clamp-2">{p.description}</p>
            <p className="text-xs text-sky-600 mt-3 font-medium">
              Completion: {p.completion_percentage.toFixed(1)}%
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
};

