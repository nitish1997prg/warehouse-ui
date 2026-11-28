
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  apiRequest,
  saveTokens,
  clearTokens,
  hasStoredTokens,
} from "../api/client";

import type {
  AuthUser,
  TokenResponse,
} from "../types/auth";


interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;

  login: (
    username: string,
    password: string
  ) => Promise<void>;

  logout: () => void;

  refreshUser: () => Promise<void>;
}


const AuthContext = createContext<
  AuthContextType | undefined
>(undefined);


interface AuthProviderProps {
  children: ReactNode;
}


export function AuthProvider({
  children,
}: AuthProviderProps) {

  const [user, setUser] = useState<AuthUser | null>(null);

  const [loading, setLoading] = useState(true);


  // Restore the authenticated session after a page refresh.
  useEffect(() => {

    let active = true;

    const handleSessionExpired = () => {
      if (!active) return;

      setUser(null);
      setLoading(false);
    };

    window.addEventListener(
      "warehouse:session-expired",
      handleSessionExpired
    );

    async function initializeSession() {

      if (!hasStoredTokens()) {
        setLoading(false);
        return;
      }

      try {

        const profile = await apiRequest<AuthUser>(
          "/api/me/"
        );

        if (active) {
          setUser(profile);
        }

      } catch {

        clearTokens();

        if (active) {
          setUser(null);
        }

      } finally {

        if (active) {
          setLoading(false);
        }
      }
    }

    void initializeSession();

    return () => {
      active = false;

      window.removeEventListener(
        "warehouse:session-expired",
        handleSessionExpired
      );
    };

  }, []);


  async function login(
    username: string,
    password: string
  ): Promise<void> {

    setLoading(true);

    try {

      const tokens = await apiRequest<TokenResponse>(
        "/api/auth/token/",
        {
          method: "POST",
          body: JSON.stringify({
            username,
            password,
          }),
        },
        {
          auth: false,
          retryAuth: false,
        }
      );

      saveTokens(tokens);

      const profile = await apiRequest<AuthUser>(
        "/api/me/"
      );

      setUser(profile);

    } catch (error) {

      clearTokens();
      setUser(null);

      throw error;

    } finally {

      setLoading(false);
    }
  }


  function logout(): void {
    clearTokens();
    setUser(null);
  }


  async function refreshUser(): Promise<void> {

    const profile = await apiRequest<AuthUser>(
      "/api/me/"
    );

    setUser(profile);
  }


  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      logout,
      refreshUser,
    }),
    [user, loading]
  );


  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}


export function useAuth(): AuthContextType {

  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider."
    );
  }

  return context;
}
