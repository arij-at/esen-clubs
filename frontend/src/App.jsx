import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import PublicLayout from './components/layout/PublicLayout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import HomePage from './pages/public/HomePage';
import EventsPage from './pages/public/EventsPage';
import EventDetailsPage from './pages/public/EventDetailsPage';
import ClubsPage from './pages/public/ClubsPage';
import ClubDetailsPage from './pages/public/ClubDetailsPage';
import DashboardPage from './pages/student/DashboardPage';
import NotificationsPage from './pages/student/NotificationsPage';
import LeaderLayout from './components/layout/LeaderLayout';
import LeaderDashboardPage from './pages/leader/LeaderDashboardPage';
import LeaderClubPage from './pages/leader/LeaderClubPage';
import LeaderEventCreatePage from './pages/leader/LeaderEventCreatePage';
import LeaderEventEditPage from './pages/leader/LeaderEventEditPage';
import LeaderEventsPage from './pages/leader/LeaderEventsPage';
import LeaderParticipantsPage from './pages/leader/LeaderParticipantsPage';

function RequireAuth({ children, role }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="container"><div className="empty">Chargement…</div></div>;
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'leader' ? '/leader' : '/dashboard'} replace />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:id" element={<EventDetailsPage />} />
        <Route path="/clubs" element={<ClubsPage />} />
        <Route path="/clubs/:id" element={<ClubDetailsPage />} />
        <Route
          path="/dashboard"
          element={<RequireAuth role="student"><DashboardPage /></RequireAuth>}
        />
        <Route
          path="/notifications"
          element={<RequireAuth><NotificationsPage /></RequireAuth>}
        />
      </Route>

      <Route
        path="/leader"
        element={
          <RequireAuth role="leader">
            <LeaderLayout />
          </RequireAuth>
        }
      >
        <Route index element={<LeaderDashboardPage />} />
        <Route path="club" element={<LeaderClubPage />} />
        <Route path="events" element={<LeaderEventsPage />} />
        <Route path="events/new" element={<LeaderEventCreatePage />} />
        <Route path="events/:id/edit" element={<LeaderEventEditPage />} />
        <Route path="events/:id/participants" element={<LeaderParticipantsPage />} />
      </Route>

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
