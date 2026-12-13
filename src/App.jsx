import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';

import ToastContainer, { showToast } from './components/Toast';
import ErrorBoundary from './components/ErrorBoundary';
import CursorEffects from './components/CursorEffects';
import StudentNavbar from './components/StudentNavbar';
import WardenNavbar from './components/WardenNavbar';

import Landing from './pages/Landing';
import Features from './pages/Features';
import About from './pages/About';
import StudentPage from './pages/StudentPage';
import WardenPage from './pages/WardenPage';
import RoleSelection from './pages/RoleSelection';
import AuthPage from './pages/AuthPage';
import NotFound from './pages/NotFound';

import StudentDashboard from './pages/student/StudentDashboard';
import StudentComplaints from './pages/student/StudentComplaints';
import NewComplaint from './pages/student/NewComplaint';
import ComplaintDetails from './pages/student/ComplaintDetails';
import StudentAnnouncements from './pages/student/StudentAnnouncements';
import StudentProfile from './pages/student/StudentProfile';

import WardenDashboard from './pages/warden/WardenDashboard';
import WardenComplaints from './pages/warden/WardenComplaints';
import WardenComplaintReview from './pages/warden/WardenComplaintReview';
import WardenAnnouncements from './pages/warden/WardenAnnouncements';
import WardenStudents from './pages/warden/WardenStudents';
import WardenMaintenance from './pages/warden/WardenMaintenance';
import WardenProfile from './pages/warden/WardenProfile';

const NAVBARS = { student: StudentNavbar, warden: WardenNavbar };

// Only lets the signed-in user through if they have the right role.
//   - signed out        → that role's login page (and back here afterwards)
//   - signed in as the other role → their own dashboard
function RequireRole({ role, children }) {
  const { session, loading } = useAppContext();
  const location = useLocation();
  const wrongRole = Boolean(session) && session.role !== role;

  useEffect(() => {
    if (wrongRole) showToast(`That page is only for ${role}s. You were sent back to your dashboard.`, 'warning');
  }, [wrongRole, role]);

  if (loading) return <div className="page-loading"><span className="spinner" aria-label="Loading" /></div>;
  if (!session) return <Navigate to={`/${role}/login`} replace state={{ from: location.pathname }} />;
  if (wrongRole) return <Navigate to={`/${session.role}/dashboard`} replace />;

  const Navbar = NAVBARS[role];
  return (
    <div className="app-shell">
      <div className="lp-orbs" aria-hidden="true"><i></i><i></i><i></i></div>
      <Navbar />
      <main className="app-content" id="main-content">{children}</main>
    </div>
  );
}

// Each navigation change starts at the top of the page (unless it targets a #section).
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}

// Old /role/signin and /role/signup links still work.
function LegacyRoleRedirect() {
  const { mode } = useParams();
  return <Navigate to={mode === 'signup' ? '/register' : '/login'} replace />;
}

const student = (element) => <RequireRole role="student">{element}</RequireRole>;
const warden = (element) => <RequireRole role="warden">{element}</RequireRole>;

function AppRoutes() {
  return (
    <>
      <ToastContainer />
      <ScrollToTop />
      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/features" element={<Features />} />
          <Route path="/about" element={<About />} />
          <Route path="/student" element={<StudentPage />} />
          <Route path="/warden" element={<WardenPage />} />
          <Route path="/login" element={<RoleSelection mode="signin" />} />
          <Route path="/register" element={<RoleSelection mode="signup" />} />
          <Route path="/role/:mode" element={<LegacyRoleRedirect />} />
          <Route path="/student/login" element={<AuthPage />} />
          <Route path="/student/signup" element={<AuthPage />} />
          <Route path="/warden/login" element={<AuthPage />} />
          <Route path="/warden/signup" element={<AuthPage />} />

          <Route path="/student/dashboard" element={student(<StudentDashboard />)} />
          <Route path="/student/complaints" element={student(<StudentComplaints />)} />
          <Route path="/student/complaints/new" element={student(<NewComplaint />)} />
          <Route path="/student/complaints/:id" element={student(<ComplaintDetails />)} />
          <Route path="/student/announcements" element={student(<StudentAnnouncements />)} />
          <Route path="/student/profile" element={student(<StudentProfile />)} />

          <Route path="/warden/dashboard" element={warden(<WardenDashboard />)} />
          <Route path="/warden/complaints" element={warden(<WardenComplaints />)} />
          <Route path="/warden/complaints/:id" element={warden(<WardenComplaintReview />)} />
          <Route path="/warden/announcements" element={warden(<WardenAnnouncements />)} />
          <Route path="/warden/students" element={warden(<WardenStudents />)} />
          <Route path="/warden/maintenance" element={warden(<WardenMaintenance />)} />
          <Route path="/warden/profile" element={warden(<WardenProfile />)} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </ErrorBoundary>
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <CursorEffects />
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
