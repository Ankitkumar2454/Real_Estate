import { Route, Routes } from 'react-router-dom';

import { Layout } from './components/Layout';
import { RequireAuth } from './modules/auth/RequireAuth';
import { LoginPage } from './modules/auth/LoginPage';
import { RegisterPage } from './modules/auth/RegisterPage';
import { DashboardPage } from './modules/dashboard/DashboardPage';
import { ProjectsPage } from './modules/projects/ProjectsPage';
import { ProjectDetailPage } from './modules/projects/ProjectDetailPage';
import { ProgressUploadPage } from './modules/progress/ProgressUploadPage';
import { InvestorDashboardPage } from './modules/investor/InvestorDashboardPage';

export const App = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/projects"
          element={
            <RequireAuth>
              <ProjectsPage />
            </RequireAuth>
          }
        />
        <Route
          path="/projects/:id"
          element={
            <RequireAuth>
              <ProjectDetailPage />
            </RequireAuth>
          }
        />
        <Route
          path="/progress/upload"
          element={
            <RequireAuth requiredRoles={['PROJECT_MANAGER', 'SITE_ENGINEER']}>
              <ProgressUploadPage />
            </RequireAuth>
          }
        />
        <Route
          path="/investor/dashboard"
          element={
            <RequireAuth requiredRoles={['INVESTOR']}>
              <InvestorDashboardPage />
            </RequireAuth>
          }
        />
      </Routes>
    </Layout>
  );
};

