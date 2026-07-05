// pages/AdminPanel.jsx
// -----------------------------------------------------------------------
// Admin Control Panel: manage user roles and account status, view a
// quick system overview. Restricted to role === "admin" via
// ProtectedRoute(requireRole="admin").
// -----------------------------------------------------------------------

import React, { useEffect, useState } from "react";
import { ShieldCheck, UserX, UserCheck, Crown } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import Loader from "../components/Loader";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

const AdminPanel = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const { data } = await api.get("/users");
    setUsers(data.users);
  };

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  const handleRoleChange = async (id, role) => {
    await api.put(`/users/${id}/role`, { role });
    load();
  };

  const handleToggleStatus = async (id) => {
    await api.put(`/users/${id}/status`);
    load();
  };

  if (loading) {
    return (
      <DashboardLayout title="Admin Control Panel">
        <Loader />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Admin Control Panel">
      <div className="panel p-5">
        <div className="flex items-center gap-2 mb-5">
          <ShieldCheck className="h-5 w-5 text-ochre-500" />
          <h3 className="font-display text-sm font-semibold text-basalt-900 dark:text-white">User Management</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-semibold uppercase tracking-wide text-basalt-500 dark:text-basalt-400 border-b border-basalt-100 dark:border-basalt-800">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b border-basalt-50 dark:border-basalt-800/60">
                  <td className="py-3 pr-4 font-medium text-basalt-800 dark:text-basalt-100 flex items-center gap-1.5">
                    {u.role === "admin" && <Crown className="h-3.5 w-3.5 text-ochre-500" />}
                    {u.name}
                  </td>
                  <td className="py-3 pr-4 text-basalt-600 dark:text-basalt-300">{u.email}</td>
                  <td className="py-3 pr-4">
                    <select
                      value={u.role}
                      disabled={u._id === currentUser.id}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      className="input-field !py-1.5 !text-xs !w-28"
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        u.isActive ? "bg-risk-low/10 text-risk-low" : "bg-basalt-200 dark:bg-basalt-700 text-basalt-500"
                      }`}
                    >
                      {u.isActive ? "Active" : "Deactivated"}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <button
                      disabled={u._id === currentUser.id}
                      onClick={() => handleToggleStatus(u._id)}
                      className="btn-secondary !px-2.5 !py-1.5 text-xs disabled:opacity-40"
                    >
                      {u.isActive ? <UserX className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />}
                      {u.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminPanel;
