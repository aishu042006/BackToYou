import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { PublicLayout } from './layouts/PublicLayout';
import { AuthPage } from './pages/AuthPage';
import { LandingDashboardPage } from './pages/LandingDashboardPage';
import { LostInitialReportPage } from './pages/LostInitialReportPage';
import { SelectIntentPage } from './pages/SelectIntentPage';
import { UserDashboardPage } from './pages/UserDashboardPage';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <AuthProvider>
          <ToastProvider>
            <BrowserRouter>
              <Routes>
                <Route
                  path="/"
                  element={
                    <PublicLayout>
                      <LandingDashboardPage />
                    </PublicLayout>
                  }
                />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/dashboard" element={<UserDashboardPage />} />
                <Route
                  path="/select"
                  element={
                    <PublicLayout>
                      <SelectIntentPage />
                    </PublicLayout>
                  }
                />
                <Route
                  path="/report/lost"
                  element={
                    <PublicLayout>
                      <LostInitialReportPage />
                    </PublicLayout>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </ToastProvider>
        </AuthProvider>
      </AppProvider>
    </MotionConfig>
  );
}

export default App;
