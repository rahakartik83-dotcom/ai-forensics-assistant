import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ForensicsProvider, useForensics } from './context/ForensicsContext';
import ErrorBoundary from './components/common/ErrorBoundary';
import ServerWakeupOverlay from './components/common/ServerWakeupOverlay';

// Layouts
import PublicLayout from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Analyze from './pages/Analyze';
import TextAnalyze from './pages/TextAnalyze';
import VideoAnalyze from './pages/VideoAnalyze';
import Results from './pages/Results';
import History from './pages/History';
import Report from './pages/Report';
import Settings from './pages/Settings';

// Helper to scroll window to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useForensics();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return children;
}

export default function App() {
  return (
    <ErrorBoundary>
      <ForensicsProvider>
        <BrowserRouter>
          <ScrollToTop />
          <ServerWakeupOverlay />
          <Routes>
            {/* Public Website Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>

            {/* Authenticated Dashboard / Forensic Suite Routes */}
            <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/analyze" element={<Analyze />} />
              <Route path="/text" element={<TextAnalyze />} />
              <Route path="/video" element={<VideoAnalyze />} />
              <Route path="/results" element={<Results />} />
              <Route path="/history" element={<History />} />
              <Route path="/report" element={<Report />} />
              <Route path="/settings" element={<Settings />} />
            </Route>

            {/* Catch-all fallback redirecting to Home */}
            <Route path="*" element={<Home />} />
          </Routes>
        </BrowserRouter>
      </ForensicsProvider>
    </ErrorBoundary>
  );
}


