import React, { createContext, useContext, useState, useEffect } from "react";
import { User, Notification } from "../types";

interface AuthContextType {
  user: User | null;
  token: string | null;
  notifications: Notification[];
  login: (token: string, refreshToken: string, user: User) => void;
  logout: () => void;
  updateProfileState: (updatedUser: User) => void;
  fetchWithAuth: (url: string, options?: RequestInit) => Promise<any>;
  refreshNotifications: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  // Restore session
  useEffect(() => {
    const savedToken = localStorage.getItem("proctor_token");
    const savedUser = localStorage.getItem("proctor_user");
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  // Fetch notifications periodically if logged in
  useEffect(() => {
    if (token && user) {
      refreshNotifications();
      const interval = setInterval(refreshNotifications, 10000); // 10s intervals
      return () => clearInterval(interval);
    }
  }, [token, user]);

  const login = (newToken: string, newRefreshToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem("proctor_token", newToken);
    localStorage.setItem("proctor_refresh_token", newRefreshToken);
    localStorage.setItem("proctor_user", JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setNotifications([]);
    localStorage.removeItem("proctor_token");
    localStorage.removeItem("proctor_refresh_token");
    localStorage.removeItem("proctor_user");
  };

  const updateProfileState = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem("proctor_user", JSON.stringify(updatedUser));
  };

  const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
    const headers = new Headers(options.headers || {});
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const res = await fetch(url, { ...options, headers });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error ${res.status}`);
    }
    return res.json();
  };

  const refreshNotifications = async () => {
    if (!token) return;
    try {
      const data = await fetchWithAuth("/api/notifications");
      setNotifications(data);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    }
  };

  const markNotificationRead = async (id: string) => {
    try {
      await fetchWithAuth(`/api/notifications/${id}/read`, { method: "POST" });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await fetchWithAuth("/api/notifications/read-all", { method: "POST" });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        notifications,
        login,
        logout,
        updateProfileState,
        fetchWithAuth,
        refreshNotifications,
        markNotificationRead,
        markAllNotificationsRead,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
