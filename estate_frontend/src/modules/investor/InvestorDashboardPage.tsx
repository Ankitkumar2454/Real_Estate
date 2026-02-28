import { useQuery } from '@tanstack/react-query';

import { api } from '../../services/apiClient';

type Dashboard = {
  project: {
    id: string;
    name: string;
    description?: string | null;
    location?: string | null;
    completion_percentage: number;
  };
  unit: {
    id: string;
    name: string;
    description?: string | null;
    price: number;
    status: string;
  };
  investment: {
    id: string;
    total_amount: number;
    payment_schedule: { due_date: string; amount: number; paid: boolean }[];
    created_at: string;
  };
  latest_progress: {
    id: string;
    title: string;
    description?: string | null;
    completion_percentage: number;
    milestone?: string | null;
    media_url?: string | null;
    created_at: string;
  }[];
};

const fetchDashboard = async (): Promise<Dashboard> => {
  const res = await api.get('/investments/dashboard');
  if (!res.data.success) throw new Error(res.data.message ?? 'Failed to load dashboard');
  return res.data.data;
};

export const InvestorDashboardPage = () => {
  const { data, isLoading, error } = useQuery<Dashboard>({
    queryKey: ['investor-dashboard'],
    queryFn: fetchDashboard
  });

  if (isLoading) return <p className="text-sm text-slate-600">Loading investor dashboard...</p>;
  if (error) return <p className="text-sm text-red-400">{(error as Error).message}</p>;
  if (!data) return <p className="text-sm text-slate-600">No dashboard data.</p>;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="font-semibold mb-1">Project</h2>
          <p className="text-sm">{data.project.name}</p>
          <p className="text-xs text-slate-500 mt-1">{data.project.location}</p>
          <p className="text-xs text-sky-600 mt-2 font-medium">
            Completion: {data.project.completion_percentage.toFixed(1)}%
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="font-semibold mb-1">Unit</h2>
          <p className="text-sm">{data.unit.name}</p>
          <p className="text-xs text-slate-500 mt-1">{data.unit.description}</p>
          <p className="text-sm mt-2">₹ {data.unit.price.toLocaleString()}</p>
          <p className="text-xs mt-1">Status: {data.unit.status}</p>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-semibold mb-2">Payment schedule</h2>
        <div className="space-y-2 text-sm">
          {data.investment.payment_schedule.map((p, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs border-b border-slate-100 pb-1 last:border-b-0">
              <span>{new Date(p.due_date).toLocaleDateString()}</span>
              <span>₹ {p.amount.toLocaleString()}</span>
              <span className={p.paid ? 'text-emerald-600' : 'text-amber-500'}>
                {p.paid ? 'Paid' : 'Pending'}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold mb-2">Latest progress</h2>
        <div className="space-y-3">
          {data.latest_progress.map((p) => (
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
          {data.latest_progress.length === 0 && (
            <p className="text-sm text-slate-500">No recent progress updates.</p>
          )}
        </div>
      </section>
    </div>
  );
};

