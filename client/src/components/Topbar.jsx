// components/Topbar.jsx
import React, { useState } from "react";
import { Menu, Sun, Moon, BellRing, LogOut, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const Topbar = ({ onMenuClick, activeAlertCount = 0, pageTitle }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-basalt-200 dark:border-basalt-800 bg-white/90 dark:bg-basalt-900/90 backdrop-blur px-4 lg:px-6 py-3.5">
      <div className="flex items-center gap-3">
        <button
          className="lg:hidden text-basalt-600 dark:text-basalt-300"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu className="h-6 w-6" />
        </button>
        <h1 className="font-display text-lg font-semibold text-basalt-900 dark:text-white">{pageTitle}</h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={() => navigate("/alerts")}
          className="relative rounded-lg p-2 text-basalt-600 dark:text-basalt-300 hover:bg-basalt-100 dark:hover:bg-basalt-800 transition-colors"
          aria-label="View alerts"
        >
          <BellRing className="h-5 w-5" />
          {activeAlertCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-risk-critical px-1 text-[10px] font-bold text-white animate-pulseGlow">
              {activeAlertCount}
            </span>
          )}
        </button>

        <button
          onClick={toggleTheme}
          className="rounded-lg p-2 text-basalt-600 dark:text-basalt-300 hover:bg-basalt-100 dark:hover:bg-basalt-800 transition-colors"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-basalt-100 dark:hover:bg-basalt-800 transition-colors"
          >
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-white"
              style={{ backgroundColor: user?.avatarColor || "#0ea5e9" }}
            >
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <span className="hidden sm:block text-sm font-medium text-basalt-800 dark:text-basalt-100">
              {user?.name}
            </span>
            <ChevronDown className="hidden sm:block h-4 w-4 text-basalt-400" />
          </button>

          {menuOpen && (
            <div
              className="absolute right-0 mt-2 w-48 rounded-lg border border-basalt-200 dark:border-basalt-700 bg-white dark:bg-basalt-800 shadow-lg py-1 z-30"
              onMouseLeave={() => setMenuOpen(false)}
            >
              <div className="px-3 py-2 border-b border-basalt-100 dark:border-basalt-700">
                <p className="text-sm font-medium text-basalt-900 dark:text-white truncate">{user?.email}</p>
                <p className="text-xs text-basalt-500 dark:text-basalt-400 capitalize">{user?.role}</p>
              </div>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/profile");
                }}
                className="w-full text-left px-3 py-2 text-sm text-basalt-700 dark:text-basalt-200 hover:bg-basalt-50 dark:hover:bg-basalt-700"
              >
                My Profile
              </button>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 text-left px-3 py-2 text-sm text-risk-critical hover:bg-basalt-50 dark:hover:bg-basalt-700"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
