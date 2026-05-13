import { Routes, Route } from 'react-router-dom';

import AppShell from './components/layout/AppShell';
import PublicLayout from './components/layout/PublicLayout';

import LoginPage from './features/auth/LoginPage';
import ChatPage from './features/chat/ChatPage';
import ProfilePage from './features/profile/ProfilePage';

import RecommendationsPage from './features/recommendations/RecommendationsPage';
import RequirementsPage from './features/requirements/RequirementsPage';
import AppointmentsPage from './features/appointments/AppointmentsPage';

import AdvisorDashboardPage from './features/advisor/AdvisorDashboardPage';
import AdvisorStudentDetailPage from './features/advisor/AdvisorStudentDetailPage';
import ProtectedRoute from './routes/ProtectedRoute';
import PublicRoute from './routes/PublicRoute';

import NotFound from './components/common/NotFound';
import LandingPage from './features/public/LandingPage';
import AnalyticsDashboardPage from './features/analytics/AnalyticsDashboardPage';
import FeedbackPage from './features/feedback/FeedbackPage';
import { Toaster } from 'react-hot-toast';

const App = () => {
  return (
    <>

      <Routes>

        {/* Public Routes */}
        <Route element={<PublicLayout />}>

          <Route
            path="/"
            element={<LandingPage />}
          />

          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />

        </Route>

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>

          <Route element={<AppShell />}>

            {/* Common Protected */}
            <Route
              path="/chat"
              element={<ChatPage />}
            />

            <Route
              path="/profile"
              element={<ProfilePage />}
            />

            {/* Student Routes */}
            <Route
              element={
                <ProtectedRoute
                  allowedRoles={['student']}
                />
              }
            >
              <Route
                path="/analytics"
                element={<AnalyticsDashboardPage />}
              />
              <Route
                path="/recommendations"
                element={<RecommendationsPage />}
              />

              <Route
                path="/requirements"
                element={<RequirementsPage />}
              />

              <Route
                path="/appointments"
                element={<AppointmentsPage />}
              />

              <Route
                path="/feedback"
                element={<FeedbackPage/>}
              />

            </Route>

            {/* Advisor Routes */}
            <Route
              element={
                <ProtectedRoute
                  allowedRoles={['advisor']}
                />
              }
            >


              <Route
                path="/advisor/students"
                element={<AdvisorDashboardPage />}
              />

              <Route
                path="/advisor/students/:studentId"
                element={<AdvisorStudentDetailPage />}
              />

            </Route>

          </Route>

        </Route>

        {/* Fallback */}
        <Route
          path="*"
          element={<NotFound />}
        />

      </Routes>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#111111',
            color: '#ffffff',
            border: '1px solid #2a2a2a',
            borderRadius: '14px'
          }
        }}
      />

    </>
  );
};

export default App;