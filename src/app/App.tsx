import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../lib/auth-context";
import { AppLayout } from "../components/layout/app-layout";
import { RequireAuth, RedirectIfAuthenticated } from "./auth-guards";
import DashboardPage from "../features/dashboard/dashboard-page";
import LearningPage from "../features/learning/learning-page";
import PromptLibraryPage from "../features/prompt-library/prompt-library-page";
import MyPromptsPage from "../features/my-prompts/my-prompts-page";
import FavoritesPage from "../features/favorites/favorites-page";
import LoginPage from "../features/auth/login-page";
import RegisterPage from "../features/auth/register-page";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<RequireAuth />}>
            <Route
              element={
                <AppLayout>
                  <Outlet />
                </AppLayout>
              }
            >
              <Route path="/" element={<DashboardPage />} />
              <Route path="/learning" element={<LearningPage />} />
              <Route path="/prompts" element={<PromptLibraryPage />} />
              <Route path="/my-prompts" element={<MyPromptsPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
            </Route>
          </Route>
          <Route element={<RedirectIfAuthenticated />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
