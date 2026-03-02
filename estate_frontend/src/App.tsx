import { Route, Routes } from 'react-router-dom';

import { DashboardLayout } from './components/DashboardLayout';
import { RequireAuth } from './modules/auth/RequireAuth';
import { LoginPage } from './modules/auth/LoginPage';
import { RegisterPage } from './modules/auth/RegisterPage';
import { LandingPage } from './modules/landing/LandingPage';
import { DashboardPage } from './modules/dashboard/DashboardPage';
import { ProjectsPage } from './modules/projects/ProjectsPage';
import { ProjectDetailPage } from './modules/projects/ProjectDetailPage';
import { ProgressUploadPage } from './modules/progress/ProgressUploadPage';
import { InvestorDashboardPage } from './modules/investor/InvestorDashboardPage';
import { QueriesPage } from './modules/queries/QueriesPage';

export const App = () => {
  return (
    <Routes>
      {/* Public routes - no layout */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected routes - with dashboard layout */}
      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <DashboardLayout>
              <DashboardPage />
            </DashboardLayout>
          </RequireAuth>
        }
      />
      <Route
        path="/projects"
        element={
          <RequireAuth>
            <DashboardLayout>
              <ProjectsPage />
            </DashboardLayout>
          </RequireAuth>
        }
      />
      <Route
        path="/projects/:id"
        element={
          <RequireAuth>
            <DashboardLayout>
              <ProjectDetailPage />
            </DashboardLayout>
          </RequireAuth>
        }
      />
      <Route
        path="/investor/dashboard"
        element={
          <RequireAuth requiredRoles={['INVESTOR']}>
            <DashboardLayout>
              <InvestorDashboardPage />
            </DashboardLayout>
          </RequireAuth>
        }
      />
      <Route
        path="/queries"
        element={
          <RequireAuth>
            <DashboardLayout>
              <QueriesPage />
            </DashboardLayout>
          </RequireAuth>
        }
      />
      <Route
        path="/progress/upload"
        element={
          <RequireAuth requiredRoles={['PROJECT_MANAGER', 'SITE_ENGINEER']}>
            <DashboardLayout>
              <ProgressUploadPage />
            </DashboardLayout>
          </RequireAuth>
        }
      />
    </Routes>
  );
};

