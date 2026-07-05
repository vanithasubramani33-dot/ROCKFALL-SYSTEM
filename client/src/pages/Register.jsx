// pages/Register.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mountain, Mail, Lock, User, Briefcase, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", designation: "Mine Safety Operator" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      const apiError = err.response?.data;
      setError(apiError?.errors?.[0]?.message || apiError?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-basalt-950 px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2.5 mb-8 justify-center">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-ochre-500">
            <Mountain className="h-5 w-5 text-basalt-950" />
          </div>
          <span className="font-display text-lg font-semibold text-white">Rockfall Sentinel</span>
        </div>

        <h2 className="font-display text-2xl font-semibold text-white mb-1.5 text-center">Create your account</h2>
        <p className="text-sm text-basalt-400 mb-7 text-center">Join the mine safety monitoring team.</p>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-risk-critical/30 bg-risk-critical/10 px-3.5 py-3 text-sm text-red-300 mb-5">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-text !text-basalt-400">Full name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-basalt-500" />
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Jane Doe"
                className="input-field !bg-basalt-900 !border-basalt-700 !text-white pl-10"
              />
            </div>
          </div>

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
            <label className="label-text !text-basalt-400">Designation</label>
            <div className="relative">
              <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-basalt-500" />
              <input
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                placeholder="Site Safety Engineer"
                className="input-field !bg-basalt-900 !border-basalt-700 !text-white pl-10"
              />
            </div>
          </div>

          <div>
            <label className="label-text !text-basalt-400">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-basalt-500" />
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="At least 6 characters"
                className="input-field !bg-basalt-900 !border-basalt-700 !text-white pl-10"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="text-sm text-basalt-400 mt-6 text-center">
          Already have an account?{" "}
          <Link to="/login" className="text-ochre-400 font-medium hover:text-ochre-300">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
