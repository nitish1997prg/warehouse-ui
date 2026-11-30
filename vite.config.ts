
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  // Evaluator environment variables take precedence
  // over values loaded from local environment files.
  const apiBaseUrl =
    process.env.VITE_API_BASE_URL ||
    process.env.REACT_APP_API_BASE_URL ||
    process.env.API_BASE_URL ||
    env.VITE_API_BASE_URL ||
    env.REACT_APP_API_BASE_URL ||
    env.API_BASE_URL || 
    "http://127.0.0.1:8000";

  const host = process.env.HOST || "127.0.0.1";
  const port = Number(process.env.PORT || 5173);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid port between 1 and 65535.");
  }

  return {
    plugins: [react()],

    // Map either evaluator-provided variable to one
    // consistent frontend variable.
    define: {
      "import.meta.env.VITE_API_BASE_URL":
        JSON.stringify(apiBaseUrl),
    },

    server: {
      host,
      port,
      strictPort: true,
    },

    preview: {
      host,
      port,
    },
  };
});
