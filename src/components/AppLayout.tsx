
import {
  NavLink,
  Outlet,
  useNavigate,
} from "react-router";

import { useAuth } from "../auth/AuthContext";

import type { UserRole } from "../types/auth";


interface NavigationItem {
  label: string;
  path: string;
  allowedRoles: UserRole[];
}


const navigation: NavigationItem[] = [

  {
    label: "Warehouse Map",
    path: "/warehouse",
    allowedRoles: ["ADMIN", "AUDITOR", "TECHNICIAN"],
  },

  {
    label: "Dashboard",
    path: "/dashboard",
    allowedRoles: ["ADMIN", "AUDITOR"],
  },

  {
    label: "Shuttle",
    path: "/shuttle",
    allowedRoles: ["ADMIN", "AUDITOR", "TECHNICIAN"],
  },

  {
    label: "User Management",
    path: "/users",
    allowedRoles: ["ADMIN"],
  },

];


function getRoleLabel(role: UserRole): string {

  const labels: Record<UserRole, string> = {
    ADMIN: "Administrator",
    AUDITOR: "Auditor",
    TECHNICIAN: "Technician",
  };

  return labels[role];
}


export default function AppLayout() {

  const { user, logout } = useAuth();

  const navigate = useNavigate();


  const visibleNavigation = navigation.filter(
    item => user && item.allowedRoles.includes(user.role)
  );


  function handleLogout() {

    logout();

    navigate("/login", {
      replace: true,
    });
  }


  if (!user) {
    return null;
  }


  return (

    <div className="app-shell">

      <aside className="sidebar">

        <div className="sidebar-brand">

          <div className="brand-icon">W</div>

          <div>
            <h2>Warehouse</h2>
            <span>Management System</span>
          </div>

        </div>


        <nav className="sidebar-navigation">

          <p className="nav-heading">
            WORKSPACE
          </p>

          {visibleNavigation.map(item => (

            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                isActive
                  ? "nav-link active"
                  : "nav-link"
              }
            >
              {item.label}
            </NavLink>

          ))}

        </nav>


        <div className="sidebar-footer">
          <span>Warehouse Assessment</span>
        </div>

      </aside>


      <div className="main-area">

        <header className="topbar">

          <div>
            <span className="topbar-label">
              Logged in as
            </span>

            <strong>{user.username}</strong>
          </div>


          <div className="user-actions">

            <span className="role-badge">
              {getRoleLabel(user.role)}
            </span>

            <button
              type="button"
              className="logout-button"
              onClick={handleLogout}
            >
              Logout
            </button>

          </div>

        </header>


        <main className="page-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
}
