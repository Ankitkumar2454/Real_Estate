import { MessageCircle } from 'lucide-react';

export const QueriesPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Queries</h1>
        <p className="mt-2 text-slate-600">
          Manage and track your property-related queries and communications.
        </p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 py-20">
        <MessageCircle className="h-16 w-16 text-slate-300" />
        <p className="mt-4 text-lg font-medium text-slate-600">No queries yet</p>
        <p className="mt-2 max-w-md text-center text-sm text-slate-500">
          Your queries with project managers and support will appear here. Contact support for any
          property-related questions.
        </p>
      </div>
    </div>
  );
};
