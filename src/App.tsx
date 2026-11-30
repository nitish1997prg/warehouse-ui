
import {
  Navigate,
  Route,
  Routes,
} from "react-router";

import LoginPage from "./pages/LoginPage";

import ProtectedRoute from "./auth/ProtectedRoute";
import AppLayout from "./components/AppLayout";

import WarehousePage from "./pages/WarehousePage";
import DashboardPage from "./pages/DashboardPage";
import ShuttlePage from "./pages/ShuttlePage";
import UserManagementPage from "./pages/UserManagementPage";


export default function App() {

  return (

    <Routes>

      {/* Public route */}

      <Route
        path="/login"
        element={<LoginPage />}
      />


      {/* All authenticated users */}

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >

        <Route
          index
          element={
            <Navigate to="/warehouse" replace />
          }
        />
  

        <Route
          path="warehouse"
          element={<WarehousePage />}
        />


        <Route
          path="shuttle"
          element={<ShuttlePage />}
        />


        {/* Admin and Auditor */}

        <Route
            path="dashboard"
            element={
              <ProtectedRoute
                allowedRoles={["ADMIN", "AUDITOR"]}
              >
                <DashboardPage />
              </ProtectedRoute>
            }
          />


        {/* Admin only */}

        <Route
          path="users"
          element={
            <ProtectedRoute
              allowedRoles={["ADMIN"]}
            >
              <UserManagementPage />
            </ProtectedRoute>
          }
        />

      </Route>


      <Route
        path="*"
        element={<Navigate to="/warehouse" replace />}
      />

    </Routes>
  );
}
