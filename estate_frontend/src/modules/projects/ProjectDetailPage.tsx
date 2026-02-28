import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';

import { api } from '../../services/apiClient';

type Project = {
  id: string;
  name: string;
  description?: string | null;
  location?: string | null;
  completion_percentage: number;
};

type Unit = {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  status: string;
};

type Progress = {
  id: string;
  title: string;
  description?: string | null;
  completion_percentage: number;
  media_url?: string | null;
};

const fetchProject = async (id: string): Promise<Project> => {
  const res = await api.get(`/projects/${id}`);
  if (!res.data.success) throw new Error(res.data.message ?? 'Failed to load project');
  return res.data.data;
};

const fetchUnits = async (projectId: string): Promise<Unit[]> => {
  const res = await api.get(`/units/by-project/${projectId}`);
  if (!res.data.success) throw new Error(res.data.message ?? 'Failed to load units');
  return res.data.data;
};

const fetchProgress = async (projectId: string): Promise<Progress[]> => {
  const res = await api.get(`/progress/by-project/${projectId}`);
  if (!res.data.success) throw new Error(res.data.message ?? 'Failed to load progress');
  return res.data.data;
};

export const ProjectDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const projectId = id ?? '';

  const { data: project } = useQuery<Project>({
    queryKey: ['project', projectId],
    queryFn: () => fetchProject(projectId),
    enabled: !!projectId
  });

  const { data: units } = useQuery<Unit[]>({
    queryKey: ['units', projectId],
    queryFn: () => fetchUnits(projectId),
    enabled: !!projectId
  });

  const { data: progress } = useQuery<Progress[]>({
    queryKey: ['progress', projectId],
    queryFn: () => fetchProgress(projectId),
    enabled: !!projectId
  });

  if (!project) {
    return <p className="text-sm text-slate-600">Loading project...</p>;
  }

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-3xl font-semibold text-slate-900">{project.name}</h1>
        <p className="text-sm text-slate-500 mt-1">{project.location}</p>
        <p className="mt-3 text-sm text-slate-700">{project.description}</p>
        <p className="mt-2 text-xs text-sky-600 font-medium">
          Completion: {project.completion_percentage.toFixed(1)}%
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-2">Units</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {units?.map((u) => (
            <div key={u.id} className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="font-medium">{u.name}</p>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                  {u.status}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">{u.description}</p>
              <p className="text-sm mt-2">₹ {u.price.toLocaleString()}</p>
            </div>
          ))}
          {units && units.length === 0 && <p className="text-sm text-slate-500">No units yet.</p>}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-2">Latest progress</h2>
        <div className="space-y-3">
          {progress?.map((p) => (
            <div key={p.id} className="rounded-xl border border-slate-200 bg-white p-3 flex gap-3 shadow-sm">
              {p.media_url && (
                <img
                  src={`http://127.0.0.1:8000/${p.media_url}`}
                  alt={p.title}
                  className="w-24 h-24 object-cover rounded border border-slate-200"
                />
              )}
              <div>
                <p className="font-medium">{p.title}</p>
                <p className="text-xs text-slate-500 mt-1">{p.description}</p>
                <p className="text-xs text-sky-600 mt-2 font-medium">
                  Completion: {p.completion_percentage.toFixed(1)}%
                </p>
              </div>
            </div>
          ))}
          {progress && progress.length === 0 && <p className="text-sm text-slate-500">No progress updates yet.</p>}
        </div>
      </section>
    </div>
  );
};

