import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { TaskProvider } from './context/TaskContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OverviewPage from './pages/OverviewPage';
import TasksPage from './pages/TasksPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <BrowserRouter>
          <ToastProvider>
            <AuthProvider>
              <TaskProvider>
                <Routes>
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />

                  <Route element={<ProtectedRoute />}>
                    <Route element={<AppLayout />}>
                      <Route path="/" element={<OverviewPage />} />
                      <Route
                        path="/tasks"
                        element={<TasksPage viewMode="" initialWorkspaceMode="list" />}
                      />
                      <Route
                        path="/today"
                        element={<TasksPage viewMode="today" initialWorkspaceMode="list" />}
                      />
                      <Route
                        path="/upcoming"
                        element={<TasksPage viewMode="upcoming" initialWorkspaceMode="list" />}
                      />
                      <Route
                        path="/completed"
                        element={<TasksPage viewMode="completed" initialWorkspaceMode="list" />}
                      />
                      <Route
                        path="/calendar"
                        element={<TasksPage viewMode="calendar" initialWorkspaceMode="calendar" />}
                      />
                      <Route path="/analytics" element={<AnalyticsPage />} />
                      <Route path="/settings" element={<SettingsPage />} />
                    </Route>
                  </Route>

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </TaskProvider>
            </AuthProvider>
          </ToastProvider>
        </BrowserRouter>
      </ThemeProvider>
    </MotionConfig>
  );
}
