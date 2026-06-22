import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import Consistency from "./pages/Consistency";
import Layout from "./components/Layout";

import { useTheme } from "./context/ThemeContext";
import ProtectedRoute from "./components/ProtectedRoute";
import UserMapping from "./pages/UserMapping";

import ForgotPassword from "./pages/ForgotPassword"
import ResetPassword from "./pages/ResetPassword"

import Subscription from "./pages/Subscription";
function App() {
  const { darkMode } = useTheme();

  return (
    <div className={darkMode ? "dark-theme" : "light-theme"}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>

              <Layout>
                <Dashboard />

              </Layout>
              </ProtectedRoute>

            }
          />

          <Route
            path="/upload"
            element={
              <ProtectedRoute>
                <Layout>
                  <Upload />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/consistency"
            element={
              <ProtectedRoute>
                <Layout>
                  <Consistency />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/user-mapping"
            element={
              <ProtectedRoute>
                <Layout>
                  <UserMapping />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/forgot-password"
            element={<ForgotPassword />}
          />

          <Route
            path="/reset-password"
            element={<ResetPassword />}
          />

          <Route
            path="/subscription"
            element={
              <ProtectedRoute>
                <Layout>
                  <Subscription />
                </Layout>
              </ProtectedRoute>
            }
          />
          
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;