// components/Sidebar.jsx
// -----------------------------------------------------------------------
// Primary navigation. Admin-only links (Admin Panel) are conditionally
// rendered based on the logged-in user's role.
// -----------------------------------------------------------------------

import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Radio,
  BrainCircuit,
  BellRing,
  LineChart,
  FileText,
  UserCircle,
  ShieldCheck,
  Mountain,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/sensors", label: "Sensor Monitoring", icon: Radio },
  { to: "/predictions", label: "Risk Prediction", icon: BrainCircuit },
  { to: "/alerts", label: "Alerts", icon: BellRing },
  { to: "/historical-data", label: "Historical Data", icon: LineChart },
  { to: "/reports", label: "Reports", icon: FileText },
  { to: "/profile", label: "Profile", icon: UserCircle },
];

const Sidebar = ({ open, onClose }) => {
  const { user } = useAuth();

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 z-30 bg-basalt-950/60 lg:hidden" onClick={onClose} aria-hidden="true" />
      )}

      <aside
        className={`fixed z-40 inset-y-0 left-0 w-64 transform bg-basalt-900 border-r border-basalt-800 transition-transform duration-200 lg:translate-x-0 lg:static lg:flex lg:flex-col ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-basalt-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-ochre-500">
              <Mountain className="h-5 w-5 text-basalt-950" />
            </div>
            <div>
              <p className="font-display text-sm font-semibold text-white leading-tight">Rockfall Sentinel</p>
              <p className="text-[11px] text-basalt-400 leading-tight">Open-Pit Safety AI</p>
            </div>
          </div>
          <button className="lg:hidden text-basalt-400 hover:text-white" onClick={onClose} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-ochre-500/15 text-ochre-300 border border-ochre-500/30"
                    : "text-basalt-300 hover:bg-basalt-800 hover:text-white border border-transparent"
                }`
              }
            >
              <Icon className="h-4.5 w-4.5" />
              {label}
            </NavLink>
          ))}

          {user?.role === "admin" && (
            <NavLink
              to="/admin"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-ochre-500/15 text-ochre-300 border border-ochre-500/30"
                    : "text-basalt-300 hover:bg-basalt-800 hover:text-white border border-transparent"
                }`
              }
            >
              <ShieldCheck className="h-4.5 w-4.5" />
              Admin Panel
            </NavLink>
          )}
        </nav>

        <div className="px-4 py-4 border-t border-basalt-800 text-[11px] text-basalt-500 font-mono">
          MODEL v1.0 · rule-based
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
