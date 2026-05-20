import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { AppShell } from "./components/layout/AppShell";
import { DashboardPage } from "./pages/DashboardPage";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { TasksPage } from "./pages/TasksPage";
import { HoursPage } from "./pages/HoursPage";
import { KnowledgeBasePage } from "./pages/KnowledgeBasePage";
import { ReportsPage } from "./pages/ReportsPage";
import { RegisterPage } from "./pages/RegisterPage";
import { getCurrentUser } from "./services/auth";
import { useAuthStore } from "./stores/authStore";

export function App() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const isReady = useAuthStore((state) => state.isReady);
  const restoreSession = useAuthStore((state) => state.restoreSession);
  const logout = useAuthStore((state) => state.logout);
  const markReady = useAuthStore((state) => state.markReady);

  useEffect(() => {
    let isMounted = true;

    async function bootstrapAuth() {
      if (!accessToken) {
        if (isMounted) {
          markReady();
        }
        return;
      }

      try {
        const user = await getCurrentUser();
        if (isMounted) {
          restoreSession(user, accessToken);
        }
      } catch {
        if (isMounted) {
          logout();
        }
      }
    }

    if (!isReady) {
      void bootstrapAuth();
    }

    return () => {
      isMounted = false;
    };
  }, [accessToken, isReady, logout, markReady, restoreSession]);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="hours" element={<HoursPage />} />
        <Route path="knowledge" element={<KnowledgeBasePage />} />
        <Route path="reports" element={<ReportsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
