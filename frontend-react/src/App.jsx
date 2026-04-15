import { Routes, Route, Navigate, Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import AvailableExams from './pages/AvailableExams';
import ExamInstructions from './pages/ExamInstructions';
import ExamPage from './pages/ExamPage';
import ResultPage from './pages/ResultPage';
import FacultyDashboard from './pages/FacultyDashboard';
import ManageQuestions from './pages/ManageQuestions';
import CreateExam from './pages/CreateExam';
import AdminDashboard from './pages/AdminDashboard';
import ManageStudents from './pages/ManageStudents';
import ProctoringReport from './pages/ProctoringReport';
import FacultyLiveMonitoring from './pages/FacultyLiveMonitoring';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-page"><div className="spinner" /><p>Loading...</p></div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
}

function VerifyRedirectToTake() {
  const { examId } = useParams();
  return <Navigate to={`/student/exam/${examId}/take`} replace />;
}

import { useLocation } from 'react-router-dom';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Hide Navbar completely during an active exam to enforce lockdown UI
  if (location.pathname.includes('/take')) {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const getDashboardPath = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'STUDENT': return '/student/dashboard';
      case 'FACULTY': return '/faculty/dashboard';
      case 'ADMIN': return '/admin/dashboard';
      default: return '/';
    }
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <div className="logo-icon">🛡️</div>
        ExamProctor AI
      </Link>
      <div className="navbar-links">
        {!user ? (
          <>
            <Link to="/">Home</Link>
            <Link to="/login" className="btn btn-primary btn-sm">Login</Link>
            <Link to="/register" className="btn btn-secondary btn-sm">Register</Link>
          </>
        ) : (
          <>
            <Link to={getDashboardPath()}>Dashboard</Link>
            <div className="user-badge">
              {user.fullName}
              <span className="role-tag">{user.role}</span>
            </div>
            <button onClick={handleLogout} className="btn btn-secondary btn-sm">Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student Routes */}
        <Route path="/student/dashboard" element={<ProtectedRoute roles={['STUDENT']}><StudentDashboard /></ProtectedRoute>} />
        <Route path="/student/exams" element={<ProtectedRoute roles={['STUDENT']}><AvailableExams /></ProtectedRoute>} />
        <Route path="/student/exam/:examId/instructions" element={<ProtectedRoute roles={['STUDENT']}><ExamInstructions /></ProtectedRoute>} />
        <Route path="/student/exam/:examId/verify" element={<ProtectedRoute roles={['STUDENT']}><VerifyRedirectToTake /></ProtectedRoute>} />
        <Route path="/student/exam/:examId/take" element={<ProtectedRoute roles={['STUDENT']}><ExamPage /></ProtectedRoute>} />
        <Route path="/student/result/:attemptId" element={<ProtectedRoute roles={['STUDENT']}><ResultPage /></ProtectedRoute>} />

        {/* Faculty Routes */}
        <Route path="/faculty/dashboard" element={<ProtectedRoute roles={['FACULTY', 'ADMIN']}><FacultyDashboard /></ProtectedRoute>} />
        <Route path="/faculty/questions" element={<ProtectedRoute roles={['FACULTY', 'ADMIN']}><ManageQuestions /></ProtectedRoute>} />
        <Route path="/faculty/create-exam" element={<ProtectedRoute roles={['FACULTY', 'ADMIN']}><CreateExam /></ProtectedRoute>} />
        <Route path="/faculty/live-monitoring" element={<ProtectedRoute roles={['FACULTY', 'ADMIN']}><FacultyLiveMonitoring /></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/students" element={<ProtectedRoute roles={['ADMIN']}><ManageStudents /></ProtectedRoute>} />
        <Route path="/admin/proctoring/:attemptId" element={<ProtectedRoute roles={['FACULTY', 'ADMIN']}><ProctoringReport /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}
