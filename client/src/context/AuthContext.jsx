// context/AuthContext.jsx
// -----------------------------------------------------------------------
// Provides authentication state (current user, token) and actions
// (login, register, logout) to the entire app via React Context.
// Persists session in localStorage so a page refresh doesn't log the
// user out.
// -----------------------------------------------------------------------

import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axiosInstance";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem("rockfall_token");
      const cachedUser = localStorage.getItem("rockfall_user");
      if (token && cachedUser) {
        setUser(JSON.parse(cachedUser));
        // Validate token / refresh profile in the background
        try {
          const { data } = await api.get("/auth/me");
          setUser(data.user);
        } catch {
          // interceptor handles redirect on 401
        }
      }
      setLoading(false);
    };
    init();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("rockfall_token", data.token);
    localStorage.setItem("rockfall_user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    localStorage.setItem("rockfall_token", data.token);
    localStorage.setItem("rockfall_user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const updateLocalUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem("rockfall_user", JSON.stringify(updatedUser));
  };

  const logout = () => {
    localStorage.removeItem("rockfall_token");
    localStorage.removeItem("rockfall_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateLocalUser }}>
      {children}
    </AuthContext.Provider>
  );
};
