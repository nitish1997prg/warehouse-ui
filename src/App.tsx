
import {
  Navigate,
  Route,
  Routes,
} from "react-router";

import LoginPage from "./pages/LoginPage";
import PlaceholderPage from "./pages/PlaceholderPage";

import ProtectedRoute from "./auth/ProtectedRoute";
import AppLayout from "./components/AppLayout";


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
          element={
            <PlaceholderPage
              title="Warehouse Map"
              description="Inspect warehouse locations and pallet placement."
            />
          }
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
              <PlaceholderPage
                title="Auditor Dashboard"
                description="Inspect occupancy statistics and historical warehouse data."
              />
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
