import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import ErrorBoundary from './components/ErrorBoundary';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import NewSession from './pages/NewSession';
import SessionView from './pages/SessionView';
import Sessions from './pages/Sessions';
import AttendancePage from './pages/AttendancePage';
import MyAttendance from './pages/MyAttendance';
import ClassroomsPage from './pages/ClassroomsPage';
import Profile from './pages/Profile';

const AppLayout = ({ children }) => {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <ErrorBoundary>{children}</ErrorBoundary>
      </main>
    </div>
  );
};


const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Landing />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />

      {/* Protected — any authenticated */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <AppLayout><Dashboard /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <AppLayout><Profile /></AppLayout>
        </ProtectedRoute>
      } />
      {/* Instructor only — must be before /sessions/:id */}
      <Route path="/sessions/new" element={
        <ProtectedRoute roles={['instructor']}>
          <AppLayout><NewSession /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/sessions" element={
        <ProtectedRoute>
          <AppLayout><Sessions /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/sessions/:id" element={
        <ProtectedRoute>
          <AppLayout><SessionView /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/my-attendance" element={
        <ProtectedRoute roles={['student']}>
          <AppLayout><MyAttendance /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/classrooms" element={
        <ProtectedRoute roles={['instructor']}>
          <AppLayout><ClassroomsPage /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/attendance" element={
        <ProtectedRoute roles={['instructor']}>
          <AppLayout><AttendancePage /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              fontSize: '0.875rem',
              fontFamily: 'Inter, sans-serif',
            },
            success: { iconTheme: { primary: '#10b981', secondary: 'white' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: 'white' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
