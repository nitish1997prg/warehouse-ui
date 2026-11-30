
import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import { apiRequest } from "../api/client";

import type {
  ManagedUser,
  CreateUserRequest,
} from "../types/management";


type AssignableRole = "AUDITOR" | "TECHNICIAN";

type RoleDrafts = Record<number, AssignableRole>;


const initialCreateForm = {
  username: "",
  email: "",
  first_name: "",
  last_name: "",
  password: "",
  role: "TECHNICIAN" as AssignableRole,
};


export default function UserManagementPage() {

  const [users, setUsers] = useState<ManagedUser[]>([]);

  const [roleDrafts, setRoleDrafts] = useState<RoleDrafts>({});

  const [loading, setLoading] = useState(true);

  const [creating, setCreating] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [refreshVersion, setRefreshVersion] = useState(0);


  const [form, setForm] = useState(initialCreateForm);


  const [resetTarget, setResetTarget] =
    useState<ManagedUser | null>(null);

  const [newPassword, setNewPassword] = useState("");

  const [resetting, setResetting] = useState(false);


  // Fetch users whenever the page is refreshed or
  // an administrative operation succeeds.
  useEffect(() => {

    let active = true;

    const controller = new AbortController();


    async function fetchUsers() {

      try {

        const response = await apiRequest<ManagedUser[]>(
          "/api/users/",
          {
            signal: controller.signal,
          }
        );


        if (!Array.isArray(response)) {
          throw new Error("Invalid user list response.");
        }


        if (active) {

          setUsers(response);

          const drafts: RoleDrafts = {};

          response.forEach(user => {

            if (user.role !== "ADMIN") {
              drafts[user.id] = user.role;
            }

          });

          setRoleDrafts(drafts);

          setError("");
        }

      } catch (err) {

        if (
          active &&
          !(err instanceof DOMException &&
            err.name === "AbortError")
        ) {

          setError(
            err instanceof Error
              ? err.message
              : "Unable to retrieve users."
          );

        }

      } finally {

        if (active) {
          setLoading(false);
        }

      }

    }


    void fetchUsers();


    return () => {

      active = false;

      controller.abort();

    };

  }, [refreshVersion]);


  function refreshUsers() {
    setRefreshVersion(previous => previous + 1);
  }


  function showSuccess(message: string) {

    setSuccess(message);
    setError("");

  }


  function showError(message: string) {

    setError(message);
    setSuccess("");

  }


    function handleFormChange<
    K extends keyof typeof initialCreateForm
    >(
        field: K,
        value: (typeof initialCreateForm)[K]
        ) {
        setForm(previous => ({
            ...previous,
            [field]: value,
        }));
    }


  // Create a new Auditor or Technician.
  async function handleCreateUser(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    setCreating(true);

    setError("");
    setSuccess("");

    try {

      const payload: CreateUserRequest = {
        username: form.username.trim(),
        email: form.email.trim(),
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        password: form.password,
        role: form.role,
      };


      await apiRequest<ManagedUser>(
        "/api/users/",
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );


      setForm(initialCreateForm);

      showSuccess(
        `User ${payload.username} created successfully.`
      );

      refreshUsers();

    } catch (err) {

      showError(
        err instanceof Error
          ? err.message
          : "Unable to create user."
      );

    } finally {

      setCreating(false);

    }

  }


  // Save role changes.
  async function handleRoleUpdate(user: ManagedUser) {

    const role = roleDrafts[user.id];

    if (
      !role ||
      role === user.role ||
      user.role === "ADMIN"
    ) {
      return;
    }

    setError("");
    setSuccess("");

    try {

      await apiRequest(
        `/api/users/${user.id}/`,
        {
          method: "PATCH",
          body: JSON.stringify({
            role,
          }),
        }
      );

      showSuccess(
        `Role updated for ${user.username}.`
      );

      refreshUsers();

    } catch (err) {

      showError(
        err instanceof Error
          ? err.message
          : "Unable to update user role."
      );

    }

  }


  // Deactivate an account.
  async function handleDeactivate(user: ManagedUser) {

    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${user.username}?`
    );

    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");

    try {

      await apiRequest(
        `/api/users/${user.id}/`,
        {
          method: "DELETE",
        }
      );

      showSuccess(
        `Access deactivated for ${user.username}.`
      );

      refreshUsers();

    } catch (err) {

      showError(
        err instanceof Error
          ? err.message
          : "Unable to deactivate user."
      );

    }

  }


  // Reactivate an inactive account.
  async function handleReactivate(user: ManagedUser) {

    setError("");
    setSuccess("");

    try {

      await apiRequest(
        `/api/users/${user.id}/`,
        {
          method: "PATCH",
          body: JSON.stringify({
            is_active: true,
          }),
        }
      );

      showSuccess(
        `${user.username} has been reactivated.`
      );

      refreshUsers();

    } catch (err) {

      showError(
        err instanceof Error
          ? err.message
          : "Unable to reactivate user."
      );

    }

  }


  // Open the password reset dialog.
  function openPasswordReset(user: ManagedUser) {

    setResetTarget(user);

    setNewPassword("");

    setError("");
    setSuccess("");

  }


  // Reset the selected user's password.
  async function handlePasswordReset(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (!resetTarget) {
      return;
    }

    setResetting(true);

    setError("");
    setSuccess("");

    try {

      await apiRequest(
        `/api/users/${resetTarget.id}/set-password/`,
        {
          method: "POST",
          body: JSON.stringify({
            new_password: newPassword,
          }),
        }
      );

      const username = resetTarget.username;

      setResetTarget(null);

      setNewPassword("");

      showSuccess(
        `Password reset successfully for ${username}.`
      );

    } catch (err) {

      showError(
        err instanceof Error
          ? err.message
          : "Unable to reset password."
      );

    } finally {

      setResetting(false);

    }

  }


  if (loading) {

    return (
      <div className="management-loading">
        Loading user accounts...
      </div>
    );

  }


  return (

    <section className="management-page">


      {/* Header */}

      <div className="management-header">

        <div>

          <span className="section-label">
            ADMINISTRATION
          </span>

          <h1>User Management</h1>

          <p>
            Manage warehouse users, roles and account access.
          </p>

        </div>


        <button
          type="button"
          className="refresh-button"
          onClick={refreshUsers}
        >
          Refresh users
        </button>

      </div>


      {/* Notifications */}

      {error && (
        <div className="management-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="management-success" role="status">
          {success}
        </div>
      )}


      {/* Create user */}

      <section className="management-card">

        <div className="management-section-heading">

          <h2>Create user</h2>

          <span>Admin only</span>

        </div>


        <form
          className="create-user-form"
          onSubmit={handleCreateUser}
        >

          <div className="form-field">

            <label htmlFor="new-username">
              Username
            </label>

            <input
              id="new-username"
              type="text"
              value={form.username}
              onChange={e =>
                handleFormChange("username", e.target.value)
              }
              maxLength={150}
              required
              autoComplete="off"
            />

          </div>


          <div className="form-field">

            <label htmlFor="new-email">
              Email
            </label>

            <input
              id="new-email"
              type="email"
              value={form.email}
              onChange={e =>
                handleFormChange("email", e.target.value)
              }
            />

          </div>


          <div className="form-field">

            <label htmlFor="new-first-name">
              First name
            </label>

            <input
              id="new-first-name"
              type="text"
              value={form.first_name}
              onChange={e =>
                handleFormChange("first_name", e.target.value)
              }
            />

          </div>


          <div className="form-field">

            <label htmlFor="new-last-name">
              Last name
            </label>

            <input
              id="new-last-name"
              type="text"
              value={form.last_name}
              onChange={e =>
                handleFormChange("last_name", e.target.value)
              }
            />

          </div>


          <div className="form-field">

            <label htmlFor="new-password">
              Initial password
            </label>

            <input
              id="new-password"
              type="password"
              value={form.password}
              onChange={e =>
                handleFormChange("password", e.target.value)
              }
              autoComplete="new-password"
              required
            />

          </div>


          <div className="form-field">

            <label htmlFor="new-role">
              Role
            </label>

            <select
              id="new-role"
              value={form.role}
              onChange={e =>
                handleFormChange(
                  "role",
                  e.target.value as AssignableRole
                )
              }
            >
              <option value="TECHNICIAN">Technician</option>
              <option value="AUDITOR">Auditor</option>
            </select>

          </div>


          <div className="create-user-actions">

            <button
              type="submit"
              className="primary-button"
              disabled={creating}
            >
              {creating ? "Creating..." : "Create user"}
            </button>

          </div>

        </form>

      </section>


      {/* Existing user list */}

      <section className="management-card">

        <div className="management-section-heading">

          <h2>Existing users</h2>

          <span>{users.length} accounts</span>

        </div>


        <div className="users-table-wrapper">

          <table className="users-table">

            <thead>

              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Account status</th>
                <th>Actions</th>
              </tr>

            </thead>


            <tbody>

              {users.map(user => (

                <tr key={user.id}>

                  <td>

                    <strong>{user.username}</strong>

                    {(user.first_name || user.last_name) && (
                      <span className="user-full-name">
                        {[user.first_name, user.last_name]
                          .filter(Boolean)
                          .join(" ")}
                      </span>
                    )}

                  </td>


                  <td>
                    {user.email || "—"}
                  </td>


                  <td>

                    {user.role === "ADMIN" ? (

                      <span className="admin-role-label">
                        ADMIN
                      </span>

                    ) : (

                      <select
                        className="role-select"
                        value={roleDrafts[user.id] ?? user.role}
                        onChange={e =>
                          setRoleDrafts(previous => ({
                            ...previous,
                            [user.id]:
                              e.target.value as AssignableRole,
                          }))
                        }
                        aria-label={`Role for ${user.username}`}
                      >

                        <option value="AUDITOR">
                          Auditor
                        </option>

                        <option value="TECHNICIAN">
                          Technician
                        </option>

                      </select>

                    )}

                  </td>


                  <td>

                    <span
                      className={
                        user.is_active
                          ? "account-status active"
                          : "account-status inactive"
                      }
                    >
                      {user.is_active ? "Active" : "Inactive"}
                    </span>

                  </td>


                  <td>

                    <div className="user-row-actions">


                      {user.role !== "ADMIN" && (

                        <button
                          type="button"
                          className="small-action-button"
                          disabled={
                            !user.is_active ||
                            roleDrafts[user.id] === user.role
                          }
                          onClick={() => handleRoleUpdate(user)}
                        >
                          Save role
                        </button>

                      )}


                      <button
                        type="button"
                        className="small-action-button"
                        onClick={() => openPasswordReset(user)}
                      >
                        Reset password
                      </button>


                      {user.role !== "ADMIN" && (

                        user.is_active ? (

                          <button
                            type="button"
                            className="small-action-button danger-text"
                            onClick={() => handleDeactivate(user)}
                          >
                            Deactivate
                          </button>

                        ) : (

                          <button
                            type="button"
                            className="small-action-button success-text"
                            onClick={() => handleReactivate(user)}
                          >
                            Reactivate
                          </button>

                        )

                      )}


                      {user.role === "ADMIN" && (

                        <span className="protected-account">
                          Protected account
                        </span>

                      )}

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {users.length === 0 && (
          <div className="dashboard-empty-state">
            No users found.
          </div>
        )}

      </section>


      {/* Password reset dialog */}

      {resetTarget && (

        <div className="modal-backdrop">

          <section
            className="operation-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-password-heading"
          >

            <div className="modal-header">

              <div>

                <h2 id="reset-password-heading">
                  Reset password
                </h2>

                <p>
                  Set a new password for {resetTarget.username}.
                </p>

              </div>


              <button
                type="button"
                className="modal-close"
                onClick={() => setResetTarget(null)}
                disabled={resetting}
                aria-label="Close dialog"
              >
                ×
              </button>

            </div>


            <form onSubmit={handlePasswordReset}>

              <div className="form-field">

                <label htmlFor="reset-password">
                  New password
                </label>

                <input
                  id="reset-password"
                  type="password"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />

              </div>


              <div className="modal-actions">

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setResetTarget(null)}
                  disabled={resetting}
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="primary-button"
                  disabled={resetting}
                >
                  {resetting ? "Resetting..." : "Reset password"}
                </button>

              </div>

            </form>

          </section>

        </div>

      )}

    </section>

  );

}
