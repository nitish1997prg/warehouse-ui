
import {
  Navigate,
  Route,
  Routes,
} from "react-router";

import LoginPage from "./pages/LoginPage";
import PlaceholderPage from "./pages/PlaceholderPage";

import ProtectedRoute from "./auth/ProtectedRoute";
import AppLayout from "./components/AppLayout";

import WarehousePage from "./pages/WarehousePage";
import DashboardPage from "./pages/DashboardPage";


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
          element={
            <PlaceholderPage
              title="Shuttle Status"
              description="View shuttle identification, status and battery information."
            />
          }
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
              <PlaceholderPage
                title="User Management"
                description="Create users, assign roles and manage account access."
              />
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
