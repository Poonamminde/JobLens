import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import JobTrackerPage from './pages/JobTrackerPage';
import JobDetailPage from './pages/JobDetailPage';
import AtsScorePage from './pages/AtsScorePage';
import ResumeBuilderPage from './pages/ResumeBuilderPage';
import ProfilePage from './pages/ProfilePage';
import CompanyProfilePage from './pages/CompanyProfilePage';
import JobPostsPage from './pages/JobPostsPage';
import JobPostDetailPage from './pages/JobPostDetailPage';
import RecruiterApplicationsPage from './pages/RecruiterApplicationsPage';

function RootRedirect() {
  const { user, isAuthenticated, isLoading } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role === 'recruiter' || user.role === 'company_admin') {
    return <Navigate to="/dashboard" replace />;
  }
  return <Navigate to="/jobs" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* All Authenticated Features wrapped with modern Sidebar AppLayout */}
          <Route element={<ProtectedRoute allowedRoles={['user', 'recruiter', 'company_admin']} />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/jobs" element={<JobPostsPage />} />
              <Route path="/jobs/:id" element={<JobPostDetailPage />} />

              {/* Job Seeker routes */}
              <Route element={<ProtectedRoute allowedRoles={['user']} />}>
                <Route path="/tracker" element={<JobTrackerPage />} />
                <Route path="/job-tracker" element={<Navigate to="/tracker" replace />} />
                <Route path="/tracker/:id" element={<JobDetailPage />} />
                <Route path="/ats" element={<AtsScorePage />} />
                <Route path="/resume-builder" element={<ResumeBuilderPage />} />
              </Route>

              {/* Recruiter & Company Admin routes */}
              <Route element={<ProtectedRoute allowedRoles={['recruiter', 'company_admin']} />}>
                <Route path="/recruiter/applications" element={<RecruiterApplicationsPage />} />
                <Route path="/recruiter/jobs/:jobId/applications" element={<RecruiterApplicationsPage />} />
              </Route>

              {/* Company Admin routes */}
              <Route element={<ProtectedRoute allowedRoles={['company_admin']} />}>
                <Route path="/company-profile" element={<CompanyProfilePage />} />
              </Route>
            </Route>
          </Route>

          {/* Default redirect: candidates land on Explore Jobs, recruiters on Dashboard, guests on Login */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
