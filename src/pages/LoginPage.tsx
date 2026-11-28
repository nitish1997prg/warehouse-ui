
import { useState, type FormEvent } from "react";

import {
  useLocation,
  useNavigate,
} from "react-router";

import { useAuth } from "../auth/AuthContext";


export default function LoginPage() {

  const { login } = useAuth();

  const navigate = useNavigate();

  const location = useLocation();


  const [username, setUsername] = useState("");

  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  const [submitting, setSubmitting] = useState(false);


  const returnTo = (
    location.state as {
      from?: { pathname?: string };
    } | null
  )?.from?.pathname || "/warehouse";


  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {

      await login(
        username.trim(),
        password
      );

      navigate(returnTo, {
        replace: true,
      });

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : "Unable to log in. Please try again."
      );

    } finally {

      setSubmitting(false);
    }
  }


  return (
    <main className="login-container">

      <section className="login-card">

        <div className="login-brand">
          <div className="brand-icon">W</div>

          <div>
            <h1>Warehouse Manager</h1>
            <p>Warehouse Management System</p>
          </div>
        </div>


        <div className="login-heading">

          <h2>Welcome back</h2>

          <p>
            Sign in to access your warehouse.
          </p>

        </div>


        <form onSubmit={handleSubmit}>

          <label htmlFor="username">
            Username
          </label>

          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
            autoComplete="username"
            required
          />


          <label htmlFor="password">
            Password
          </label>

          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />


          {error && (
            <div className="error-message" role="alert">
              {error}
            </div>
          )}


          <button
            type="submit"
            disabled={submitting}
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>

        </form>

      </section>

    </main>
  );
}
