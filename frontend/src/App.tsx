import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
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

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Job Seeker (User) only routes */}
          <Route element={<ProtectedRoute allowedRoles={['user']} />}>
            <Route path="/tracker" element={<JobTrackerPage />} />
            <Route path="/job-tracker" element={<Navigate to="/tracker" replace />} />
            <Route path="/tracker/:id" element={<JobDetailPage />} />
            <Route path="/resume-builder" element={<ResumeBuilderPage />} />
          </Route>

          {/* Shared authenticated routes (role-aware) */}
          <Route element={<ProtectedRoute allowedRoles={['user', 'recruiter', 'company_admin']} />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/ats" element={<AtsScorePage />} />
            <Route path="/jobs" element={<JobPostsPage />} />
            <Route path="/jobs/:id" element={<JobPostDetailPage />} />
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

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
