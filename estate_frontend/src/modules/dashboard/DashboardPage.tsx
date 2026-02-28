import { useAuth } from '../auth/AuthContext';

export const DashboardPage = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold text-slate-900">Welcome to Real Estate Transparency</h1>
      {user ? (
        <p className="text-sm text-slate-600">
          Logged in as <span className="font-semibold">{user.email}</span> ({user.roles.join(', ')}).
        </p>
      ) : (
        <p className="text-sm text-slate-600">
          Please login or register to access investor dashboard and management tools.
        </p>
      )}
    </div>
  );
};

