import { FormEvent, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '../../services/apiClient';

type Project = {
  id: string;
  name: string;
};

const fetchProjects = async (): Promise<Project[]> => {
  const res = await api.get('/projects/');
  if (!res.data.success) throw new Error(res.data.message ?? 'Failed to load projects');
  return res.data.data;
};

export const ProgressUploadPage = () => {
  const { data: projects } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: fetchProjects
  });
  const queryClient = useQueryClient();

  const [projectId, setProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [completion, setCompletion] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setError(null);
    if (!projectId) {
      setError('Select a project');
      return;
    }
    const form = new FormData();
    form.append('project_id', projectId);
    form.append('title', title);
    form.append('description', description);
    form.append('completion_percentage', String(completion));
    if (file) {
      form.append('media', file);
    }
    setLoading(true);
    try {
      const res = await api.post('/progress/', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (!res.data.success) throw new Error(res.data.message ?? 'Upload failed');
      setStatus('Progress uploaded successfully');
      setTitle('');
      setDescription('');
      setCompletion(0);
      setFile(null);
      queryClient.invalidateQueries({ queryKey: ['progress', projectId] });
    } catch (err: any) {
      setError(err.message ?? 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-3xl font-semibold mb-2 text-slate-900">Upload progress</h1>
      <p className="text-sm text-slate-500 mb-6">
        Share the latest on-site update with investors, including photos or videos.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">Project</label>
          <select
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
          >
            <option value="">Select project</option>
            {projects?.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm mb-1">Title</label>
          <input
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Description</label>
          <textarea
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Completion %</label>
          <input
            type="number"
            min={0}
            max={100}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none"
            value={completion}
            onChange={(e) => setCompletion(Number(e.target.value))}
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Media (image/video)</label>
          <input
            type="file"
            accept="image/*,video/*"
            className="w-full text-sm"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        {status && <p className="text-sm text-emerald-600">{status}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-sky-600 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-sky-500 disabled:opacity-60"
        >
          {loading ? 'Uploading...' : 'Upload'}
        </button>
      </form>
    </div>
  );
};

