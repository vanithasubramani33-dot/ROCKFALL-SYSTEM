// pages/Login.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mountain, Mail, Lock, AlertCircle, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to sign in. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-basalt-950">
      {/* Left brand panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-basalt-900 px-12 py-12 border-r border-basalt-800 relative overflow-hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ochre-500">
            <Mountain className="h-6 w-6 text-basalt-950" />
          </div>
          <span className="font-display text-lg font-semibold text-white">Rockfall Sentinel</span>
        </div>

        <div className="max-w-md">
          <h1 className="font-display text-4xl font-semibold text-white leading-tight">
            Predict rockfall risk before it becomes an incident.
          </h1>
          <p className="text-basalt-400 mt-4 text-sm leading-relaxed">
            Continuous AI analysis of displacement, vibration, rainfall, slope angle, and temperature data across
            every monitored bench and pit wall — surfaced as a single, explainable risk score.
          </p>
        </div>

        <p className="text-xs font-mono text-basalt-600">MODEL v1.0 · rule-based risk engine</p>

        {/* Decorative core-sample strata strip */}
        <div className="absolute right-0 top-0 h-full w-3 flex flex-col opacity-70">
          <div className="flex-1 bg-risk-critical/70" />
          <div className="flex-1 bg-risk-high/70" />
          <div className="flex-1 bg-risk-medium/70" />
          <div className="flex-1 bg-risk-low/70" />
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2.5 mb-8 justify-center">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-ochre-500">
              <Mountain className="h-5 w-5 text-basalt-950" />
            </div>
            <span className="font-display text-lg font-semibold text-white">Rockfall Sentinel</span>
          </div>

          <h2 className="font-display text-2xl font-semibold text-white mb-1.5">Welcome back</h2>
          <p className="text-sm text-basalt-400 mb-7">Sign in to access the monitoring dashboard.</p>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-risk-critical/30 bg-risk-critical/10 px-3.5 py-3 text-sm text-red-300 mb-5">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-text !text-basalt-400">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-basalt-500" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@mine.com"
                  className="input-field !bg-basalt-900 !border-basalt-700 !text-white pl-10"
                />
              </div>
            </div>

            <div>
              <label className="label-text !text-basalt-400">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-basalt-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="input-field !bg-basalt-900 !border-basalt-700 !text-white pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-basalt-500 hover:text-basalt-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="text-sm text-basalt-400 mt-6 text-center">
            Don't have an account?{" "}
            <Link to="/register" className="text-ochre-400 font-medium hover:text-ochre-300">
              Register here
            </Link>
          </p>

          <div className="mt-8 rounded-lg border border-basalt-800 bg-basalt-900/60 px-4 py-3 text-xs text-basalt-500 font-mono">
            Demo admin: admin@rockfall.com / Admin@123
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
