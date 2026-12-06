import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  getMe,
  login as apiLogin,
  register as apiRegister,
} from "./api/auth.js";
import {
  getAuthToken,
  setAuthToken,
  setUnauthorizedHandler,
  TOKEN_STORAGE_KEY,
} from "./api/request.js";

const USER_STORAGE_KEY = "readinglist_user";

function readStoredUser() {
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function persistSession(token, user) {
  try {
    if (token && user) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.localStorage.removeItem(USER_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getAuthToken());
  const [user, setUser] = useState(() => (getAuthToken() ? readStoredUser() : null));
  const [sessionMessage, setSessionMessage] = useState("");

  const clearSessionState = useCallback((message = "") => {
    setAuthToken(null);
    persistSession(null, null);
    setToken(null);
    setUser(null);
    setSessionMessage(message);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSessionState("Your session has expired");
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [clearSessionState]);

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();
    getMe(controller.signal)
      .then((freshUser) => {
        setUser(freshUser);
        persistSession(token, freshUser);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        // 401 is already handled by setUnauthorizedHandler
      });

    return () => controller.abort();
  }, [token]);

  const login = useCallback(async ({ email, password }) => {
    const { token: nextToken, user: nextUser } = await apiLogin({ email, password });
    setAuthToken(nextToken);
    persistSession(nextToken, nextUser);
    setToken(nextToken);
    setUser(nextUser);
    setSessionMessage("");
    return nextUser;
  }, []);

  const register = useCallback(
    async ({ email, password }) => {
      await apiRegister({ email, password });
      return login({ email, password });
    },
    [login]
  );

  const logout = useCallback(() => {
    clearSessionState("");
  }, [clearSessionState]);

  const clearSessionMessage = useCallback(() => {
    setSessionMessage("");
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      sessionMessage,
      clearSessionMessage,
      login,
      register,
      logout,
    }),
    [user, token, sessionMessage, clearSessionMessage, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}