
import type { TokenResponse } from "../types/auth";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const ACCESS_TOKEN_KEY = "warehouse_access_token";
const REFRESH_TOKEN_KEY = "warehouse_refresh_token";

const REFRESH_ENDPOINT = "/api/auth/token/refresh/";

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(status: number, message: string, data: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export function saveTokens(tokens: TokenResponse): void {
  sessionStorage.setItem(ACCESS_TOKEN_KEY, tokens.access);
  sessionStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh);
}

export function getAccessToken(): string | null {
  return sessionStorage.getItem(ACCESS_TOKEN_KEY);
}

function getRefreshToken(): string | null {
  return sessionStorage.getItem(REFRESH_TOKEN_KEY);
}

export function hasStoredTokens(): boolean {
  return Boolean(
    getAccessToken() || getRefreshToken()
  );
}

export function clearTokens(): void {
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_TOKEN_KEY);

  window.dispatchEvent(
    new Event("warehouse:session-expired")
  );
}

function getErrorMessage(data: unknown): string {
  if (typeof data === "string") {
    return data;
  }

  if (data && typeof data === "object") {
    const payload = data as Record<string, unknown>;

    if (typeof payload.detail === "string") {
      return payload.detail;
    }

    if (typeof payload.message === "string") {
      return payload.message;
    }

    for (const value of Object.values(payload)) {
      if (typeof value === "string") {
        return value;
      }

      if (Array.isArray(value) && value.length > 0) {
        return String(value[0]);
      }
    }
  }

  return "Something went wrong. Please try again.";
}

async function parseResponse<T>(
  response: Response
): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();

  let data: unknown = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      getErrorMessage(data),
      data
    );
  }

  return data as T;
}

let refreshPromise: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    clearTokens();
    return false;
  }

  // Prevent multiple simultaneous refresh requests.
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}${REFRESH_ENDPOINT}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            refresh: refreshToken,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Refresh token expired.");
      }

      const tokens = await response.json() as Partial<TokenResponse>;

      if (!tokens.access) {
        throw new Error("No access token returned.");
      }

      sessionStorage.setItem(
        ACCESS_TOKEN_KEY,
        tokens.access
      );

      // SimpleJWT may return a replacement refresh token
      // if token rotation is enabled.
      if (tokens.refresh) {
        sessionStorage.setItem(
          REFRESH_TOKEN_KEY,
          tokens.refresh
        );
      }

      return true;

    } catch {
      clearTokens();
      return false;

    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

interface RequestConfig {
  auth?: boolean;
  retryAuth?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  config: RequestConfig = {}
): Promise<T> {
  const auth = config.auth ?? true;
  const retryAuth = config.retryAuth ?? true;

  const makeRequest = () => {
    const headers = new Headers(options.headers);

    headers.set("Accept", "application/json");

    if (
      options.body &&
      typeof options.body === "string" &&
      !headers.has("Content-Type")
    ) {
      headers.set("Content-Type", "application/json");
    }

    if (auth) {
      const token = getAccessToken();

      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
    }

    return fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  };

  let response = await makeRequest();

  // An expired access token should not immediately log
  // the user out if a valid refresh token exists.
  if (response.status === 401 && auth && retryAuth) {
    const refreshed = await refreshAccessToken();

    if (refreshed) {
      response = await makeRequest();
    }
  }

  return parseResponse<T>(response);
}
